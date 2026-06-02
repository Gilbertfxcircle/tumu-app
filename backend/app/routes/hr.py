"""HR CRUD routes: Leave Requests and Staff Appraisals."""

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.database import get_db
from app.models.hr import LeaveRequest, StaffAppraisal
from app.models.user import User
from app.schemas.hr import (
    LeaveRequestCreate,
    LeaveRequestListResponse,
    LeaveRequestResponse,
    LeaveRequestUpdate,
    StaffAppraisalCreate,
    StaffAppraisalListResponse,
    StaffAppraisalResponse,
    StaffAppraisalUpdate,
)

router = APIRouter(prefix="/hr", tags=["HR"])


# ==================== Leave Requests ====================


@router.get("/leave-requests", response_model=LeaveRequestListResponse)
async def list_leave_requests(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    staff_id: Optional[str] = None,
    status_filter: Optional[str] = Query(None, alias="status"),
    leave_type: Optional[str] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List leave requests with pagination and optional filters."""
    query = select(LeaveRequest)

    if current_user.school_id:
        query = query.where(LeaveRequest.school_id == current_user.school_id)

    if staff_id:
        query = query.where(LeaveRequest.staff_id == staff_id)

    if status_filter:
        query = query.where(LeaveRequest.status == status_filter)

    if leave_type:
        query = query.where(LeaveRequest.leave_type == leave_type)

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    # Paginate
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    items = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return LeaveRequestListResponse(
        items=[LeaveRequestResponse.model_validate(i) for i in items],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.get("/leave-requests/{leave_request_id}", response_model=LeaveRequestResponse)
async def get_leave_request(
    leave_request_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single leave request by ID."""
    query = select(LeaveRequest).where(LeaveRequest.id == leave_request_id)
    if current_user.school_id:
        query = query.where(LeaveRequest.school_id == current_user.school_id)

    result = await db.execute(query)
    item = result.scalar_one_or_none()

    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Leave request not found",
        )

    return LeaveRequestResponse.model_validate(item)


@router.post("/leave-requests", response_model=LeaveRequestResponse, status_code=status.HTTP_201_CREATED)
async def create_leave_request(
    data: LeaveRequestCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Submit a new leave request."""
    leave_request = LeaveRequest(
        school_id=current_user.school_id,
        staff_id=data.staff_id,
        leave_type=data.leave_type,
        start_date=data.start_date,
        end_date=data.end_date,
        reason=data.reason,
        status="pending",
    )
    db.add(leave_request)
    await db.flush()
    await db.refresh(leave_request)

    return LeaveRequestResponse.model_validate(leave_request)


@router.put("/leave-requests/{leave_request_id}/approve", response_model=LeaveRequestResponse)
async def approve_leave_request(
    leave_request_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Approve a leave request."""
    query = select(LeaveRequest).where(LeaveRequest.id == leave_request_id)
    if current_user.school_id:
        query = query.where(LeaveRequest.school_id == current_user.school_id)

    result = await db.execute(query)
    item = result.scalar_one_or_none()

    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Leave request not found",
        )

    item.status = "approved"
    item.approved_by = current_user.id

    await db.flush()
    await db.refresh(item)

    return LeaveRequestResponse.model_validate(item)


@router.put("/leave-requests/{leave_request_id}/reject", response_model=LeaveRequestResponse)
async def reject_leave_request(
    leave_request_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Reject a leave request."""
    query = select(LeaveRequest).where(LeaveRequest.id == leave_request_id)
    if current_user.school_id:
        query = query.where(LeaveRequest.school_id == current_user.school_id)

    result = await db.execute(query)
    item = result.scalar_one_or_none()

    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Leave request not found",
        )

    item.status = "rejected"

    await db.flush()
    await db.refresh(item)

    return LeaveRequestResponse.model_validate(item)


# ==================== Staff Appraisals ====================


@router.get("/appraisals", response_model=StaffAppraisalListResponse)
async def list_appraisals(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    staff_id: Optional[str] = None,
    period: Optional[str] = None,
    status_filter: Optional[str] = Query(None, alias="status"),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List staff appraisals with pagination and optional filters."""
    query = select(StaffAppraisal)

    if current_user.school_id:
        query = query.where(StaffAppraisal.school_id == current_user.school_id)

    if staff_id:
        query = query.where(StaffAppraisal.staff_id == staff_id)

    if period:
        query = query.where(StaffAppraisal.period == period)

    if status_filter:
        query = query.where(StaffAppraisal.status == status_filter)

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    # Paginate
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    items = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return StaffAppraisalListResponse(
        items=[StaffAppraisalResponse.model_validate(i) for i in items],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.get("/appraisals/{appraisal_id}", response_model=StaffAppraisalResponse)
async def get_appraisal(
    appraisal_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single staff appraisal by ID."""
    query = select(StaffAppraisal).where(StaffAppraisal.id == appraisal_id)
    if current_user.school_id:
        query = query.where(StaffAppraisal.school_id == current_user.school_id)

    result = await db.execute(query)
    item = result.scalar_one_or_none()

    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Appraisal not found",
        )

    return StaffAppraisalResponse.model_validate(item)


@router.post("/appraisals", response_model=StaffAppraisalResponse, status_code=status.HTTP_201_CREATED)
async def create_appraisal(
    data: StaffAppraisalCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new staff appraisal."""
    appraisal = StaffAppraisal(
        school_id=current_user.school_id,
        staff_id=data.staff_id,
        period=data.period,
        score=data.score,
        reviewer_id=data.reviewer_id or current_user.id,
        comments=data.comments,
        status=data.status,
    )
    db.add(appraisal)
    await db.flush()
    await db.refresh(appraisal)

    return StaffAppraisalResponse.model_validate(appraisal)


@router.put("/appraisals/{appraisal_id}", response_model=StaffAppraisalResponse)
async def update_appraisal(
    appraisal_id: str,
    data: StaffAppraisalUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing staff appraisal."""
    query = select(StaffAppraisal).where(StaffAppraisal.id == appraisal_id)
    if current_user.school_id:
        query = query.where(StaffAppraisal.school_id == current_user.school_id)

    result = await db.execute(query)
    item = result.scalar_one_or_none()

    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Appraisal not found",
        )

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(item, field, value)

    await db.flush()
    await db.refresh(item)

    return StaffAppraisalResponse.model_validate(item)
