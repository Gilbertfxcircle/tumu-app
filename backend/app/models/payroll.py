"""Payroll models - Salary Structures, Payroll Runs, and Payslips."""

from datetime import datetime, timezone
from typing import Optional
from sqlalchemy import String, Integer, DateTime, Numeric, JSON, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column
import uuid

from app.database import Base


def generate_uuid() -> str:
    return str(uuid.uuid4())


class SalaryStructure(Base):
    __tablename__ = "salary_structures"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    school_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("schools.id"), nullable=False
    )
    staff_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("staff.id"), nullable=False
    )
    basic_salary: Mapped[float] = mapped_column(Numeric(12, 2), nullable=False)
    allowances: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    deductions: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    net_salary: Mapped[float] = mapped_column(Numeric(12, 2), nullable=False)


class PayrollRun(Base):
    __tablename__ = "payroll_runs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    school_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("schools.id"), nullable=False
    )
    month: Mapped[int] = mapped_column(Integer, nullable=False)
    year: Mapped[int] = mapped_column(Integer, nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="draft")
    total_amount: Mapped[Optional[float]] = mapped_column(Numeric(14, 2), nullable=True)
    processed_by: Mapped[Optional[str]] = mapped_column(
        String(36), ForeignKey("users.id"), nullable=True
    )
    processed_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True), nullable=True
    )


class Payslip(Base):
    __tablename__ = "payslips"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    payroll_run_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("payroll_runs.id"), nullable=False
    )
    staff_id: Mapped[str] = mapped_column(
        String(36), ForeignKey("staff.id"), nullable=False
    )
    basic_salary: Mapped[float] = mapped_column(Numeric(12, 2), nullable=False)
    allowances: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    deductions: Mapped[Optional[dict]] = mapped_column(JSON, nullable=True)
    net_salary: Mapped[float] = mapped_column(Numeric(12, 2), nullable=False)
    status: Mapped[str] = mapped_column(String(50), default="generated")
