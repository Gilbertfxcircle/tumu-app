"""Student model."""

from datetime import datetime, date, timezone
from typing import Optional
from sqlalchemy import String, Date, DateTime, Text, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column
import uuid

from app.database import Base


def generate_uuid() -> str:
    return str(uuid.uuid4())


class Student(Base):
    __tablename__ = "students"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    school_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("schools.id"), nullable=False
    )
    admission_number: Mapped[str] = mapped_column(String(50), nullable=False)
    first_name: Mapped[str] = mapped_column(String(100), nullable=False)
    last_name: Mapped[str] = mapped_column(String(100), nullable=False)
    dob: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    gender: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    nationality: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    religion: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    class_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("classes.id"), nullable=True
    )
    stream_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("streams.id"), nullable=True
    )
    parent_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("parents.id"), nullable=True
    )
    photo_url: Mapped[Optional[str]] = mapped_column(String(500), nullable=True)
    enrollment_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    status: Mapped[str] = mapped_column(String(50), default="active")
    medical_info: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    special_needs: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    previous_school: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc)
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
    )
