"""Staff-related Pydantic schemas."""

from datetime import date, datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict


class StaffCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    school_id: str
    employee_number: str
    first_name: str
    last_name: str
    user_id: Optional[str] = None
    department: Optional[str] = None
    designation: Optional[str] = None
    qualification: Optional[str] = None
    date_joined: Optional[date] = None
    salary: Optional[float] = None
    bank_account: Optional[str] = None
    contract_type: Optional[str] = None
    status: str = "active"


class StaffUpdate(BaseModel):
    model_config = ConfigDict(strict=False)

    first_name: Optional[str] = None
    last_name: Optional[str] = None
    department: Optional[str] = None
    designation: Optional[str] = None
    qualification: Optional[str] = None
    salary: Optional[float] = None
    bank_account: Optional[str] = None
    contract_type: Optional[str] = None
    status: Optional[str] = None


class StaffResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    school_id: str
    user_id: Optional[str] = None
    employee_number: str
    first_name: str
    last_name: str
    department: Optional[str] = None
    designation: Optional[str] = None
    qualification: Optional[str] = None
    date_joined: Optional[date] = None
    salary: Optional[float] = None
    contract_type: Optional[str] = None
    status: str
    created_at: datetime
    updated_at: datetime
