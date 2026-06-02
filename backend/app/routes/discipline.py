"""Discipline routes: Discipline case management."""

from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.database import get_db
from app.models.discipline import DisciplineCase
from app.models.user import User
from app.schemas.discipline import (
    DisciplineCaseCreate,
    DisciplineCaseUpdate,
    DisciplineCaseListResponse,
    DisciplineCaseResponse,
)

router = APIRouter(prefix="/discipline", tags=["Discipline"])


@router.get("", response_model=DisciplineCaseListResponse)
async def list_discipline_cases(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    student_id: Optional[str] = None,
    category: Optional[str] = None,
    severity: Optional[str] = None,
    status_filter: Optional[str] = Query(None, alias="status"),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List discipline cases with pagination and filters."""
    query = select(DisciplineCase)

    if current_user.school_id:
        query = query.where(DisciplineCase.school_id == current_user.school_id)

    if student_id:
        query = query.where(DisciplineCase.student_id == student_id)

    if category:
        query = query.where(DisciplineCase.category == category)

    if severity:
        query = query.where(DisciplineCase.severity == severity)

    if status_filter:
        query = query.where(DisciplineCase.status == status_filter)

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    # Paginate
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    cases = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return DisciplineCaseListResponse(
        items=[DisciplineCaseResponse.model_validate(c) for c in cases],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.get("/{case_id}", response_model=DisciplineCaseResponse)
async def get_discipline_case(
    case_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single discipline case by ID."""
    query = select(DisciplineCase).where(DisciplineCase.id == case_id)
    if current_user.school_id:
        query = query.where(DisciplineCase.school_id == current_user.school_id)

    result = await db.execute(query)
    case = result.scalar_one_or_none()

    if not case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Discipline case not found",
        )

    return DisciplineCaseResponse.model_validate(case)


@router.post("", response_model=DisciplineCaseResponse, status_code=status.HTTP_201_CREATED)
async def create_discipline_case(
    data: DisciplineCaseCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new discipline case."""
    case = DisciplineCase(
        school_id=current_user.school_id,
        student_id=data.student_id,
        reported_by=current_user.id,
        incident_date=data.incident_date,
        category=data.category,
        description=data.description,
        severity=data.severity,
        action_taken=data.action_taken,
    )
    db.add(case)
    await db.flush()
    await db.refresh(case)

    return DisciplineCaseResponse.model_validate(case)


@router.put("/{case_id}", response_model=DisciplineCaseResponse)
async def update_discipline_case(
    case_id: str,
    data: DisciplineCaseUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing discipline case."""
    query = select(DisciplineCase).where(DisciplineCase.id == case_id)
    if current_user.school_id:
        query = query.where(DisciplineCase.school_id == current_user.school_id)

    result = await db.execute(query)
    case = result.scalar_one_or_none()

    if not case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Discipline case not found",
        )

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(case, field, value)

    await db.flush()
    await db.refresh(case)

    return DisciplineCaseResponse.model_validate(case)


@router.delete("/{case_id}")
async def delete_discipline_case(
    case_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a discipline case (soft delete by setting status to closed)."""
    query = select(DisciplineCase).where(DisciplineCase.id == case_id)
    if current_user.school_id:
        query = query.where(DisciplineCase.school_id == current_user.school_id)

    result = await db.execute(query)
    case = result.scalar_one_or_none()

    if not case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Discipline case not found",
        )

    case.status = "closed"
    await db.flush()

    return {"message": "Discipline case deleted successfully"}


@router.put("/{case_id}/resolve", response_model=DisciplineCaseResponse)
async def resolve_discipline_case(
    case_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Mark a discipline case as resolved."""
    query = select(DisciplineCase).where(DisciplineCase.id == case_id)
    if current_user.school_id:
        query = query.where(DisciplineCase.school_id == current_user.school_id)

    result = await db.execute(query)
    case = result.scalar_one_or_none()

    if not case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Discipline case not found",
        )

    case.status = "resolved"
    case.resolved_date = date.today()
    await db.flush()
    await db.refresh(case)

    return DisciplineCaseResponse.model_validate(case)


@router.put("/{case_id}/notify-parent", response_model=DisciplineCaseResponse)
async def notify_parent(
    case_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Mark that the parent has been notified about a discipline case."""
    query = select(DisciplineCase).where(DisciplineCase.id == case_id)
    if current_user.school_id:
        query = query.where(DisciplineCase.school_id == current_user.school_id)

    result = await db.execute(query)
    case = result.scalar_one_or_none()

    if not case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Discipline case not found",
        )

    case.parent_notified = True
    await db.flush()
    await db.refresh(case)

    return DisciplineCaseResponse.model_validate(case)
