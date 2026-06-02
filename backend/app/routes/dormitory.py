"""Dormitory routes: Dormitories, Rooms, Bed Allocations."""

from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.database import get_db
from app.models.dormitory import Dormitory, Room, BedAllocation
from app.models.user import User
from app.schemas.dormitory import (
    DormitoryCreate,
    DormitoryUpdate,
    DormitoryListResponse,
    DormitoryResponse,
    RoomCreate,
    RoomResponse,
    RoomListResponse,
    BedAllocationCreate,
    BedAllocationResponse,
    BedAllocationListResponse,
    OccupancyStatsResponse,
    DormitoryOccupancyStat,
)

router = APIRouter(prefix="/dormitory", tags=["Dormitory"])


# --- Dormitories ---


@router.get("", response_model=DormitoryListResponse)
async def list_dormitories(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    gender: Optional[str] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List dormitories with pagination and optional gender filter."""
    query = select(Dormitory)

    if current_user.school_id:
        query = query.where(Dormitory.school_id == current_user.school_id)

    if gender:
        query = query.where(Dormitory.gender == gender)

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    # Paginate
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    dormitories = result.scalars().unique().all()

    pages = (total + page_size - 1) // page_size

    return DormitoryListResponse(
        items=[DormitoryResponse.model_validate(d) for d in dormitories],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.get("/occupancy", response_model=OccupancyStatsResponse)
async def get_occupancy_stats(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get occupancy statistics across all dormitories."""
    query = select(Dormitory)
    if current_user.school_id:
        query = query.where(Dormitory.school_id == current_user.school_id)

    result = await db.execute(query)
    dormitories = result.scalars().unique().all()

    total_capacity = 0
    total_occupied = 0
    by_dormitory = []

    for dorm in dormitories:
        dorm_capacity = dorm.capacity or 0
        dorm_occupied = sum(room.current_occupancy for room in dorm.rooms)
        total_capacity += dorm_capacity
        total_occupied += dorm_occupied

        occupancy_pct = (dorm_occupied / dorm_capacity * 100) if dorm_capacity > 0 else 0.0

        by_dormitory.append(
            DormitoryOccupancyStat(
                dormitory_id=dorm.id,
                dormitory_name=dorm.name,
                total_capacity=dorm_capacity,
                total_occupied=dorm_occupied,
                occupancy_percentage=round(occupancy_pct, 1),
            )
        )

    overall_pct = (total_occupied / total_capacity * 100) if total_capacity > 0 else 0.0

    return OccupancyStatsResponse(
        total_capacity=total_capacity,
        total_occupied=total_occupied,
        occupancy_percentage=round(overall_pct, 1),
        by_dormitory=by_dormitory,
    )


@router.get("/{dormitory_id}", response_model=DormitoryResponse)
async def get_dormitory(
    dormitory_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single dormitory by ID (includes rooms)."""
    query = select(Dormitory).where(Dormitory.id == dormitory_id)
    if current_user.school_id:
        query = query.where(Dormitory.school_id == current_user.school_id)

    result = await db.execute(query)
    dormitory = result.scalar_one_or_none()

    if not dormitory:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Dormitory not found",
        )

    return DormitoryResponse.model_validate(dormitory)


@router.post("", response_model=DormitoryResponse, status_code=status.HTTP_201_CREATED)
async def create_dormitory(
    data: DormitoryCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new dormitory."""
    dormitory = Dormitory(
        school_id=current_user.school_id,
        name=data.name,
        gender=data.gender,
        capacity=data.capacity,
        warden_id=data.warden_id,
        floor_count=data.floor_count,
    )
    db.add(dormitory)
    await db.flush()
    await db.refresh(dormitory)

    return DormitoryResponse.model_validate(dormitory)


@router.put("/{dormitory_id}", response_model=DormitoryResponse)
async def update_dormitory(
    dormitory_id: str,
    data: DormitoryUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing dormitory."""
    query = select(Dormitory).where(Dormitory.id == dormitory_id)
    if current_user.school_id:
        query = query.where(Dormitory.school_id == current_user.school_id)

    result = await db.execute(query)
    dormitory = result.scalar_one_or_none()

    if not dormitory:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Dormitory not found",
        )

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(dormitory, field, value)

    await db.flush()
    await db.refresh(dormitory)

    return DormitoryResponse.model_validate(dormitory)


@router.delete("/{dormitory_id}")
async def delete_dormitory(
    dormitory_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a dormitory."""
    query = select(Dormitory).where(Dormitory.id == dormitory_id)
    if current_user.school_id:
        query = query.where(Dormitory.school_id == current_user.school_id)

    result = await db.execute(query)
    dormitory = result.scalar_one_or_none()

    if not dormitory:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Dormitory not found",
        )

    await db.delete(dormitory)
    await db.flush()

    return {"message": "Dormitory deleted successfully"}


# --- Rooms ---


@router.get("/{dormitory_id}/rooms", response_model=RoomListResponse)
async def list_rooms(
    dormitory_id: str,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List rooms in a dormitory."""
    # Verify dormitory exists and belongs to user's school
    dorm_query = select(Dormitory).where(Dormitory.id == dormitory_id)
    if current_user.school_id:
        dorm_query = dorm_query.where(Dormitory.school_id == current_user.school_id)

    dorm_result = await db.execute(dorm_query)
    dormitory = dorm_result.scalar_one_or_none()

    if not dormitory:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Dormitory not found",
        )

    query = select(Room).where(Room.dormitory_id == dormitory_id)

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    # Paginate
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    rooms = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return RoomListResponse(
        items=[RoomResponse.model_validate(r) for r in rooms],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.post("/{dormitory_id}/rooms", response_model=RoomResponse, status_code=status.HTTP_201_CREATED)
async def create_room(
    dormitory_id: str,
    data: RoomCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new room in a dormitory."""
    # Verify dormitory exists
    dorm_query = select(Dormitory).where(Dormitory.id == dormitory_id)
    if current_user.school_id:
        dorm_query = dorm_query.where(Dormitory.school_id == current_user.school_id)

    dorm_result = await db.execute(dorm_query)
    dormitory = dorm_result.scalar_one_or_none()

    if not dormitory:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Dormitory not found",
        )

    room = Room(
        dormitory_id=dormitory_id,
        room_number=data.room_number,
        capacity=data.capacity,
        floor=data.floor,
    )
    db.add(room)
    await db.flush()
    await db.refresh(room)

    return RoomResponse.model_validate(room)


@router.delete("/rooms/{room_id}")
async def delete_room(
    room_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a room."""
    query = select(Room).where(Room.id == room_id)
    result = await db.execute(query)
    room = result.scalar_one_or_none()

    if not room:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Room not found",
        )

    await db.delete(room)
    await db.flush()

    return {"message": "Room deleted successfully"}


# --- Bed Allocations ---


@router.post("/rooms/{room_id}/allocate", response_model=BedAllocationResponse, status_code=status.HTTP_201_CREATED)
async def allocate_bed(
    room_id: str,
    data: BedAllocationCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Allocate a student to a bed in a room."""
    # Get room and validate capacity
    query = select(Room).where(Room.id == room_id)
    result = await db.execute(query)
    room = result.scalar_one_or_none()

    if not room:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Room not found",
        )

    if room.capacity is not None and room.current_occupancy >= room.capacity:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Room is at full capacity",
        )

    allocation = BedAllocation(
        room_id=room_id,
        student_id=data.student_id,
        bed_number=data.bed_number,
        allocated_date=date.today(),
        status="allocated",
    )
    db.add(allocation)

    # Increment room occupancy
    room.current_occupancy += 1

    await db.flush()
    await db.refresh(allocation)

    return BedAllocationResponse.model_validate(allocation)


@router.put("/allocations/{allocation_id}/vacate", response_model=BedAllocationResponse)
async def vacate_bed(
    allocation_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Vacate a bed allocation."""
    query = select(BedAllocation).where(BedAllocation.id == allocation_id)
    result = await db.execute(query)
    allocation = result.scalar_one_or_none()

    if not allocation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Bed allocation not found",
        )

    if allocation.status == "vacated":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Bed allocation is already vacated",
        )

    allocation.vacated_date = date.today()
    allocation.status = "vacated"

    # Decrement room occupancy
    room_query = select(Room).where(Room.id == allocation.room_id)
    room_result = await db.execute(room_query)
    room = room_result.scalar_one_or_none()

    if room and room.current_occupancy > 0:
        room.current_occupancy -= 1

    await db.flush()
    await db.refresh(allocation)

    return BedAllocationResponse.model_validate(allocation)
