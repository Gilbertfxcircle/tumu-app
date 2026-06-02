"""Examination models: Examination, ExamResult, ReportCard."""

from datetime import date, datetime, timezone
from typing import Optional
from sqlalchemy import String, Integer, Date, DateTime, Numeric, Text, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column
import uuid

from app.database import Base


def generate_uuid() -> str:
    return str(uuid.uuid4())


class Examination(Base):
    __tablename__ = "examinations"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    school_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("schools.id"), nullable=False
    )
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    exam_type: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    term: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    year: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    start_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    end_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    status: Mapped[str] = mapped_column(String(50), default="scheduled")


class ExamResult(Base):
    __tablename__ = "exam_results"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    exam_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("examinations.id"), nullable=False
    )
    student_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("students.id"), nullable=False
    )
    subject_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("subjects.id"), nullable=False
    )
    marks: Mapped[Optional[float]] = mapped_column(Numeric(6, 2), nullable=True)
    grade: Mapped[Optional[str]] = mapped_column(String(5), nullable=True)
    remarks: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    graded_by: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("users.id"), nullable=True
    )


class ReportCard(Base):
    __tablename__ = "report_cards"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    school_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("schools.id"), nullable=False
    )
    student_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("students.id"), nullable=False
    )
    term: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    year: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    class_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("classes.id"), nullable=True
    )
    total_marks: Mapped[Optional[float]] = mapped_column(Numeric(8, 2), nullable=True)
    average: Mapped[Optional[float]] = mapped_column(Numeric(6, 2), nullable=True)
    rank: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    teacher_remarks: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    head_remarks: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    generated_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
