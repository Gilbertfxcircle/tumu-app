"""Examination CRUD routes."""

from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.database import get_db
from app.models.examination import Examination, ExamResult, ReportCard
from app.models.student import Student
from app.models.user import User
from app.schemas.examination import (
    ExaminationCreate,
    ExaminationUpdate,
    ExaminationResponse,
    ExaminationListResponse,
    ExamResultBulkCreate,
    ExamResultUpdate,
    ExamResultResponse,
    ExamResultListResponse,
    ReportCardResponse,
    ReportCardListResponse,
    ReportCardGenerate,
    RankingEntry,
    RankingResponse,
)

router = APIRouter(prefix="/exams", tags=["Examinations"])


# ==================== Examination CRUD ====================


@router.get("", response_model=ExaminationListResponse)
async def list_examinations(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    term: Optional[str] = None,
    year: Optional[int] = None,
    exam_type: Optional[str] = None,
    status_filter: Optional[str] = Query(None, alias="status"),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List examinations with pagination and filters."""
    query = select(Examination)

    if current_user.school_id:
        query = query.where(Examination.school_id == current_user.school_id)

    if term:
        query = query.where(Examination.term == term)

    if year:
        query = query.where(Examination.year == year)

    if exam_type:
        query = query.where(Examination.exam_type == exam_type)

    if status_filter:
        query = query.where(Examination.status == status_filter)

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    # Paginate
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    exams = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return ExaminationListResponse(
        items=[ExaminationResponse.model_validate(e) for e in exams],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.get("/{exam_id}", response_model=ExaminationResponse)
async def get_examination(
    exam_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single examination by ID."""
    query = select(Examination).where(Examination.id == exam_id)
    if current_user.school_id:
        query = query.where(Examination.school_id == current_user.school_id)

    result = await db.execute(query)
    exam = result.scalar_one_or_none()

    if not exam:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Examination not found",
        )

    return ExaminationResponse.model_validate(exam)


@router.post("", response_model=ExaminationResponse, status_code=status.HTTP_201_CREATED)
async def create_examination(
    data: ExaminationCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new examination."""
    exam = Examination(
        school_id=data.school_id or current_user.school_id,
        name=data.name,
        exam_type=data.exam_type,
        term=data.term,
        year=data.year,
        start_date=data.start_date,
        end_date=data.end_date,
        status=data.status,
    )
    db.add(exam)
    await db.flush()
    await db.refresh(exam)

    return ExaminationResponse.model_validate(exam)


@router.put("/{exam_id}", response_model=ExaminationResponse)
async def update_examination(
    exam_id: str,
    data: ExaminationUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing examination."""
    query = select(Examination).where(Examination.id == exam_id)
    if current_user.school_id:
        query = query.where(Examination.school_id == current_user.school_id)

    result = await db.execute(query)
    exam = result.scalar_one_or_none()

    if not exam:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Examination not found",
        )

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(exam, field, value)

    await db.flush()
    await db.refresh(exam)

    return ExaminationResponse.model_validate(exam)


@router.delete("/{exam_id}")
async def delete_examination(
    exam_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete an examination (soft delete by setting status to cancelled)."""
    query = select(Examination).where(Examination.id == exam_id)
    if current_user.school_id:
        query = query.where(Examination.school_id == current_user.school_id)

    result = await db.execute(query)
    exam = result.scalar_one_or_none()

    if not exam:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Examination not found",
        )

    exam.status = "cancelled"
    await db.flush()

    return {"message": "Examination deleted successfully"}


# ==================== Exam Results ====================


@router.post("/{exam_id}/results", response_model=list[ExamResultResponse], status_code=status.HTTP_201_CREATED)
async def submit_exam_results(
    exam_id: str,
    data: ExamResultBulkCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Bulk submit exam results for an examination."""
    # Verify exam exists
    query = select(Examination).where(Examination.id == exam_id)
    if current_user.school_id:
        query = query.where(Examination.school_id == current_user.school_id)

    result = await db.execute(query)
    exam = result.scalar_one_or_none()

    if not exam:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Examination not found",
        )

    created_results = []
    for entry in data.results:
        exam_result = ExamResult(
            exam_id=exam_id,
            student_id=entry.student_id,
            subject_id=entry.subject_id,
            marks=entry.marks,
            grade=entry.grade,
            remarks=entry.remarks,
            graded_by=current_user.id,
        )
        db.add(exam_result)
        await db.flush()
        await db.refresh(exam_result)
        created_results.append(ExamResultResponse.model_validate(exam_result))

    return created_results


@router.get("/{exam_id}/results", response_model=ExamResultListResponse)
async def list_exam_results(
    exam_id: str,
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
    subject_id: Optional[str] = None,
    student_id: Optional[str] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List results for a specific examination."""
    query = select(ExamResult).where(ExamResult.exam_id == exam_id)

    if subject_id:
        query = query.where(ExamResult.subject_id == subject_id)

    if student_id:
        query = query.where(ExamResult.student_id == student_id)

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    # Paginate
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    results = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return ExamResultListResponse(
        items=[ExamResultResponse.model_validate(r) for r in results],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.put("/results/{result_id}", response_model=ExamResultResponse)
async def update_exam_result(
    result_id: str,
    data: ExamResultUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update a single exam result."""
    query = select(ExamResult).where(ExamResult.id == result_id)

    result = await db.execute(query)
    exam_result = result.scalar_one_or_none()

    if not exam_result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Exam result not found",
        )

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(exam_result, field, value)

    exam_result.graded_by = current_user.id
    await db.flush()
    await db.refresh(exam_result)

    return ExamResultResponse.model_validate(exam_result)


