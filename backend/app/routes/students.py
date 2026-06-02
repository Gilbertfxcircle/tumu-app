"""Student CRUD routes."""

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, func, or_
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.database import get_db
from app.models.student import Student
from app.models.user import User
from app.schemas.student import (
    StudentCreate,
    StudentListResponse,
    StudentResponse,
    StudentUpdate,
)

router = APIRouter(prefix="/students", tags=["Students"])


@router.get("", response_model=StudentListResponse)
async def list_students(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    class_id: Optional[str] = None,
    status_filter: Optional[str] = Query(None, alias="status"),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List students with pagination and optional search."""
    query = select(Student)

    # Filter by school if user is school-bound
    if current_user.school_id:
        query = query.where(Student.school_id == current_user.school_id)

    if search:
        query = query.where(
            or_(
                Student.first_name.ilike(f"%{search}%"),
                Student.last_name.ilike(f"%{search}%"),
                Student.admission_number.ilike(f"%{search}%"),
            )
        )

    if class_id:
        query = query.where(Student.class_id == class_id)

    if status_filter:
        query = query.where(Student.status == status_filter)

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    # Paginate
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    students = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return StudentListResponse(
        items=[StudentResponse.model_validate(s) for s in students],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.get("/{student_id}", response_model=StudentResponse)
async def get_student(
    student_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single student by ID."""
    query = select(Student).where(Student.id == student_id)
    if current_user.school_id:
        query = query.where(Student.school_id == current_user.school_id)

    result = await db.execute(query)
    student = result.scalar_one_or_none()

    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found",
        )

    return StudentResponse.model_validate(student)


@router.post("", response_model=StudentResponse, status_code=status.HTTP_201_CREATED)
async def create_student(
    data: StudentCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new student."""
    student = Student(
        school_id=data.school_id or current_user.school_id,
        admission_number=data.admission_number,
        first_name=data.first_name,
        last_name=data.last_name,
        dob=data.dob,
        gender=data.gender,
        nationality=data.nationality,
        religion=data.religion,
        class_id=data.class_id,
        stream_id=data.stream_id,
        parent_id=data.parent_id,
        photo_url=data.photo_url,
        enrollment_date=data.enrollment_date,
        status=data.status,
        medical_info=data.medical_info,
        special_needs=data.special_needs,
        previous_school=data.previous_school,
    )
    db.add(student)
    await db.flush()
    await db.refresh(student)

    return StudentResponse.model_validate(student)


@router.put("/{student_id}", response_model=StudentResponse)
async def update_student(
    student_id: str,
    data: StudentUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing student."""
    query = select(Student).where(Student.id == student_id)
    if current_user.school_id:
        query = query.where(Student.school_id == current_user.school_id)

    result = await db.execute(query)
    student = result.scalar_one_or_none()

    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found",
        )

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(student, field, value)

    await db.flush()
    await db.refresh(student)

    return StudentResponse.model_validate(student)


@router.delete("/{student_id}")
async def delete_student(
    student_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a student (soft delete by setting status to withdrawn)."""
    query = select(Student).where(Student.id == student_id)
    if current_user.school_id:
        query = query.where(Student.school_id == current_user.school_id)

    result = await db.execute(query)
    student = result.scalar_one_or_none()

    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found",
        )

    student.status = "withdrawn"
    await db.flush()

    return {"message": "Student deleted successfully"}
