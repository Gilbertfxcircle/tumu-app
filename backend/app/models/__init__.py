"""Import all models to ensure they are registered with SQLAlchemy Base."""

from app.models.school import School
from app.models.role import Role, Permission, RolePermission
from app.models.user import User
from app.models.student import Student
from app.models.parent import Parent
from app.models.staff import Staff
from app.models.academic import Class, Stream, Subject, Curriculum, Timetable, TimetableSlot
from app.models.attendance import Attendance
from app.models.examination import Examination, ExamResult, ReportCard
from app.models.finance import FeeStructure, Payment, Expense, Invoice
from app.models.library import Book, Borrowing
from app.models.inventory import InventoryItem, Supplier, Procurement
from app.models.clinic import ClinicVisit, MedicalRecord
from app.models.dormitory import Dormitory, Room, BedAllocation
from app.models.transport import Vehicle, Route, RouteStop, StudentTransport
from app.models.discipline import DisciplineCase
from app.models.visitor import Visitor
from app.models.communication import Message, Announcement
from app.models.document import Document
from app.models.alumni import Alumni
from app.models.audit import AuditLog, SecurityEvent
from app.models.backup import Backup
from app.models.device import DeviceSession

__all__ = [
    "School",
    "Role",
    "Permission",
    "RolePermission",
    "User",
    "Student",
    "Parent",
    "Staff",
    "Class",
    "Stream",
    "Subject",
    "Curriculum",
    "Timetable",
    "TimetableSlot",
    "Attendance",
    "Examination",
    "ExamResult",
    "ReportCard",
    "FeeStructure",
    "Payment",
    "Expense",
    "Invoice",
    "Book",
    "Borrowing",
    "InventoryItem",
    "Supplier",
    "Procurement",
    "ClinicVisit",
    "MedicalRecord",
    "Dormitory",
    "Room",
    "BedAllocation",
    "Vehicle",
    "Route",
    "RouteStop",
    "StudentTransport",
    "DisciplineCase",
    "Visitor",
    "Message",
    "Announcement",
    "Document",
    "Alumni",
    "AuditLog",
    "SecurityEvent",
    "Backup",
    "DeviceSession",
]
