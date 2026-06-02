"""Visitor CRUD routes."""

from datetime import date, datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.database import get_db
from app.models.visitor import Visitor
from app.models.user import User
from app.schemas.visitor import (
    VisitorCreate,
    VisitorUpdate,
    VisitorResponse,
    VisitorListResponse,
)

router = APIRouter(prefix="/visitors", tags=["Visitors"])


@router.get("", response_model=VisitorListResponse)
async def list_visitors(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status_filter: Optional[str] = Query(None, alias="status"),
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List visitors with pagination and optional filters."""
    query = select(Visitor)

    if current_user.school_id:
        query = query.where(Visitor.school_id == current_user.school_id)

    if status_filter == "active":
        query = query.where(Visitor.check_out.is_(None))
    elif status_filter == "checked_out":
        query = query.where(Visitor.check_out.isnot(None))

    if date_from:
        query = query.where(Visitor.check_in >= date_from)

    if date_to:
        query = query.where(Visitor.check_in <= date_to)

    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size).order_by(Visitor.check_in.desc())

    result = await db.execute(query)
    visitors = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return VisitorListResponse(
        items=[VisitorResponse.model_validate(v) for v in visitors],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.get("/active", response_model=VisitorListResponse)
async def list_active_visitors(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List currently checked-in visitors (check_out is null)."""
    query = select(Visitor).where(Visitor.check_out.is_(None))

    if current_user.school_id:
        query = query.where(Visitor.school_id == current_user.school_id)

    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size).order_by(Visitor.check_in.desc())

    result = await db.execute(query)
    visitors = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return VisitorListResponse(
        items=[VisitorResponse.model_validate(v) for v in visitors],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.get("/{visitor_id}", response_model=VisitorResponse)
async def get_visitor(
    visitor_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single visitor by ID."""
    query = select(Visitor).where(Visitor.id == visitor_id)
    if current_user.school_id:
        query = query.where(Visitor.school_id == current_user.school_id)

    result = await db.execute(query)
    visitor = result.scalar_one_or_none()

    if not visitor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Visitor not found",
        )

    return VisitorResponse.model_validate(visitor)


@router.post("", response_model=VisitorResponse, status_code=status.HTTP_201_CREATED)
async def create_visitor(
    data: VisitorCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Register/check-in a visitor. check_in time is auto-set."""
    visitor = Visitor(
        school_id=data.school_id or current_user.school_id,
        name=data.name,
        phone=data.phone,
        purpose=data.purpose,
        whom_to_see=data.whom_to_see,
        id_number=data.id_number,
        vehicle_registration=data.vehicle_registration,
        check_in=datetime.now(timezone.utc),
        badge_number=data.badge_number,
        approved_by=current_user.id,
    )
    db.add(visitor)
    await db.flush()
    await db.refresh(visitor)

    return VisitorResponse.model_validate(visitor)


@router.put("/{visitor_id}/checkout", response_model=VisitorResponse)
async def checkout_visitor(
    visitor_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Check out a visitor by setting check_out time."""
    query = select(Visitor).where(Visitor.id == visitor_id)
    if current_user.school_id:
        query = query.where(Visitor.school_id == current_user.school_id)

    result = await db.execute(query)
    visitor = result.scalar_one_or_none()

    if not visitor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Visitor not found",
        )

    if visitor.check_out:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Visitor already checked out",
        )

    visitor.check_out = datetime.now(timezone.utc)

    await db.flush()
    await db.refresh(visitor)

    return VisitorResponse.model_validate(visitor)
