"""Dashboard statistics routes."""

from fastapi import APIRouter, Depends
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.database import get_db
from app.models.student import Student
from app.models.staff import Staff
from app.models.user import User
from app.models.finance import Payment, Expense
from app.models.library import Book, Borrowing
from app.models.clinic import ClinicVisit
from app.models.discipline import DisciplineCase
from app.models.transport import Vehicle
from app.models.visitor import Visitor
from app.models.audit import SecurityEvent

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats")
async def get_dashboard_stats(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get comprehensive dashboard statistics."""
    school_id = current_user.school_id

    # Academic stats
    student_query = select(func.count()).select_from(Student)
    if school_id:
        student_query = student_query.where(Student.school_id == school_id)
    student_count = (await db.execute(student_query)).scalar() or 0

    active_students_query = select(func.count()).select_from(Student).where(
        Student.status == "active"
    )
    if school_id:
        active_students_query = active_students_query.where(
            Student.school_id == school_id
        )
    active_students = (await db.execute(active_students_query)).scalar() or 0

    # Staff stats
    staff_query = select(func.count()).select_from(Staff)
    if school_id:
        staff_query = staff_query.where(Staff.school_id == school_id)
    staff_count = (await db.execute(staff_query)).scalar() or 0

    # Finance overview
    payments_query = select(func.coalesce(func.sum(Payment.amount), 0)).select_from(
        Payment
    )
    if school_id:
        payments_query = payments_query.where(Payment.school_id == school_id)
    total_payments = float((await db.execute(payments_query)).scalar() or 0)

    expenses_query = select(func.coalesce(func.sum(Expense.amount), 0)).select_from(
        Expense
    )
    if school_id:
        expenses_query = expenses_query.where(Expense.school_id == school_id)
    total_expenses = float((await db.execute(expenses_query)).scalar() or 0)

    # Library stats
    books_query = select(func.count()).select_from(Book)
    if school_id:
        books_query = books_query.where(Book.school_id == school_id)
    total_books = (await db.execute(books_query)).scalar() or 0

    borrowed_query = select(func.count()).select_from(Borrowing).where(
        Borrowing.status == "borrowed"
    )
    if school_id:
        borrowed_query = borrowed_query.where(Borrowing.school_id == school_id)
    borrowed_count = (await db.execute(borrowed_query)).scalar() or 0

    # Clinic alerts
    clinic_query = select(func.count()).select_from(ClinicVisit)
    if school_id:
        clinic_query = clinic_query.where(ClinicVisit.school_id == school_id)
    clinic_visits = (await db.execute(clinic_query)).scalar() or 0

    # Discipline cases
    discipline_query = select(func.count()).select_from(DisciplineCase).where(
        DisciplineCase.status == "open"
    )
    if school_id:
        discipline_query = discipline_query.where(
            DisciplineCase.school_id == school_id
        )
    open_cases = (await db.execute(discipline_query)).scalar() or 0

    # Transport status
    vehicle_query = select(func.count()).select_from(Vehicle)
    if school_id:
        vehicle_query = vehicle_query.where(Vehicle.school_id == school_id)
    vehicle_count = (await db.execute(vehicle_query)).scalar() or 0

    # Visitor count
    visitor_query = select(func.count()).select_from(Visitor).where(
        Visitor.check_out.is_(None)
    )
    if school_id:
        visitor_query = visitor_query.where(Visitor.school_id == school_id)
    current_visitors = (await db.execute(visitor_query)).scalar() or 0

    # Security alerts
    security_query = select(func.count()).select_from(SecurityEvent).where(
        SecurityEvent.severity.in_(["high", "critical"])
    )
    if school_id:
        security_query = security_query.where(SecurityEvent.school_id == school_id)
    security_alerts = (await db.execute(security_query)).scalar() or 0

    return {
        "academic_stats": {
            "total_students": student_count,
            "active_students": active_students,
        },
        "staff_status": {
            "total_staff": staff_count,
        },
        "finance_overview": {
            "total_payments": total_payments,
            "total_expenses": total_expenses,
            "balance": total_payments - total_expenses,
        },
        "library_stats": {
            "total_books": total_books,
            "currently_borrowed": borrowed_count,
        },
        "clinic_alerts": {
            "total_visits": clinic_visits,
        },
        "discipline_cases": {
            "open_cases": open_cases,
        },
        "transport_status": {
            "total_vehicles": vehicle_count,
        },
        "visitor_count": {
            "currently_on_premises": current_visitors,
        },
        "security_alerts": {
            "high_severity_events": security_alerts,
        },
        "upcoming_events": [],
    }
