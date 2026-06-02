"""Finance CRUD routes: Fee Structures, Payments, Expenses, Invoices."""

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, func, or_
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.database import get_db
from app.models.finance import FeeStructure, Payment, Expense, Invoice
from app.models.user import User
from app.schemas.finance import (
    FeeStructureCreate,
    FeeStructureListResponse,
    FeeStructureResponse,
    FeeStructureUpdate,
    PaymentCreate,
    PaymentListResponse,
    PaymentResponse,
    PaymentUpdate,
    ExpenseCreate,
    ExpenseListResponse,
    ExpenseResponse,
    ExpenseUpdate,
    InvoiceCreate,
    InvoiceListResponse,
    InvoiceResponse,
    InvoiceUpdate,
    RevenueReportResponse,
    StudentBalanceResponse,
)

router = APIRouter(prefix="/finance", tags=["Finance"])


# ==================== Fee Structures ====================


@router.get("/fee-structures", response_model=FeeStructureListResponse)
async def list_fee_structures(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    term: Optional[str] = None,
    year: Optional[int] = None,
    class_id: Optional[str] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List fee structures with pagination and optional filters."""
    query = select(FeeStructure)

    if current_user.school_id:
        query = query.where(FeeStructure.school_id == current_user.school_id)

    if search:
        query = query.where(
            or_(
                FeeStructure.description.ilike(f"%{search}%"),
                FeeStructure.fee_type.ilike(f"%{search}%"),
            )
        )

    if term:
        query = query.where(FeeStructure.term == term)

    if year:
        query = query.where(FeeStructure.year == year)

    if class_id:
        query = query.where(FeeStructure.class_id == class_id)

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    # Paginate
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    items = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return FeeStructureListResponse(
        items=[FeeStructureResponse.model_validate(i) for i in items],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.get("/fee-structures/{fee_structure_id}", response_model=FeeStructureResponse)
async def get_fee_structure(
    fee_structure_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single fee structure by ID."""
    query = select(FeeStructure).where(FeeStructure.id == fee_structure_id)
    if current_user.school_id:
        query = query.where(FeeStructure.school_id == current_user.school_id)

    result = await db.execute(query)
    item = result.scalar_one_or_none()

    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Fee structure not found",
        )

    return FeeStructureResponse.model_validate(item)


@router.post("/fee-structures", response_model=FeeStructureResponse, status_code=status.HTTP_201_CREATED)
async def create_fee_structure(
    data: FeeStructureCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new fee structure."""
    fee_structure = FeeStructure(
        school_id=data.school_id or current_user.school_id,
        class_id=data.class_id,
        term=data.term,
        year=data.year,
        amount=data.amount,
        description=data.description,
        fee_type=data.fee_type,
    )
    db.add(fee_structure)
    await db.flush()
    await db.refresh(fee_structure)

    return FeeStructureResponse.model_validate(fee_structure)


@router.put("/fee-structures/{fee_structure_id}", response_model=FeeStructureResponse)
async def update_fee_structure(
    fee_structure_id: str,
    data: FeeStructureUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing fee structure."""
    query = select(FeeStructure).where(FeeStructure.id == fee_structure_id)
    if current_user.school_id:
        query = query.where(FeeStructure.school_id == current_user.school_id)

    result = await db.execute(query)
    item = result.scalar_one_or_none()

    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Fee structure not found",
        )

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(item, field, value)

    await db.flush()
    await db.refresh(item)

    return FeeStructureResponse.model_validate(item)


