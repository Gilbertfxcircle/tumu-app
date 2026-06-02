"""Parent Portal response schemas."""

from datetime import date, datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, ConfigDict


class ChildSummaryResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    student_id: str
    first_name: str
    last_name: str
    admission_number: str
    class_name: Optional[str] = None
    status: str


class ChildPerformanceResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    exam_id: str
    exam_name: Optional[str] = None
    subject_id: Optional[str] = None
    subject_name: Optional[str] = None
    marks: Optional[float] = None
    grade: Optional[str] = None
    remarks: Optional[str] = None


class ChildAttendanceResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    date: date
    status: str
    remarks: Optional[str] = None


class ChildFeesResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    total_fees: float
    total_paid: float
    balance: float
    payments: List[Dict[str, Any]] = []


class AnnouncementResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    content: Optional[str] = None
    target_audience: Optional[str] = None
    priority: Optional[str] = None
    publish_date: Optional[str] = None
    is_active: bool = True
