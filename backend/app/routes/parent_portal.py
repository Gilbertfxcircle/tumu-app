"""Parent Portal routes - read-only access to children's data."""

from typing import Optional, List

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.database import get_db
from app.models.student import Student
from app.models.parent import Parent
from app.models.attendance import Attendance
from app.models.examination import ExamResult, Examination
from app.models.finance import Invoice, Payment
from app.models.communication import Announcement
from app.models.user import User
from app.schemas.parent_portal import (
    ChildSummaryResponse,
    ChildPerformanceResponse,
    ChildAttendanceResponse,
    ChildFeesResponse,
    AnnouncementResponse,
)

router = APIRouter(prefix="/parent", tags=["Parent Portal"])


@router.get("/children", response_model=List[ChildSummaryResponse])
async def list_children(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List children linked to the current user as a parent."""
    # Find parent record linked to current user
    parent_query = select(Parent).where(Parent.user_id == current_user.id)
    parent_result = await db.execute(parent_query)
    parent = parent_result.scalar_one_or_none()

    if not parent:
        return []

    # Find students linked to this parent
    student_query = select(Student).where(Student.parent_id == parent.id)
    result = await db.execute(student_query)
    students = result.scalars().all()

    return [
        ChildSummaryResponse(
            student_id=s.id,
            first_name=s.first_name,
            last_name=s.last_name,
            admission_number=s.admission_number,
            class_name=s.class_name if hasattr(s, 'class_name') else None,
            status=s.status,
        )
        for s in students
    ]


@router.get("/children/{student_id}/performance", response_model=List[ChildPerformanceResponse])
async def get_child_performance(
    student_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get exam results for a specific child."""
    # Verify parent has access to this student
    parent_query = select(Parent).where(Parent.user_id == current_user.id)
    parent_result = await db.execute(parent_query)
    parent = parent_result.scalar_one_or_none()

    if not parent:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized as parent",
        )

    student_query = select(Student).where(
        Student.id == student_id,
        Student.parent_id == parent.id,
    )
    student_result = await db.execute(student_query)
    student = student_result.scalar_one_or_none()

    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found or not linked to parent",
        )

    # Get exam results
    results_query = select(ExamResult).where(ExamResult.student_id == student_id)
    results = await db.execute(results_query)
    exam_results = results.scalars().all()

    return [
        ChildPerformanceResponse(
            exam_id=r.exam_id,
            exam_name=None,
            subject_id=r.subject_id,
            subject_name=None,
            marks=float(r.marks) if r.marks else None,
            grade=r.grade,
            remarks=r.remarks,
        )
        for r in exam_results
    ]


@router.get("/children/{student_id}/attendance", response_model=List[ChildAttendanceResponse])
async def get_child_attendance(
    student_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get attendance records for a specific child."""
    # Verify parent has access
    parent_query = select(Parent).where(Parent.user_id == current_user.id)
    parent_result = await db.execute(parent_query)
    parent = parent_result.scalar_one_or_none()

    if not parent:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized as parent",
        )

    student_query = select(Student).where(
        Student.id == student_id,
        Student.parent_id == parent.id,
    )
    student_result = await db.execute(student_query)
    student = student_result.scalar_one_or_none()

    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found or not linked to parent",
        )

    # Get attendance records
    att_query = select(Attendance).where(Attendance.student_id == student_id)
    att_result = await db.execute(att_query)
    records = att_result.scalars().all()

    return [
        ChildAttendanceResponse(
            date=r.date,
            status=r.status,
            remarks=r.remarks,
        )
        for r in records
    ]


@router.get("/children/{student_id}/fees", response_model=ChildFeesResponse)
async def get_child_fees(
    student_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get fee balance and payment history for a specific child."""
    # Verify parent has access
    parent_query = select(Parent).where(Parent.user_id == current_user.id)
    parent_result = await db.execute(parent_query)
    parent = parent_result.scalar_one_or_none()

    if not parent:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized as parent",
        )

    student_query = select(Student).where(
        Student.id == student_id,
        Student.parent_id == parent.id,
    )
    student_result = await db.execute(student_query)
    student = student_result.scalar_one_or_none()

    if not student:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Student not found or not linked to parent",
        )

    # Get total fees from invoices
    fees_query = select(func.coalesce(func.sum(Invoice.total_amount), 0)).where(
        Invoice.student_id == student_id
    )
    fees_result = await db.execute(fees_query)
    total_fees = float(fees_result.scalar() or 0)

    # Get total paid from payments
    paid_query = select(func.coalesce(func.sum(Payment.amount), 0)).where(
        Payment.student_id == student_id
    )
    paid_result = await db.execute(paid_query)
    total_paid = float(paid_result.scalar() or 0)

    # Get payment history
    payments_query = select(Payment).where(Payment.student_id == student_id)
    payments_result = await db.execute(payments_query)
    payments = payments_result.scalars().all()

    payment_list = [
        {
            "id": p.id,
            "amount": float(p.amount),
            "payment_method": p.payment_method,
            "payment_date": str(p.payment_date) if p.payment_date else None,
            "status": p.status,
        }
        for p in payments
    ]

    return ChildFeesResponse(
        total_fees=total_fees,
        total_paid=total_paid,
        balance=total_fees - total_paid,
        payments=payment_list,
    )


@router.get("/announcements", response_model=List[AnnouncementResponse])
async def list_announcements(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List active school announcements for parents."""
    query = select(Announcement).where(Announcement.is_active == True)

    if current_user.school_id:
        query = query.where(Announcement.school_id == current_user.school_id)

    # Filter for announcements targeting parents or all
    query = query.where(
        Announcement.target_audience.in_(["all", "parents", None])
    )

    result = await db.execute(query)
    items = result.scalars().all()

    return [AnnouncementResponse.model_validate(i) for i in items]
