"""Dormitory models: Dormitory, Room, BedAllocation."""

from datetime import date
from typing import Optional
from sqlalchemy import String, Integer, Date, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
import uuid

from app.database import Base


def generate_uuid() -> str:
    return str(uuid.uuid4())


class Dormitory(Base):
    __tablename__ = "dormitories"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    school_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("schools.id"), nullable=False
    )
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    gender: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    capacity: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    warden_id: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("staff.id"), nullable=True
    )
    floor_count: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)

    rooms = relationship("Room", backref="dormitory", lazy="selectin")


class Room(Base):
    __tablename__ = "rooms"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    dormitory_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("dormitories.id"), nullable=False
    )
    room_number: Mapped[str] = mapped_column(String(20), nullable=False)
    capacity: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)
    current_occupancy: Mapped[int] = mapped_column(Integer, default=0)
    floor: Mapped[Optional[int]] = mapped_column(Integer, nullable=True)


class BedAllocation(Base):
    __tablename__ = "bed_allocations"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    room_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("rooms.id"), nullable=False
    )
    student_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("students.id"), nullable=False
    )
    bed_number: Mapped[Optional[str]] = mapped_column(String(20), nullable=True)
    allocated_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    vacated_date: Mapped[Optional[date]] = mapped_column(Date, nullable=True)
    status: Mapped[str] = mapped_column(String(50), default="allocated")
