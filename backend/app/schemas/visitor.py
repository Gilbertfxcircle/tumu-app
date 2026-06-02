"""Visitor-related Pydantic schemas."""

from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict


class VisitorCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    school_id: Optional[str] = None
    name: str
    phone: Optional[str] = None
    purpose: Optional[str] = None
    whom_to_see: Optional[str] = None
    id_number: Optional[str] = None
    vehicle_registration: Optional[str] = None
    badge_number: Optional[str] = None


class VisitorUpdate(BaseModel):
    model_config = ConfigDict(strict=False)

    name: Optional[str] = None
    phone: Optional[str] = None
    purpose: Optional[str] = None
    whom_to_see: Optional[str] = None
    id_number: Optional[str] = None
    vehicle_registration: Optional[str] = None
    badge_number: Optional[str] = None


class VisitorResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    school_id: str
    name: str
    phone: Optional[str] = None
    purpose: Optional[str] = None
    whom_to_see: Optional[str] = None
    id_number: Optional[str] = None
    vehicle_registration: Optional[str] = None
    check_in: Optional[datetime] = None
    check_out: Optional[datetime] = None
    badge_number: Optional[str] = None
    approved_by: Optional[str] = None


class VisitorListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[VisitorResponse]
    total: int
    page: int
    page_size: int
    pages: int
