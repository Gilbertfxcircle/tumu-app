"""HR-related Pydantic schemas."""

from datetime import date, datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict


# --- Leave Request ---

class LeaveRequestCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    staff_id: str
    leave_type: str
    start_date: date
    end_date: date
    reason: Optional[str] = None


class LeaveRequestUpdate(BaseModel):
    model_config = ConfigDict(strict=False)

    leave_type: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    reason: Optional[str] = None
    status: Optional[str] = None


class LeaveRequestResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    school_id: str
    staff_id: str
    leave_type: str
    start_date: date
    end_date: date
    reason: Optional[str] = None
    status: str
    approved_by: Optional[str] = None
    created_at: Optional[datetime] = None


class LeaveRequestListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[LeaveRequestResponse]
    total: int
    page: int
    page_size: int
    pages: int


# --- Staff Appraisal ---

class StaffAppraisalCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    staff_id: str
    period: Optional[str] = None
    score: Optional[float] = None
    reviewer_id: Optional[str] = None
    comments: Optional[str] = None
    status: str = "draft"


class StaffAppraisalUpdate(BaseModel):
    model_config = ConfigDict(strict=False)

    period: Optional[str] = None
    score: Optional[float] = None
    reviewer_id: Optional[str] = None
    comments: Optional[str] = None
    status: Optional[str] = None


class StaffAppraisalResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    school_id: str
    staff_id: str
    period: Optional[str] = None
    score: Optional[float] = None
    reviewer_id: Optional[str] = None
    comments: Optional[str] = None
    status: str
    created_at: Optional[datetime] = None


class StaffAppraisalListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[StaffAppraisalResponse]
    total: int
    page: int
    page_size: int
    pages: int
