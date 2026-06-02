"""Clinic-related Pydantic schemas."""

from datetime import date, datetime
from typing import Optional, List, Any
from pydantic import BaseModel, ConfigDict


class ClinicVisitCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    school_id: Optional[str] = None
    patient_id: str
    patient_type: str  # student/staff
    complaint: Optional[str] = None
    diagnosis: Optional[str] = None
    treatment: Optional[str] = None
    prescribed_medication: Optional[str] = None
    follow_up_date: Optional[date] = None
    status: str = "completed"


class ClinicVisitUpdate(BaseModel):
    model_config = ConfigDict(strict=False)

    complaint: Optional[str] = None
    diagnosis: Optional[str] = None
    treatment: Optional[str] = None
    prescribed_medication: Optional[str] = None
    follow_up_date: Optional[date] = None
    status: Optional[str] = None


class ClinicVisitResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    school_id: str
    patient_id: str
    patient_type: str
    complaint: Optional[str] = None
    diagnosis: Optional[str] = None
    treatment: Optional[str] = None
    prescribed_medication: Optional[str] = None
    visit_date: datetime
    attended_by: Optional[str] = None
    follow_up_date: Optional[date] = None
    status: str


class ClinicVisitListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[ClinicVisitResponse]
    total: int
    page: int
    page_size: int
    pages: int


class MedicalRecordCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    school_id: Optional[str] = None
    student_id: str
    blood_type: Optional[str] = None
    allergies: Optional[str] = None
    chronic_conditions: Optional[str] = None
    vaccinations: Optional[Any] = None
    emergency_contact: Optional[str] = None
    insurance_provider: Optional[str] = None
    insurance_number: Optional[str] = None


class MedicalRecordUpdate(BaseModel):
    model_config = ConfigDict(strict=False)

    blood_type: Optional[str] = None
    allergies: Optional[str] = None
    chronic_conditions: Optional[str] = None
    vaccinations: Optional[Any] = None
    emergency_contact: Optional[str] = None
    insurance_provider: Optional[str] = None
    insurance_number: Optional[str] = None


class MedicalRecordResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    school_id: str
    student_id: str
    blood_type: Optional[str] = None
    allergies: Optional[str] = None
    chronic_conditions: Optional[str] = None
    vaccinations: Optional[Any] = None
    emergency_contact: Optional[str] = None
    insurance_provider: Optional[str] = None
    insurance_number: Optional[str] = None


class MedicalRecordListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[MedicalRecordResponse]
    total: int
    page: int
    page_size: int
    pages: int
