"""Staff CRUD routes."""

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, func, or_
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.database import get_db
from app.models.staff import Staff
from app.models.user import User
from app.schemas.staff import StaffCreate, StaffResponse, StaffUpdate

router = APIRouter(prefix="/staff", tags=["Staff"])


@router.get("")
async def list_staff(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    department: Optional[str] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List staff with pagination and search."""
    query = select(Staff)

    if current_user.school_id:
        query = query.where(Staff.school_id == current_user.school_id)

    if search:
        query = query.where(
            or_(
                Staff.first_name.ilike(f"%{search}%"),
                Staff.last_name.ilike(f"%{search}%"),
                Staff.employee_number.ilike(f"%{search}%"),
            )
        )

    if department:
        query = query.where(Staff.department == department)

    # Count
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    # Paginate
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    staff_list = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return {
        "items": [StaffResponse.model_validate(s) for s in staff_list],
        "total": total,
        "page": page,
        "page_size": page_size,
        "pages": pages,
    }


@router.get("/{staff_id}", response_model=StaffResponse)
async def get_staff(
    staff_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single staff member by ID."""
    query = select(Staff).where(Staff.id == staff_id)
    if current_user.school_id:
        query = query.where(Staff.school_id == current_user.school_id)

    result = await db.execute(query)
    staff = result.scalar_one_or_none()

    if not staff:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Staff member not found",
        )

    return StaffResponse.model_validate(staff)


@router.post("", response_model=StaffResponse, status_code=status.HTTP_201_CREATED)
async def create_staff(
    data: StaffCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new staff member."""
    staff = Staff(
        school_id=data.school_id or current_user.school_id,
        user_id=data.user_id,
        employee_number=data.employee_number,
        first_name=data.first_name,
        last_name=data.last_name,
        department=data.department,
        designation=data.designation,
        qualification=data.qualification,
        date_joined=data.date_joined,
        salary=data.salary,
        bank_account=data.bank_account,
        contract_type=data.contract_type,
        status=data.status,
    )
    db.add(staff)
    await db.flush()
    await db.refresh(staff)

    return StaffResponse.model_validate(staff)


@router.put("/{staff_id}", response_model=StaffResponse)
async def update_staff(
    staff_id: str,
    data: StaffUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing staff member."""
    query = select(Staff).where(Staff.id == staff_id)
    if current_user.school_id:
        query = query.where(Staff.school_id == current_user.school_id)

    result = await db.execute(query)
    staff = result.scalar_one_or_none()

    if not staff:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Staff member not found",
        )

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(staff, field, value)

    await db.flush()
    await db.refresh(staff)

    return StaffResponse.model_validate(staff)


@router.delete("/{staff_id}")
async def delete_staff(
    staff_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a staff member (soft delete)."""
    query = select(Staff).where(Staff.id == staff_id)
    if current_user.school_id:
        query = query.where(Staff.school_id == current_user.school_id)

    result = await db.execute(query)
    staff = result.scalar_one_or_none()

    if not staff:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Staff member not found",
        )

    staff.status = "terminated"
    await db.flush()

    return {"message": "Staff member deleted successfully"}
