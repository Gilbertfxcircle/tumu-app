"""Attendance-related Pydantic schemas."""

from datetime import date, datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict


class AttendanceCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    school_id: str
    student_id: str
    class_id: str
    date: date
    status: str  # present/absent/late/excused
    remarks: Optional[str] = None


class AttendanceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    school_id: str
    student_id: str
    class_id: str
    date: date
    status: str
    remarks: Optional[str] = None
    recorded_by: Optional[str] = None
    created_at: datetime


class AttendanceBulkCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    school_id: str
    class_id: str
    date: date
    records: List[AttendanceCreate]
