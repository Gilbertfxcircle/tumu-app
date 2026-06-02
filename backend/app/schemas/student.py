"""Student-related Pydantic schemas."""

from datetime import date, datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict


class StudentCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    admission_number: str
    first_name: str
    last_name: str
    school_id: str
    dob: Optional[date] = None
    gender: Optional[str] = None
    nationality: Optional[str] = None
    religion: Optional[str] = None
    class_id: Optional[str] = None
    stream_id: Optional[str] = None
    parent_id: Optional[str] = None
    photo_url: Optional[str] = None
    enrollment_date: Optional[date] = None
    status: str = "active"
    medical_info: Optional[str] = None
    special_needs: Optional[str] = None
    previous_school: Optional[str] = None


class StudentUpdate(BaseModel):
    model_config = ConfigDict(strict=False)

    first_name: Optional[str] = None
    last_name: Optional[str] = None
    dob: Optional[date] = None
    gender: Optional[str] = None
    nationality: Optional[str] = None
    religion: Optional[str] = None
    class_id: Optional[str] = None
    stream_id: Optional[str] = None
    parent_id: Optional[str] = None
    photo_url: Optional[str] = None
    status: Optional[str] = None
    medical_info: Optional[str] = None
    special_needs: Optional[str] = None


class StudentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    school_id: str
    admission_number: str
    first_name: str
    last_name: str
    dob: Optional[date] = None
    gender: Optional[str] = None
    nationality: Optional[str] = None
    religion: Optional[str] = None
    class_id: Optional[str] = None
    stream_id: Optional[str] = None
    parent_id: Optional[str] = None
    photo_url: Optional[str] = None
    enrollment_date: Optional[date] = None
    status: str
    created_at: datetime
    updated_at: datetime


class StudentListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[StudentResponse]
    total: int
    page: int
    page_size: int
    pages: int
