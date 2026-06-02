"""Attendance routes."""

from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.database import get_db
from app.models.attendance import Attendance
from app.models.user import User
from app.schemas.attendance import AttendanceBulkCreate, AttendanceCreate, AttendanceResponse

router = APIRouter(prefix="/attendance", tags=["Attendance"])


@router.post("", response_model=AttendanceResponse, status_code=status.HTTP_201_CREATED)
async def record_attendance(
    data: AttendanceCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Record attendance for a single student."""
    attendance = Attendance(
        school_id=data.school_id or current_user.school_id,
        student_id=data.student_id,
        class_id=data.class_id,
        date=data.date,
        status=data.status,
        remarks=data.remarks,
        recorded_by=current_user.id,
    )
    db.add(attendance)
    await db.flush()
    await db.refresh(attendance)

    return AttendanceResponse.model_validate(attendance)


@router.post("/bulk", status_code=status.HTTP_201_CREATED)
async def bulk_record_attendance(
    data: AttendanceBulkCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Record attendance for multiple students at once."""
    created = []
    for record in data.records:
        attendance = Attendance(
            school_id=record.school_id or current_user.school_id,
            student_id=record.student_id,
            class_id=record.class_id,
            date=record.date,
            status=record.status,
            remarks=record.remarks,
            recorded_by=current_user.id,
        )
        db.add(attendance)
        created.append(attendance)

    await db.flush()

    return {"message": f"Recorded attendance for {len(created)} students", "count": len(created)}


@router.get("/class/{class_id}")
async def get_attendance_by_class(
    class_id: str,
    attendance_date: Optional[date] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get attendance records for a class, optionally filtered by date."""
    query = select(Attendance).where(Attendance.class_id == class_id)

    if current_user.school_id:
        query = query.where(Attendance.school_id == current_user.school_id)

    if attendance_date:
        query = query.where(Attendance.date == attendance_date)

    result = await db.execute(query)
    records = result.scalars().all()

    return [AttendanceResponse.model_validate(r) for r in records]


@router.get("/student/{student_id}")
async def get_attendance_by_student(
    student_id: str,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get attendance records for a student."""
    query = select(Attendance).where(Attendance.student_id == student_id)

    if current_user.school_id:
        query = query.where(Attendance.school_id == current_user.school_id)

    if start_date:
        query = query.where(Attendance.date >= start_date)
    if end_date:
        query = query.where(Attendance.date <= end_date)

    result = await db.execute(query)
    records = result.scalars().all()

    return [AttendanceResponse.model_validate(r) for r in records]
