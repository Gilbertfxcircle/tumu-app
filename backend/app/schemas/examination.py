"""Examination-related Pydantic schemas."""

from datetime import date, datetime
from typing import Optional, List
from pydantic import BaseModel, ConfigDict


class ExaminationCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    name: str
    school_id: str
    exam_type: Optional[str] = None
    term: Optional[str] = None
    year: Optional[int] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    status: str = "scheduled"


class ExaminationUpdate(BaseModel):
    model_config = ConfigDict(strict=False)

    name: Optional[str] = None
    exam_type: Optional[str] = None
    term: Optional[str] = None
    year: Optional[int] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    status: Optional[str] = None


class ExaminationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    school_id: str
    name: str
    exam_type: Optional[str] = None
    term: Optional[str] = None
    year: Optional[int] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    status: str


class ExaminationListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[ExaminationResponse]
    total: int
    page: int
    page_size: int
    pages: int


class ExamResultCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    student_id: str
    subject_id: str
    marks: Optional[float] = None
    grade: Optional[str] = None
    remarks: Optional[str] = None


class ExamResultBulkCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    results: List[ExamResultCreate]


class ExamResultUpdate(BaseModel):
    model_config = ConfigDict(strict=False)

    marks: Optional[float] = None
    grade: Optional[str] = None
    remarks: Optional[str] = None


class ExamResultResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    exam_id: str
    student_id: str
    subject_id: str
    marks: Optional[float] = None
    grade: Optional[str] = None
    remarks: Optional[str] = None
    graded_by: Optional[str] = None


class ExamResultListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[ExamResultResponse]
    total: int
    page: int
    page_size: int
    pages: int


class ReportCardResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    school_id: str
    student_id: str
    term: Optional[str] = None
    year: Optional[int] = None
    class_id: Optional[str] = None
    total_marks: Optional[float] = None
    average: Optional[float] = None
    rank: Optional[int] = None
    teacher_remarks: Optional[str] = None
    head_remarks: Optional[str] = None
    generated_at: Optional[datetime] = None


class ReportCardListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[ReportCardResponse]
    total: int
    page: int
    page_size: int
    pages: int


class ReportCardGenerate(BaseModel):
    model_config = ConfigDict(strict=False)

    student_id: str
    term: str
    year: int
    class_id: Optional[str] = None
    teacher_remarks: Optional[str] = None
    head_remarks: Optional[str] = None


class RankingEntry(BaseModel):
    model_config = ConfigDict(strict=False)

    student_id: str
    student_name: str
    total_marks: float
    average: float
    rank: int


class RankingResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    exam_id: str
    class_id: Optional[str] = None
    rankings: List[RankingEntry]
