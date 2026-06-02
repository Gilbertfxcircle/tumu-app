"""Communication routes: Messages and Announcements."""

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.database import get_db
from app.models.communication import Message, Announcement
from app.models.user import User
from app.schemas.communication import (
    MessageCreate,
    MessageListResponse,
    MessageResponse,
    AnnouncementCreate,
    AnnouncementUpdate,
    AnnouncementListResponse,
    AnnouncementResponse,
)

router = APIRouter(prefix="/communication", tags=["Communication"])


# --- Messages ---


@router.get("/messages", response_model=MessageListResponse)
async def list_inbox_messages(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List messages in the current user's inbox."""
    query = select(Message).where(Message.recipient_id == current_user.id)

    if current_user.school_id:
        query = query.where(Message.school_id == current_user.school_id)

    query = query.order_by(Message.sent_at.desc())

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    # Paginate
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    messages = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return MessageListResponse(
        items=[MessageResponse.model_validate(m) for m in messages],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.get("/messages/sent", response_model=MessageListResponse)
async def list_sent_messages(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List messages sent by the current user."""
    query = select(Message).where(Message.sender_id == current_user.id)

    if current_user.school_id:
        query = query.where(Message.school_id == current_user.school_id)

    query = query.order_by(Message.sent_at.desc())

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    # Paginate
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    messages = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return MessageListResponse(
        items=[MessageResponse.model_validate(m) for m in messages],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.post("/messages", response_model=MessageResponse, status_code=status.HTTP_201_CREATED)
async def send_message(
    data: MessageCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Send a new message."""
    message = Message(
        school_id=current_user.school_id,
        sender_id=current_user.id,
        recipient_id=data.recipient_id,
        subject=data.subject,
        body=data.body,
    )
    db.add(message)
    await db.flush()
    await db.refresh(message)

    return MessageResponse.model_validate(message)


@router.put("/messages/{message_id}/read", response_model=MessageResponse)
async def mark_message_read(
    message_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Mark a message as read."""
    query = select(Message).where(
        Message.id == message_id,
        Message.recipient_id == current_user.id,
    )
    result = await db.execute(query)
    message = result.scalar_one_or_none()

    if not message:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Message not found",
        )

    message.is_read = True
    await db.flush()
    await db.refresh(message)

    return MessageResponse.model_validate(message)


# --- Announcements ---


@router.get("/announcements", response_model=AnnouncementListResponse)
async def list_announcements(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    target_audience: Optional[str] = None,
    priority: Optional[str] = None,
    is_active: Optional[bool] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List announcements with optional filters."""
    query = select(Announcement)

    if current_user.school_id:
        query = query.where(Announcement.school_id == current_user.school_id)

    if target_audience:
        query = query.where(Announcement.target_audience == target_audience)

    if priority:
        query = query.where(Announcement.priority == priority)

    if is_active is not None:
        query = query.where(Announcement.is_active == is_active)

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    # Paginate
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    announcements = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return AnnouncementListResponse(
        items=[AnnouncementResponse.model_validate(a) for a in announcements],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.get("/announcements/{announcement_id}", response_model=AnnouncementResponse)
async def get_announcement(
    announcement_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single announcement by ID."""
    query = select(Announcement).where(Announcement.id == announcement_id)
    if current_user.school_id:
        query = query.where(Announcement.school_id == current_user.school_id)

    result = await db.execute(query)
    announcement = result.scalar_one_or_none()

    if not announcement:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Announcement not found",
        )

    return AnnouncementResponse.model_validate(announcement)


@router.post("/announcements", response_model=AnnouncementResponse, status_code=status.HTTP_201_CREATED)
async def create_announcement(
    data: AnnouncementCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new announcement."""
    announcement = Announcement(
        school_id=current_user.school_id,
        title=data.title,
        content=data.content,
        target_audience=data.target_audience,
        priority=data.priority,
        created_by=current_user.id,
        publish_date=data.publish_date,
        expiry_date=data.expiry_date,
    )
    db.add(announcement)
    await db.flush()
    await db.refresh(announcement)

    return AnnouncementResponse.model_validate(announcement)


@router.put("/announcements/{announcement_id}", response_model=AnnouncementResponse)
async def update_announcement(
    announcement_id: str,
    data: AnnouncementUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing announcement."""
    query = select(Announcement).where(Announcement.id == announcement_id)
    if current_user.school_id:
        query = query.where(Announcement.school_id == current_user.school_id)

    result = await db.execute(query)
    announcement = result.scalar_one_or_none()

    if not announcement:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Announcement not found",
        )

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(announcement, field, value)

    await db.flush()
    await db.refresh(announcement)

    return AnnouncementResponse.model_validate(announcement)


@router.delete("/announcements/{announcement_id}")
async def delete_announcement(
    announcement_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete an announcement (deactivate)."""
    query = select(Announcement).where(Announcement.id == announcement_id)
    if current_user.school_id:
        query = query.where(Announcement.school_id == current_user.school_id)

    result = await db.execute(query)
    announcement = result.scalar_one_or_none()

    if not announcement:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Announcement not found",
        )

    announcement.is_active = False
    await db.flush()

    return {"message": "Announcement deleted successfully"}
