"""Academic CRUD routes: Classes, Streams, Subjects, Curricula."""

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, func, or_
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.database import get_db
from app.models.academic import Class, Stream, Subject, Curriculum
from app.models.user import User
from app.schemas.academic import (
    ClassCreate,
    ClassListResponse,
    ClassResponse,
    ClassUpdate,
    StreamCreate,
    StreamResponse,
    SubjectCreate,
    SubjectListResponse,
    SubjectResponse,
    SubjectUpdate,
    CurriculumCreate,
    CurriculumListResponse,
    CurriculumResponse,
)

router = APIRouter(prefix="/academic", tags=["Academic"])


# --- Classes ---


@router.get("/classes", response_model=ClassListResponse)
async def list_classes(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List classes with pagination and optional search."""
    query = select(Class)

    if current_user.school_id:
        query = query.where(Class.school_id == current_user.school_id)

    if search:
        query = query.where(Class.name.ilike(f"%{search}%"))

    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    classes = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return ClassListResponse(
        items=[ClassResponse.model_validate(c) for c in classes],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.get("/classes/{class_id}", response_model=ClassResponse)
async def get_class(
    class_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single class by ID including streams."""
    query = select(Class).where(Class.id == class_id)
    if current_user.school_id:
        query = query.where(Class.school_id == current_user.school_id)

    result = await db.execute(query)
    cls = result.scalar_one_or_none()

    if not cls:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Class not found",
        )

    return ClassResponse.model_validate(cls)


@router.post("/classes", response_model=ClassResponse, status_code=status.HTTP_201_CREATED)
async def create_class(
    data: ClassCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new class."""
    cls = Class(
        school_id=data.school_id or current_user.school_id,
        name=data.name,
        level=data.level,
        capacity=data.capacity,
        class_teacher_id=data.class_teacher_id,
    )
    db.add(cls)
    await db.flush()
    await db.refresh(cls)

    return ClassResponse.model_validate(cls)


@router.put("/classes/{class_id}", response_model=ClassResponse)
async def update_class(
    class_id: str,
    data: ClassUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing class."""
    query = select(Class).where(Class.id == class_id)
    if current_user.school_id:
        query = query.where(Class.school_id == current_user.school_id)

    result = await db.execute(query)
    cls = result.scalar_one_or_none()

    if not cls:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Class not found",
        )

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(cls, field, value)

    await db.flush()
    await db.refresh(cls)

    return ClassResponse.model_validate(cls)


@router.delete("/classes/{class_id}")
async def delete_class(
    class_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a class."""
    query = select(Class).where(Class.id == class_id)
    if current_user.school_id:
        query = query.where(Class.school_id == current_user.school_id)

    result = await db.execute(query)
    cls = result.scalar_one_or_none()

    if not cls:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Class not found",
        )

    await db.delete(cls)
    await db.flush()

    return {"message": "Class deleted successfully"}


# --- Streams ---


@router.get("/classes/{class_id}/streams", response_model=list[StreamResponse])
async def list_streams(
    class_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List streams for a class."""
    # Verify class exists and belongs to user's school
    cls_query = select(Class).where(Class.id == class_id)
    if current_user.school_id:
        cls_query = cls_query.where(Class.school_id == current_user.school_id)

    cls_result = await db.execute(cls_query)
    cls = cls_result.scalar_one_or_none()
    if not cls:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Class not found",
        )

    query = select(Stream).where(Stream.class_id == class_id)
    result = await db.execute(query)
    streams = result.scalars().all()

    return [StreamResponse.model_validate(s) for s in streams]


@router.post(
    "/classes/{class_id}/streams",
    response_model=StreamResponse,
    status_code=status.HTTP_201_CREATED,
)
async def create_stream(
    class_id: str,
    data: StreamCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a stream within a class."""
    # Verify class exists
    cls_query = select(Class).where(Class.id == class_id)
    if current_user.school_id:
        cls_query = cls_query.where(Class.school_id == current_user.school_id)

    cls_result = await db.execute(cls_query)
    cls = cls_result.scalar_one_or_none()
    if not cls:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Class not found",
        )

    stream = Stream(class_id=class_id, name=data.name)
    db.add(stream)
    await db.flush()
    await db.refresh(stream)

    return StreamResponse.model_validate(stream)


@router.delete("/streams/{stream_id}")
async def delete_stream(
    stream_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a stream."""
    query = select(Stream).where(Stream.id == stream_id)
    result = await db.execute(query)
    stream = result.scalar_one_or_none()

    if not stream:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Stream not found",
        )

    await db.delete(stream)
    await db.flush()

    return {"message": "Stream deleted successfully"}


