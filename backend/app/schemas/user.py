"""User-related Pydantic schemas."""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict, EmailStr


class UserCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    email: EmailStr
    username: str
    password: str
    first_name: str
    last_name: str
    phone: Optional[str] = None
    role_id: Optional[str] = None
    school_id: Optional[str] = None


class UserUpdate(BaseModel):
    model_config = ConfigDict(strict=False)

    email: Optional[EmailStr] = None
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone: Optional[str] = None
    role_id: Optional[str] = None
    is_active: Optional[bool] = None


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    email: str
    username: str
    first_name: str
    last_name: str
    phone: Optional[str] = None
    role_id: Optional[str] = None
    school_id: Optional[str] = None
    is_active: bool
    is_locked: bool
    last_login: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime
