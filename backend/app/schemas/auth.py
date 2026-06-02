"""Auth-related Pydantic schemas."""

from typing import Optional
from pydantic import BaseModel, ConfigDict, EmailStr


class LoginRequest(BaseModel):
    model_config = ConfigDict(strict=False)

    username: str
    password: str


class TokenResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int


class RefreshTokenRequest(BaseModel):
    model_config = ConfigDict(strict=False)

    refresh_token: str


class PasswordResetRequest(BaseModel):
    model_config = ConfigDict(strict=False)

    email: EmailStr


class OTPVerifyRequest(BaseModel):
    model_config = ConfigDict(strict=False)

    email: EmailStr
    otp: str


class ResetPasswordRequest(BaseModel):
    model_config = ConfigDict(strict=False)

    email: EmailStr
    otp: str
    new_password: str


class ChangePasswordRequest(BaseModel):
    model_config = ConfigDict(strict=False)

    current_password: str
    new_password: str
    confirm_password: str