# --- Subjects ---


@router.get("/subjects", response_model=SubjectListResponse)
async def list_subjects(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    department: Optional[str] = None,
    is_elective: Optional[bool] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List subjects with pagination, search, and filters."""
    query = select(Subject)

    if current_user.school_id:
        query = query.where(Subject.school_id == current_user.school_id)

    if search:
        query = query.where(
            or_(
                Subject.name.ilike(f"%{search}%"),
                Subject.code.ilike(f"%{search}%"),
            )
        )

    if department:
        query = query.where(Subject.department == department)

    if is_elective is not None:
        query = query.where(Subject.is_elective == is_elective)

    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    subjects = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return SubjectListResponse(
        items=[SubjectResponse.model_validate(s) for s in subjects],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.get("/subjects/{subject_id}", response_model=SubjectResponse)
async def get_subject(
    subject_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single subject by ID."""
    query = select(Subject).where(Subject.id == subject_id)
    if current_user.school_id:
        query = query.where(Subject.school_id == current_user.school_id)

    result = await db.execute(query)
    subject = result.scalar_one_or_none()

    if not subject:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Subject not found",
        )

    return SubjectResponse.model_validate(subject)


@router.post("/subjects", response_model=SubjectResponse, status_code=status.HTTP_201_CREATED)
async def create_subject(
    data: SubjectCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new subject."""
    subject = Subject(
        school_id=data.school_id or current_user.school_id,
        name=data.name,
        code=data.code,
        department=data.department,
        is_elective=data.is_elective,
    )
    db.add(subject)
    await db.flush()
    await db.refresh(subject)

    return SubjectResponse.model_validate(subject)


@router.put("/subjects/{subject_id}", response_model=SubjectResponse)
async def update_subject(
    subject_id: str,
    data: SubjectUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing subject."""
    query = select(Subject).where(Subject.id == subject_id)
    if current_user.school_id:
        query = query.where(Subject.school_id == current_user.school_id)

    result = await db.execute(query)
    subject = result.scalar_one_or_none()

    if not subject:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Subject not found",
        )

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(subject, field, value)

    await db.flush()
    await db.refresh(subject)

    return SubjectResponse.model_validate(subject)


@router.delete("/subjects/{subject_id}")
async def delete_subject(
    subject_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a subject."""
    query = select(Subject).where(Subject.id == subject_id)
    if current_user.school_id:
        query = query.where(Subject.school_id == current_user.school_id)

    result = await db.execute(query)
    subject = result.scalar_one_or_none()

    if not subject:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Subject not found",
        )

    await db.delete(subject)
    await db.flush()

    return {"message": "Subject deleted successfully"}


# --- Curricula ---


@router.get("/curricula", response_model=CurriculumListResponse)
async def list_curricula(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    class_id: Optional[str] = None,
    subject_id: Optional[str] = None,
    term: Optional[str] = None,
    year: Optional[int] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List curricula with pagination and filters."""
    query = select(Curriculum)

    if current_user.school_id:
        query = query.where(Curriculum.school_id == current_user.school_id)

    if class_id:
        query = query.where(Curriculum.class_id == class_id)

    if subject_id:
        query = query.where(Curriculum.subject_id == subject_id)

    if term:
        query = query.where(Curriculum.term == term)

    if year:
        query = query.where(Curriculum.year == year)

    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    curricula = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return CurriculumListResponse(
        items=[CurriculumResponse.model_validate(c) for c in curricula],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.post("/curricula", response_model=CurriculumResponse, status_code=status.HTTP_201_CREATED)
async def create_curriculum(
    data: CurriculumCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new curriculum entry."""
    curriculum = Curriculum(
        school_id=data.school_id or current_user.school_id,
        subject_id=data.subject_id,
        class_id=data.class_id,
        term=data.term,
        year=data.year,
        syllabus_url=data.syllabus_url,
    )
    db.add(curriculum)
    await db.flush()
    await db.refresh(curriculum)

    return CurriculumResponse.model_validate(curriculum)


@router.delete("/curricula/{curriculum_id}")
async def delete_curriculum(
    curriculum_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a curriculum entry."""
    query = select(Curriculum).where(Curriculum.id == curriculum_id)
    if current_user.school_id:
        query = query.where(Curriculum.school_id == current_user.school_id)

    result = await db.execute(query)
    curriculum = result.scalar_one_or_none()

    if not curriculum:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Curriculum not found",
        )

    await db.delete(curriculum)
    await db.flush()

    return {"message": "Curriculum deleted successfully"}
