"""Payroll-related Pydantic schemas."""

from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel, ConfigDict


# --- Salary Structure ---

class SalaryStructureCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    staff_id: str
    basic_salary: float
    allowances: Optional[Dict[str, Any]] = None
    deductions: Optional[Dict[str, Any]] = None
    net_salary: float


class SalaryStructureUpdate(BaseModel):
    model_config = ConfigDict(strict=False)

    basic_salary: Optional[float] = None
    allowances: Optional[Dict[str, Any]] = None
    deductions: Optional[Dict[str, Any]] = None
    net_salary: Optional[float] = None


class SalaryStructureResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    school_id: str
    staff_id: str
    basic_salary: float
    allowances: Optional[Dict[str, Any]] = None
    deductions: Optional[Dict[str, Any]] = None
    net_salary: float


class SalaryStructureListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[SalaryStructureResponse]
    total: int
    page: int
    page_size: int
    pages: int


# --- Payroll Run ---

class PayrollRunCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    month: int
    year: int


class PayrollRunResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    school_id: str
    month: int
    year: int
    status: str
    total_amount: Optional[float] = None
    processed_by: Optional[str] = None
    processed_at: Optional[datetime] = None


class PayrollRunListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[PayrollRunResponse]
    total: int
    page: int
    page_size: int
    pages: int


# --- Payslip ---

class PayslipResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    payroll_run_id: str
    staff_id: str
    basic_salary: float
    allowances: Optional[Dict[str, Any]] = None
    deductions: Optional[Dict[str, Any]] = None
    net_salary: float
    status: str


class PayslipListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[PayslipResponse]
    total: int
    page: int
    page_size: int
    pages: int
