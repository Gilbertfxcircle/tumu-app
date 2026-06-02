"""School-related Pydantic schemas."""

from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict, EmailStr


class SchoolCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    name: str
    motto: Optional[str] = None
    address: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    registration_number: Optional[str] = None
    academic_year_start: Optional[str] = None
    academic_year_end: Optional[str] = None


class SchoolResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    motto: Optional[str] = None
    logo_url: Optional[str] = None
    address: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    registration_number: Optional[str] = None
    license_key: Optional[str] = None
    subscription_status: str
    academic_year_start: Optional[str] = None
    academic_year_end: Optional[str] = None
    created_at: datetime
    updated_at: datetime


class AdminAccountInfo(BaseModel):
    model_config = ConfigDict(strict=False)

    email: EmailStr
    username: str
    password: str
    first_name: str
    last_name: str
    role: str


class InstallationRequest(BaseModel):
    model_config = ConfigDict(strict=False)

    school: SchoolCreate
    admin_accounts: List[AdminAccountInfo]


class InstallationResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    success: bool
    message: str
    school_id: Optional[str] = None
