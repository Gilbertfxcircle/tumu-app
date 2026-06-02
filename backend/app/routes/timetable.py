"""Timetable CRUD routes with conflict detection."""

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, func, and_
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.database import get_db
from app.models.academic import Timetable, TimetableSlot
from app.models.user import User
from app.schemas.academic import (
    TimetableCreate,
    TimetableListResponse,
    TimetableResponse,
    TimetableUpdate,
    TimetableSlotCreate,
    TimetableSlotResponse,
)

router = APIRouter(prefix="/timetable", tags=["Timetable"])


@router.get("", response_model=TimetableListResponse)
async def list_timetables(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    class_id: Optional[str] = None,
    term: Optional[str] = None,
    year: Optional[int] = None,
    is_active: Optional[bool] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List timetables with pagination and filters."""
    query = select(Timetable)

    if current_user.school_id:
        query = query.where(Timetable.school_id == current_user.school_id)

    if class_id:
        query = query.where(Timetable.class_id == class_id)

    if term:
        query = query.where(Timetable.term == term)

    if year:
        query = query.where(Timetable.year == year)

    if is_active is not None:
        query = query.where(Timetable.is_active == is_active)

    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    timetables = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return TimetableListResponse(
        items=[TimetableResponse.model_validate(t) for t in timetables],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.get("/teacher/{teacher_id}", response_model=list[TimetableSlotResponse])
async def get_teacher_schedule(
    teacher_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get all slots for a teacher across all active timetables."""
    # Find active timetable IDs for the user's school
    tt_query = select(Timetable.id).where(Timetable.is_active == True)
    if current_user.school_id:
        tt_query = tt_query.where(Timetable.school_id == current_user.school_id)

    tt_result = await db.execute(tt_query)
    active_tt_ids = [row[0] for row in tt_result.all()]

    if not active_tt_ids:
        return []

    slot_query = select(TimetableSlot).where(
        and_(
            TimetableSlot.timetable_id.in_(active_tt_ids),
            TimetableSlot.teacher_id == teacher_id,
        )
    )
    result = await db.execute(slot_query)
    slots = result.scalars().all()

    return [TimetableSlotResponse.model_validate(s) for s in slots]


@router.get("/{timetable_id}", response_model=TimetableResponse)
async def get_timetable(
    timetable_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single timetable by ID including slots."""
    query = select(Timetable).where(Timetable.id == timetable_id)
    if current_user.school_id:
        query = query.where(Timetable.school_id == current_user.school_id)

    result = await db.execute(query)
    timetable = result.scalar_one_or_none()

    if not timetable:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Timetable not found",
        )

    return TimetableResponse.model_validate(timetable)


@router.post("", response_model=TimetableResponse, status_code=status.HTTP_201_CREATED)
async def create_timetable(
    data: TimetableCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new timetable."""
    timetable = Timetable(
        school_id=data.school_id or current_user.school_id,
        class_id=data.class_id,
        term=data.term,
        year=data.year,
        is_active=data.is_active,
    )
    db.add(timetable)
    await db.flush()
    await db.refresh(timetable)

    return TimetableResponse.model_validate(timetable)


@router.put("/{timetable_id}", response_model=TimetableResponse)
async def update_timetable(
    timetable_id: str,
    data: TimetableUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing timetable."""
    query = select(Timetable).where(Timetable.id == timetable_id)
    if current_user.school_id:
        query = query.where(Timetable.school_id == current_user.school_id)

    result = await db.execute(query)
    timetable = result.scalar_one_or_none()

    if not timetable:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Timetable not found",
        )

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(timetable, field, value)

    await db.flush()
    await db.refresh(timetable)

    return TimetableResponse.model_validate(timetable)


@router.delete("/{timetable_id}")
async def delete_timetable(
    timetable_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a timetable."""
    query = select(Timetable).where(Timetable.id == timetable_id)
    if current_user.school_id:
        query = query.where(Timetable.school_id == current_user.school_id)

    result = await db.execute(query)
    timetable = result.scalar_one_or_none()

    if not timetable:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Timetable not found",
        )

    await db.delete(timetable)
    await db.flush()

    return {"message": "Timetable deleted successfully"}


# --- Slots ---


@router.post(
    "/{timetable_id}/slots",
    response_model=TimetableSlotResponse,
    status_code=status.HTTP_201_CREATED,
)
async def add_slot(
    timetable_id: str,
    data: TimetableSlotCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Add a slot to a timetable with conflict detection.

    Checks:
    - Teacher is not already assigned at the same day/time in any active timetable
    - Room is not already occupied at the same day/time in any active timetable
    """
    # Verify timetable exists
    tt_query = select(Timetable).where(Timetable.id == timetable_id)
    if current_user.school_id:
        tt_query = tt_query.where(Timetable.school_id == current_user.school_id)

    tt_result = await db.execute(tt_query)
    timetable = tt_result.scalar_one_or_none()

    if not timetable:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Timetable not found",
        )

    # Get all active timetable IDs in the school for conflict checking
    active_tt_query = select(Timetable.id).where(
        and_(
            Timetable.school_id == timetable.school_id,
            Timetable.is_active == True,
        )
    )
    active_tt_result = await db.execute(active_tt_query)
    active_tt_ids = [row[0] for row in active_tt_result.all()]

    # Check teacher conflict
    if data.teacher_id:
        teacher_conflict_query = select(TimetableSlot).where(
            and_(
                TimetableSlot.timetable_id.in_(active_tt_ids),
                TimetableSlot.teacher_id == data.teacher_id,
                TimetableSlot.day_of_week == data.day_of_week,
                TimetableSlot.start_time < data.end_time,
                TimetableSlot.end_time > data.start_time,
            )
        )
        teacher_result = await db.execute(teacher_conflict_query)
        if teacher_result.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Teacher is already assigned to another slot at this day and time",
            )

    # Check room conflict
    if data.room:
        room_conflict_query = select(TimetableSlot).where(
            and_(
                TimetableSlot.timetable_id.in_(active_tt_ids),
                TimetableSlot.room == data.room,
                TimetableSlot.day_of_week == data.day_of_week,
                TimetableSlot.start_time < data.end_time,
                TimetableSlot.end_time > data.start_time,
            )
        )
        room_result = await db.execute(room_conflict_query)
        if room_result.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Room is already occupied at this day and time",
            )

    slot = TimetableSlot(
        timetable_id=timetable_id,
        day_of_week=data.day_of_week,
        start_time=data.start_time,
        end_time=data.end_time,
        subject_id=data.subject_id,
        teacher_id=data.teacher_id,
        room=data.room,
    )
    db.add(slot)
    await db.flush()
    await db.refresh(slot)

    return TimetableSlotResponse.model_validate(slot)


@router.delete("/{timetable_id}/slots/{slot_id}")
async def delete_slot(
    timetable_id: str,
    slot_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a slot from a timetable."""
    query = select(TimetableSlot).where(
        and_(
            TimetableSlot.id == slot_id,
            TimetableSlot.timetable_id == timetable_id,
        )
    )
    result = await db.execute(query)
    slot = result.scalar_one_or_none()

    if not slot:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Slot not found",
        )

    await db.delete(slot)
    await db.flush()

    return {"message": "Slot deleted successfully"}
