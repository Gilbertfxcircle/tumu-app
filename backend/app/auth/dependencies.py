"""Auth dependencies for route protection."""

from functools import wraps
from typing import List, Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.jwt import verify_token
from app.database import get_db
from app.models.user import User
from app.models.role import Role, Permission


security = HTTPBearer()


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: AsyncSession = Depends(get_db),
) -> User:
    """Get the current authenticated user from the JWT token."""
    token = credentials.credentials
    payload = verify_token(token, token_type="access")

    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    user_id: Optional[str] = payload.get("sub")
    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token missing subject",
        )

    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
        )

    return user


async def get_current_active_user(
    current_user: User = Depends(get_current_user),
) -> User:
    """Ensure the current user is active and not locked."""
    if not current_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is inactive",
        )
    if current_user.is_locked:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is locked",
        )
    return current_user


class RoleChecker:
    """Dependency class that checks if a user has the required role."""

    def __init__(self, allowed_roles: List[str]):
        self.allowed_roles = allowed_roles

    async def __call__(
        self,
        current_user: User = Depends(get_current_active_user),
        db: AsyncSession = Depends(get_db),
    ) -> User:
        if current_user.role_id:
            result = await db.execute(
                select(Role).where(Role.id == current_user.role_id)
            )
            role = result.scalar_one_or_none()
            if role and role.name in self.allowed_roles:
                return current_user

        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Insufficient role permissions",
        )


def require_permissions(permissions: List[str]):
    """Decorator factory that checks if a user has all required permissions."""

    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            # Get db and current_user from kwargs (injected by FastAPI)
            db: Optional[AsyncSession] = kwargs.get("db")
            current_user: Optional[User] = kwargs.get("current_user")

            if not current_user or not db:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Authentication required",
                )

            if not current_user.role_id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="No role assigned",
                )

            # Fetch role with permissions
            result = await db.execute(
                select(Role).where(Role.id == current_user.role_id)
            )
            role = result.scalar_one_or_none()

            if not role:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Role not found",
                )

            # Developer super admin has all permissions
            if role.name == "developer_super_admin":
                return await func(*args, **kwargs)

            # Check permissions
            user_permission_names = [p.name for p in role.permissions]
            missing = [p for p in permissions if p not in user_permission_names]

            if missing:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=f"Missing permissions: {', '.join(missing)}",
                )

            return await func(*args, **kwargs)

        return wrapper

    return decorator
