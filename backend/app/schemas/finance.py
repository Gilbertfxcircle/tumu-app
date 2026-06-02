"""Finance-related Pydantic schemas."""

from datetime import date, datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict


# --- Fee Structure ---

class FeeStructureCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    school_id: str
    class_id: Optional[str] = None
    term: Optional[str] = None
    year: Optional[int] = None
    amount: float
    description: Optional[str] = None
    fee_type: Optional[str] = None


class FeeStructureUpdate(BaseModel):
    model_config = ConfigDict(strict=False)

    class_id: Optional[str] = None
    term: Optional[str] = None
    year: Optional[int] = None
    amount: Optional[float] = None
    description: Optional[str] = None
    fee_type: Optional[str] = None


class FeeStructureResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    school_id: str
    class_id: Optional[str] = None
    term: Optional[str] = None
    year: Optional[int] = None
    amount: float
    description: Optional[str] = None
    fee_type: Optional[str] = None


class FeeStructureListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[FeeStructureResponse]
    total: int
    page: int
    page_size: int
    pages: int


# --- Payment ---

class PaymentCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    school_id: str
    student_id: str
    fee_structure_id: Optional[str] = None
    amount: float
    payment_method: Optional[str] = None
    transaction_ref: Optional[str] = None
    payment_date: Optional[date] = None
    received_by: Optional[str] = None
    status: str = "completed"


class PaymentUpdate(BaseModel):
    model_config = ConfigDict(strict=False)

    amount: Optional[float] = None
    payment_method: Optional[str] = None
    transaction_ref: Optional[str] = None
    payment_date: Optional[date] = None
    status: Optional[str] = None


class PaymentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    school_id: str
    student_id: str
    fee_structure_id: Optional[str] = None
    amount: float
    payment_method: Optional[str] = None
    transaction_ref: Optional[str] = None
    payment_date: Optional[date] = None
    received_by: Optional[str] = None
    status: str


class PaymentListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[PaymentResponse]
    total: int
    page: int
    page_size: int
    pages: int


# --- Expense ---

class ExpenseCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    school_id: str
    category: Optional[str] = None
    description: Optional[str] = None
    amount: float
    date: Optional[date] = None
    approved_by: Optional[str] = None
    receipt_url: Optional[str] = None
    status: str = "pending"


class ExpenseUpdate(BaseModel):
    model_config = ConfigDict(strict=False)

    category: Optional[str] = None
    description: Optional[str] = None
    amount: Optional[float] = None
    date: Optional[date] = None
    approved_by: Optional[str] = None
    receipt_url: Optional[str] = None
    status: Optional[str] = None


class ExpenseResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    school_id: str
    category: Optional[str] = None
    description: Optional[str] = None
    amount: float
    date: Optional[date] = None
    approved_by: Optional[str] = None
    receipt_url: Optional[str] = None
    status: str


class ExpenseListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[ExpenseResponse]
    total: int
    page: int
    page_size: int
    pages: int


# --- Invoice ---

class InvoiceCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    school_id: str
    student_id: str
    term: Optional[str] = None
    year: Optional[int] = None
    total_amount: float
    paid_amount: float = 0
    balance: float = 0
    due_date: Optional[date] = None
    status: str = "unpaid"


class InvoiceUpdate(BaseModel):
    model_config = ConfigDict(strict=False)

    term: Optional[str] = None
    year: Optional[int] = None
    total_amount: Optional[float] = None
    paid_amount: Optional[float] = None
    balance: Optional[float] = None
    due_date: Optional[date] = None
    status: Optional[str] = None


class InvoiceResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    school_id: str
    student_id: str
    term: Optional[str] = None
    year: Optional[int] = None
    total_amount: float
    paid_amount: float
    balance: float
    due_date: Optional[date] = None
    status: str


class InvoiceListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[InvoiceResponse]
    total: int
    page: int
    page_size: int
    pages: int


# --- Revenue Report ---

class RevenueReportResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    total_income: float
    total_expenses: float
    net_revenue: float
    payment_count: int
    expense_count: int


# --- Student Balance ---

class StudentBalanceResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    student_id: str
    total_fees: float
    total_paid: float
    balance: float
