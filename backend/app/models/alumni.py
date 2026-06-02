"""Alumni model."""

from typing import Optional
from sqlalchemy import String, Integer, Text, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column
import uuid

from app.database import Base


def generate_uuid() -> str:
    return str(uuid.uuid4())


class Alumni(Base):
    __tablename__ = "alumni"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    school_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("schools.id"), nullable=False
    )
    student_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("students.id"), nullable=True
    )
    graduation_year: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    current_occupation: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    employer: Mapped[Optional[str]] = mapped_column(String(200), nullable=True)
    email: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    phone: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    address: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    achievements: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
