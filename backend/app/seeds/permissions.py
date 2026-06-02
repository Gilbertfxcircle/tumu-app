"""All permissions organized by module."""

ALL_PERMISSIONS = {
    "academic": {
        "academic.view": "View academic records, timetables, and curricula",
        "academic.manage": "Create and manage classes, subjects, timetables",
        "academic.grades": "Enter and edit examination grades",
        "academic.reports": "Generate academic reports and report cards",
        "academic.view_own": "View own academic records only",
    },
    "finance": {
        "finance.view": "View financial records and fee structures",
        "finance.manage": "Create fee structures, record payments",
        "finance.approve": "Approve expenses and financial transactions",
        "finance.reports": "Generate financial reports and statements",
        "finance.view_own": "View own fee balance and payment history",
    },
    "students": {
        "students.view": "View all student records",
        "students.manage": "Create, edit, and manage student records",
        "students.reports": "Generate student reports and statistics",
        "students.view_own": "View own child's records only",
    },
    "staff": {
        "staff.view": "View staff records",
        "staff.manage": "Create, edit, and manage staff records",
        "staff.reports": "Generate staff reports",
    },
    "attendance": {
        "attendance.view": "View attendance records",
        "attendance.manage": "Record and edit attendance",
    },
    "library": {
        "library.view": "View library catalog and borrowing records",
        "library.manage": "Manage books, issue/return books",
        "library.reports": "Generate library reports",
    },
    "clinic": {
        "clinic.view": "View clinic records and medical history",
        "clinic.manage": "Record clinic visits and medical information",
        "clinic.reports": "Generate health reports",
    },
    "dormitory": {
        "dormitory.view": "View dormitory information and allocations",
        "dormitory.manage": "Manage room allocations and dormitory operations",
        "dormitory.reports": "Generate dormitory reports",
    },
    "transport": {
        "transport.view": "View transport routes and schedules",
        "transport.manage": "Manage vehicles, routes, and student assignments",
        "transport.reports": "Generate transport reports",
        "transport.view_own": "View own transport assignment",
    },
    "discipline": {
        "discipline.view": "View discipline cases",
        "discipline.manage": "Manage and resolve discipline cases",
        "discipline.create": "Create new discipline cases",
    },
    "visitors": {
        "visitors.view": "View visitor logs",
        "visitors.manage": "Record visitor check-in/check-out",
    },
    "communications": {
        "communications.view": "View messages and announcements",
        "communications.manage": "Send messages",
        "communications.broadcast": "Create school-wide announcements",
    },
    "documents": {
        "documents.view": "View uploaded documents",
        "documents.manage": "Upload and manage documents",
    },
    "alumni": {
        "alumni.view": "View alumni records",
        "alumni.manage": "Manage alumni records",
    },
    "inventory": {
        "inventory.view": "View inventory and procurement records",
        "inventory.manage": "Manage inventory items and procurement",
        "inventory.reports": "Generate inventory reports",
    },
    "audit": {
        "audit.view": "View audit logs and security events",
        "audit.export": "Export audit logs",
    },
    "backup": {
        "backup.create": "Create database backups",
        "backup.restore": "Restore from backups",
    },
    "system": {
        "system.settings": "Manage system settings and configuration",
    },
}
