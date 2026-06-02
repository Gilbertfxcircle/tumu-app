"""Communication-related Pydantic schemas."""

from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict


class MessageCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    recipient_id: str
    subject: Optional[str] = None
    body: Optional[str] = None


class MessageResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    school_id: str
    sender_id: str
    recipient_id: str
    subject: Optional[str] = None
    body: Optional[str] = None
    is_read: bool
    sent_at: datetime


class MessageListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[MessageResponse]
    total: int
    page: int
    page_size: int
    pages: int


class AnnouncementCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    title: str
    content: Optional[str] = None
    target_audience: Optional[str] = None
    priority: str = "normal"
    publish_date: Optional[datetime] = None
    expiry_date: Optional[datetime] = None


class AnnouncementUpdate(BaseModel):
    model_config = ConfigDict(strict=False)

    title: Optional[str] = None
    content: Optional[str] = None
    target_audience: Optional[str] = None
    priority: Optional[str] = None
    publish_date: Optional[datetime] = None
    expiry_date: Optional[datetime] = None
    is_active: Optional[bool] = None


class AnnouncementResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    school_id: str
    title: str
    content: Optional[str] = None
    target_audience: Optional[str] = None
    priority: str
    created_by: Optional[str] = None
    publish_date: Optional[datetime] = None
    expiry_date: Optional[datetime] = None
    is_active: bool


class AnnouncementListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[AnnouncementResponse]
    total: int
    page: int
    page_size: int
    pages: int