# ==================== Rankings ====================


@router.get("/{exam_id}/rankings", response_model=RankingResponse)
async def get_exam_rankings(
    exam_id: str,
    class_id: Optional[str] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Compute and return rankings for an examination by total marks."""
    # Get all results for this exam grouped by student
    query = (
        select(
            ExamResult.student_id,
            func.sum(ExamResult.marks).label("total_marks"),
            func.avg(ExamResult.marks).label("average"),
        )
        .where(ExamResult.exam_id == exam_id)
        .group_by(ExamResult.student_id)
        .order_by(func.sum(ExamResult.marks).desc())
    )

    result = await db.execute(query)
    rows = result.all()

    if not rows:
        return RankingResponse(exam_id=exam_id, class_id=class_id, rankings=[])

    # Batch fetch all students in a single query
    student_ids = [row.student_id for row in rows]
    student_query = select(Student).where(Student.id.in_(student_ids))
    if class_id:
        student_query = student_query.where(Student.class_id == class_id)
    student_result = await db.execute(student_query)
    students = student_result.scalars().all()
    student_map = {s.id: s for s in students}

    # Build rankings with student names
    rankings = []
    for row in rows:
        student = student_map.get(row.student_id)

        # If filtering by class_id, skip students not in that class
        if class_id and student is None:
            continue

        student_name = f"{student.first_name} {student.last_name}" if student else "Unknown"
        total = float(row.total_marks) if row.total_marks else 0.0
        avg = float(row.average) if row.average else 0.0

        rankings.append(
            RankingEntry(
                student_id=row.student_id,
                student_name=student_name,
                total_marks=total,
                average=avg,
                rank=0,
            )
        )

    # Assign ranks after filtering
    for idx, entry in enumerate(rankings, start=1):
        entry.rank = idx

    return RankingResponse(
        exam_id=exam_id,
        class_id=class_id,
        rankings=rankings,
    )


# ==================== Report Cards ====================


report_card_router = APIRouter(prefix="/report-cards", tags=["Report Cards"])


@report_card_router.get("", response_model=ReportCardListResponse)
async def list_report_cards(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    student_id: Optional[str] = None,
    term: Optional[str] = None,
    year: Optional[int] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List report cards with pagination and filters."""
    query = select(ReportCard)

    if current_user.school_id:
        query = query.where(ReportCard.school_id == current_user.school_id)

    if student_id:
        query = query.where(ReportCard.student_id == student_id)

    if term:
        query = query.where(ReportCard.term == term)

    if year:
        query = query.where(ReportCard.year == year)

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    # Paginate
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    cards = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return ReportCardListResponse(
        items=[ReportCardResponse.model_validate(c) for c in cards],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@report_card_router.get("/{report_card_id}", response_model=ReportCardResponse)
async def get_report_card(
    report_card_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single report card by ID."""
    query = select(ReportCard).where(ReportCard.id == report_card_id)
    if current_user.school_id:
        query = query.where(ReportCard.school_id == current_user.school_id)

    result = await db.execute(query)
    card = result.scalar_one_or_none()

    if not card:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Report card not found",
        )

    return ReportCardResponse.model_validate(card)


@report_card_router.post("/generate", response_model=ReportCardResponse, status_code=status.HTTP_201_CREATED)
async def generate_report_card(
    data: ReportCardGenerate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Generate a report card for a student by computing totals from exam results."""
    school_id = current_user.school_id

    # Get all exam results for the student in the given term/year
    exam_query = select(Examination.id).where(
        Examination.term == data.term,
        Examination.year == data.year,
    )
    if school_id:
        exam_query = exam_query.where(Examination.school_id == school_id)

    exam_result = await db.execute(exam_query)
    exam_ids = [row[0] for row in exam_result.all()]

    if not exam_ids:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No examinations found for the given term and year",
        )

    # Get results for this student across all exams in the term
    results_query = select(ExamResult).where(
        ExamResult.student_id == data.student_id,
        ExamResult.exam_id.in_(exam_ids),
    )
    results_result = await db.execute(results_query)
    results = results_result.scalars().all()

    if not results:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No exam results found for this student in the given term/year",
        )

    # Compute totals
    marks_list = [float(r.marks) for r in results if r.marks is not None]
    total_marks = sum(marks_list) if marks_list else 0.0
    average = total_marks / len(marks_list) if marks_list else 0.0

    # Create or update report card
    report_card = ReportCard(
        school_id=school_id or "",
        student_id=data.student_id,
        term=data.term,
        year=data.year,
        class_id=data.class_id,
        total_marks=total_marks,
        average=round(average, 2),
        rank=None,
        teacher_remarks=data.teacher_remarks,
        head_remarks=data.head_remarks,
        generated_at=datetime.now(timezone.utc),
    )
    db.add(report_card)
    await db.flush()
    await db.refresh(report_card)

    return ReportCardResponse.model_validate(report_card)
