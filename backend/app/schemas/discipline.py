"""Discipline-related Pydantic schemas."""

from datetime import date
from typing import Optional, List
from pydantic import BaseModel, ConfigDict


class DisciplineCaseCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    student_id: str
    incident_date: Optional[date] = None
    category: Optional[str] = None
    description: Optional[str] = None
    severity: Optional[str] = None
    action_taken: Optional[str] = None


class DisciplineCaseUpdate(BaseModel):
    model_config = ConfigDict(strict=False)

    incident_date: Optional[date] = None
    category: Optional[str] = None
    description: Optional[str] = None
    severity: Optional[str] = None
    action_taken: Optional[str] = None
    status: Optional[str] = None


class DisciplineCaseResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    school_id: str
    student_id: str
    reported_by: Optional[str] = None
    incident_date: Optional[date] = None
    category: Optional[str] = None
    description: Optional[str] = None
    severity: Optional[str] = None
    action_taken: Optional[str] = None
    status: str
    resolved_date: Optional[date] = None
    parent_notified: bool


class DisciplineCaseListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[DisciplineCaseResponse]
    total: int
    page: int
    page_size: int
    pages: int