@router.delete("/fee-structures/{fee_structure_id}")
async def delete_fee_structure(
    fee_structure_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a fee structure."""
    query = select(FeeStructure).where(FeeStructure.id == fee_structure_id)
    if current_user.school_id:
        query = query.where(FeeStructure.school_id == current_user.school_id)

    result = await db.execute(query)
    item = result.scalar_one_or_none()

    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Fee structure not found",
        )

    await db.delete(item)
    await db.flush()

    return {"message": "Fee structure deleted successfully"}


# ==================== Payments ====================


@router.get("/payments", response_model=PaymentListResponse)
async def list_payments(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    student_id: Optional[str] = None,
    status_filter: Optional[str] = Query(None, alias="status"),
    payment_method: Optional[str] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List payments with pagination and optional filters."""
    query = select(Payment)

    if current_user.school_id:
        query = query.where(Payment.school_id == current_user.school_id)

    if student_id:
        query = query.where(Payment.student_id == student_id)

    if status_filter:
        query = query.where(Payment.status == status_filter)

    if payment_method:
        query = query.where(Payment.payment_method == payment_method)

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    # Paginate
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    items = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return PaymentListResponse(
        items=[PaymentResponse.model_validate(i) for i in items],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.get("/payments/{payment_id}", response_model=PaymentResponse)
async def get_payment(
    payment_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single payment by ID."""
    query = select(Payment).where(Payment.id == payment_id)
    if current_user.school_id:
        query = query.where(Payment.school_id == current_user.school_id)

    result = await db.execute(query)
    item = result.scalar_one_or_none()

    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment not found",
        )

    return PaymentResponse.model_validate(item)


@router.post("/payments", response_model=PaymentResponse, status_code=status.HTTP_201_CREATED)
async def create_payment(
    data: PaymentCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Record a new payment."""
    payment = Payment(
        school_id=data.school_id or current_user.school_id,
        student_id=data.student_id,
        fee_structure_id=data.fee_structure_id,
        amount=data.amount,
        payment_method=data.payment_method,
        transaction_ref=data.transaction_ref,
        payment_date=data.payment_date,
        received_by=data.received_by or current_user.id,
        status=data.status,
    )
    db.add(payment)
    await db.flush()
    await db.refresh(payment)

    return PaymentResponse.model_validate(payment)


@router.put("/payments/{payment_id}", response_model=PaymentResponse)
async def update_payment(
    payment_id: str,
    data: PaymentUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing payment."""
    query = select(Payment).where(Payment.id == payment_id)
    if current_user.school_id:
        query = query.where(Payment.school_id == current_user.school_id)

    result = await db.execute(query)
    item = result.scalar_one_or_none()

    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment not found",
        )

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(item, field, value)

    await db.flush()
    await db.refresh(item)

    return PaymentResponse.model_validate(item)


# ==================== Expenses ====================


@router.get("/expenses", response_model=ExpenseListResponse)
async def list_expenses(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    category: Optional[str] = None,
    status_filter: Optional[str] = Query(None, alias="status"),
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List expenses with pagination and optional filters."""
    query = select(Expense)

    if current_user.school_id:
        query = query.where(Expense.school_id == current_user.school_id)

    if category:
        query = query.where(Expense.category == category)

    if status_filter:
        query = query.where(Expense.status == status_filter)

    if date_from:
        query = query.where(Expense.date >= date_from)

    if date_to:
        query = query.where(Expense.date <= date_to)

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    # Paginate
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    items = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return ExpenseListResponse(
        items=[ExpenseResponse.model_validate(i) for i in items],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.get("/expenses/{expense_id}", response_model=ExpenseResponse)
async def get_expense(
    expense_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single expense by ID."""
    query = select(Expense).where(Expense.id == expense_id)
    if current_user.school_id:
        query = query.where(Expense.school_id == current_user.school_id)

    result = await db.execute(query)
    item = result.scalar_one_or_none()

    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Expense not found",
        )

    return ExpenseResponse.model_validate(item)


@router.post("/expenses", response_model=ExpenseResponse, status_code=status.HTTP_201_CREATED)
async def create_expense(
    data: ExpenseCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Record a new expense."""
    expense = Expense(
        school_id=data.school_id or current_user.school_id,
        category=data.category,
        description=data.description,
        amount=data.amount,
        date=data.date,
        approved_by=data.approved_by,
        receipt_url=data.receipt_url,
        status=data.status,
    )
    db.add(expense)
    await db.flush()
    await db.refresh(expense)

    return ExpenseResponse.model_validate(expense)


@router.put("/expenses/{expense_id}", response_model=ExpenseResponse)
async def update_expense(
    expense_id: str,
    data: ExpenseUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing expense."""
    query = select(Expense).where(Expense.id == expense_id)
    if current_user.school_id:
        query = query.where(Expense.school_id == current_user.school_id)

    result = await db.execute(query)
    item = result.scalar_one_or_none()

    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Expense not found",
        )

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(item, field, value)

    await db.flush()
    await db.refresh(item)

    return ExpenseResponse.model_validate(item)


@router.delete("/expenses/{expense_id}")
async def delete_expense(
    expense_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete an expense."""
    query = select(Expense).where(Expense.id == expense_id)
    if current_user.school_id:
        query = query.where(Expense.school_id == current_user.school_id)

    result = await db.execute(query)
    item = result.scalar_one_or_none()

    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Expense not found",
        )

    await db.delete(item)
    await db.flush()

    return {"message": "Expense deleted successfully"}


# ==================== Invoices ====================


@router.get("/invoices", response_model=InvoiceListResponse)
async def list_invoices(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    student_id: Optional[str] = None,
    status_filter: Optional[str] = Query(None, alias="status"),
    term: Optional[str] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List invoices with pagination and optional filters."""
    query = select(Invoice)

    if current_user.school_id:
        query = query.where(Invoice.school_id == current_user.school_id)

    if student_id:
        query = query.where(Invoice.student_id == student_id)

    if status_filter:
        query = query.where(Invoice.status == status_filter)

    if term:
        query = query.where(Invoice.term == term)

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    # Paginate
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    items = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return InvoiceListResponse(
        items=[InvoiceResponse.model_validate(i) for i in items],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.get("/invoices/{invoice_id}", response_model=InvoiceResponse)
async def get_invoice(
    invoice_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single invoice by ID."""
    query = select(Invoice).where(Invoice.id == invoice_id)
    if current_user.school_id:
        query = query.where(Invoice.school_id == current_user.school_id)

    result = await db.execute(query)
    item = result.scalar_one_or_none()

    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Invoice not found",
        )

    return InvoiceResponse.model_validate(item)


@router.post("/invoices", response_model=InvoiceResponse, status_code=status.HTTP_201_CREATED)
async def create_invoice(
    data: InvoiceCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new invoice."""
    invoice = Invoice(
        school_id=data.school_id or current_user.school_id,
        student_id=data.student_id,
        term=data.term,
        year=data.year,
        total_amount=data.total_amount,
        paid_amount=data.paid_amount,
        balance=data.balance or (data.total_amount - data.paid_amount),
        due_date=data.due_date,
        status=data.status,
    )
    db.add(invoice)
    await db.flush()
    await db.refresh(invoice)

    return InvoiceResponse.model_validate(invoice)


@router.put("/invoices/{invoice_id}", response_model=InvoiceResponse)
async def update_invoice(
    invoice_id: str,
    data: InvoiceUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing invoice."""
    query = select(Invoice).where(Invoice.id == invoice_id)
    if current_user.school_id:
        query = query.where(Invoice.school_id == current_user.school_id)

    result = await db.execute(query)
    item = result.scalar_one_or_none()

    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Invoice not found",
        )

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(item, field, value)

    await db.flush()
    await db.refresh(item)

    return InvoiceResponse.model_validate(item)


# ==================== Reports ====================


@router.get("/revenue-report", response_model=RevenueReportResponse)
async def get_revenue_report(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get revenue report summarizing income vs expenses."""
    # Total income from payments
    income_query = select(func.coalesce(func.sum(Payment.amount), 0))
    if current_user.school_id:
        income_query = income_query.where(Payment.school_id == current_user.school_id)
    income_result = await db.execute(income_query)
    total_income = float(income_result.scalar() or 0)

    # Payment count
    payment_count_query = select(func.count(Payment.id))
    if current_user.school_id:
        payment_count_query = payment_count_query.where(Payment.school_id == current_user.school_id)
    payment_count_result = await db.execute(payment_count_query)
    payment_count = payment_count_result.scalar() or 0

    # Total expenses
    expense_query = select(func.coalesce(func.sum(Expense.amount), 0))
    if current_user.school_id:
        expense_query = expense_query.where(Expense.school_id == current_user.school_id)
    expense_result = await db.execute(expense_query)
    total_expenses = float(expense_result.scalar() or 0)

    # Expense count
    expense_count_query = select(func.count(Expense.id))
    if current_user.school_id:
        expense_count_query = expense_count_query.where(Expense.school_id == current_user.school_id)
    expense_count_result = await db.execute(expense_count_query)
    expense_count = expense_count_result.scalar() or 0

    return RevenueReportResponse(
        total_income=total_income,
        total_expenses=total_expenses,
        net_revenue=total_income - total_expenses,
        payment_count=payment_count,
        expense_count=expense_count,
    )


@router.get("/student/{student_id}/balance", response_model=StudentBalanceResponse)
async def get_student_balance(
    student_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get fee balance for a specific student."""
    # Total fees from invoices
    fees_query = select(func.coalesce(func.sum(Invoice.total_amount), 0)).where(
        Invoice.student_id == student_id
    )
    if current_user.school_id:
        fees_query = fees_query.where(Invoice.school_id == current_user.school_id)
    fees_result = await db.execute(fees_query)
    total_fees = float(fees_result.scalar() or 0)

    # Total paid from payments
    paid_query = select(func.coalesce(func.sum(Payment.amount), 0)).where(
        Payment.student_id == student_id
    )
    if current_user.school_id:
        paid_query = paid_query.where(Payment.school_id == current_user.school_id)
    paid_result = await db.execute(paid_query)
    total_paid = float(paid_result.scalar() or 0)

    return StudentBalanceResponse(
        student_id=student_id,
        total_fees=total_fees,
        total_paid=total_paid,
        balance=total_fees - total_paid,
    )
