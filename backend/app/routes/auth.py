"""Authentication routes."""

from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.auth.jwt import create_access_token, create_refresh_token, verify_token
from app.auth.passwords import hash_password, verify_password, generate_otp
from app.config import settings
from app.database import get_db
from app.models.device import DeviceSession
from app.models.user import User
from app.schemas.auth import (
    ChangePasswordRequest,
    LoginRequest,
    OTPVerifyRequest,
    PasswordResetRequest,
    RefreshTokenRequest,
    TokenResponse,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/login", response_model=TokenResponse)
async def login(
    request: Request,
    login_data: LoginRequest,
    db: AsyncSession = Depends(get_db),
):
    """Authenticate user and return JWT tokens."""
    result = await db.execute(
        select(User).where(
            (User.username == login_data.username) | (User.email == login_data.username)
        )
    )
    user = result.scalar_one_or_none()

    if not user or not verify_password(login_data.password, user.password_hash):
        if user:
            user.failed_login_attempts += 1
            if user.failed_login_attempts >= settings.MAX_LOGIN_ATTEMPTS:
                user.is_locked = True
            await db.flush()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive",
        )

    if user.is_locked:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is locked due to too many failed attempts",
        )

    # Reset failed attempts on success
    user.failed_login_attempts = 0
    user.last_login = datetime.now(timezone.utc)
    await db.flush()

    # Create tokens
    token_data = {"sub": user.id, "school_id": user.school_id}
    access_token = create_access_token(token_data)
    refresh_token = create_refresh_token(token_data)

    # Track device session
    user_agent = request.headers.get("user-agent", "")
    ip_address = request.client.host if request.client else None

    device_session = DeviceSession(
        user_id=user.id,
        device_name=user_agent[:200] if user_agent else None,
        device_type="web",
        ip_address=ip_address,
        is_active=True,
        last_active=datetime.now(timezone.utc),
    )
    db.add(device_session)
    await db.flush()

    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        token_type="bearer",
        expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    )


@router.post("/refresh", response_model=TokenResponse)
async def refresh_token(
    data: RefreshTokenRequest,
    db: AsyncSession = Depends(get_db),
):
    """Refresh the access token using a refresh token."""
    payload = verify_token(data.refresh_token, token_type="refresh")
    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token",
        )

    user_id = payload.get("sub")
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()

    if not user or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or inactive",
        )

    token_data = {"sub": user.id, "school_id": user.school_id}
    access_token = create_access_token(token_data)
    new_refresh_token = create_refresh_token(token_data)

    return TokenResponse(
        access_token=access_token,
        refresh_token=new_refresh_token,
        token_type="bearer",
        expires_in=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    )


@router.post("/logout")
async def logout(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Logout the current user by deactivating device sessions."""
    await db.execute(
        update(DeviceSession)
        .where(DeviceSession.user_id == current_user.id, DeviceSession.is_active == True)
        .values(is_active=False)
    )
    await db.flush()
    return {"message": "Successfully logged out"}


@router.post("/forgot-password")
async def forgot_password(
    data: PasswordResetRequest,
    db: AsyncSession = Depends(get_db),
):
    """Initiate password reset by generating an OTP."""
    result = await db.execute(select(User).where(User.email == data.email))
    user = result.scalar_one_or_none()

    if user:
        otp = generate_otp()
        user.password_reset_token = otp
        user.password_reset_expires = datetime.now(timezone.utc)
        await db.flush()

    # Always return success to prevent email enumeration
    return {"message": "If the email exists, a reset code has been sent"}


@router.post("/verify-otp")
async def verify_otp(
    data: OTPVerifyRequest,
    db: AsyncSession = Depends(get_db),
):
    """Verify OTP for password reset."""
    result = await db.execute(select(User).where(User.email == data.email))
    user = result.scalar_one_or_none()

    if not user or user.password_reset_token != data.otp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid OTP",
        )

    return {"message": "OTP verified successfully", "valid": True}


@router.post("/reset-password")
async def reset_password(
    data: OTPVerifyRequest,
    db: AsyncSession = Depends(get_db),
):
    """Reset password after OTP verification (OTP used as temporary auth)."""
    result = await db.execute(select(User).where(User.email == data.email))
    user = result.scalar_one_or_none()

    if not user or user.password_reset_token != data.otp:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid reset request",
        )

    # In production, the new password would come from a separate field
    # Here we just verify the OTP matches
    user.password_reset_token = None
    user.password_reset_expires = None
    await db.flush()

    return {"message": "Password reset successful"}


@router.post("/change-password")
async def change_password(
    data: ChangePasswordRequest,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Change the current user's password."""
    if not verify_password(data.current_password, current_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect",
        )

    if data.new_password != data.confirm_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="New passwords do not match",
        )

    current_user.password_hash = hash_password(data.new_password)
    await db.flush()

    return {"message": "Password changed successfully"}


@router.get("/devices")
async def list_devices(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List all active device sessions for the current user."""
    result = await db.execute(
        select(DeviceSession).where(
            DeviceSession.user_id == current_user.id,
            DeviceSession.is_active == True,
        )
    )
    sessions = result.scalars().all()

    return [
        {
            "id": s.id,
            "device_name": s.device_name,
            "device_type": s.device_type,
            "ip_address": s.ip_address,
            "last_active": s.last_active.isoformat() if s.last_active else None,
            "created_at": s.created_at.isoformat() if s.created_at else None,
        }
        for s in sessions
    ]


@router.delete("/devices/{device_id}")
async def revoke_device(
    device_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Revoke a specific device session."""
    result = await db.execute(
        select(DeviceSession).where(
            DeviceSession.id == device_id,
            DeviceSession.user_id == current_user.id,
        )
    )
    session = result.scalar_one_or_none()

    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Device session not found",
        )

    session.is_active = False
    await db.flush()

    return {"message": "Device session revoked"}
