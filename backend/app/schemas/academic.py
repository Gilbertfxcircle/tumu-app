"""Academic & Timetable Pydantic schemas."""

from typing import Optional, List
from pydantic import BaseModel, ConfigDict


# --- Stream ---

class StreamCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    name: str


class StreamResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    class_id: str
    name: str


# --- Class ---

class ClassCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    school_id: Optional[str] = None
    name: str
    level: Optional[int] = None
    capacity: Optional[int] = None
    class_teacher_id: Optional[str] = None


class ClassUpdate(BaseModel):
    model_config = ConfigDict(strict=False)

    name: Optional[str] = None
    level: Optional[int] = None
    capacity: Optional[int] = None
    class_teacher_id: Optional[str] = None


class ClassResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    school_id: str
    name: str
    level: Optional[int] = None
    capacity: Optional[int] = None
    class_teacher_id: Optional[str] = None
    streams: List[StreamResponse] = []


class ClassListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[ClassResponse]
    total: int
    page: int
    page_size: int
    pages: int


# --- Subject ---

class SubjectCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    school_id: Optional[str] = None
    name: str
    code: Optional[str] = None
    department: Optional[str] = None
    is_elective: bool = False


class SubjectUpdate(BaseModel):
    model_config = ConfigDict(strict=False)

    name: Optional[str] = None
    code: Optional[str] = None
    department: Optional[str] = None
    is_elective: Optional[bool] = None


class SubjectResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    school_id: str
    name: str
    code: Optional[str] = None
    department: Optional[str] = None
    is_elective: bool


class SubjectListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[SubjectResponse]
    total: int
    page: int
    page_size: int
    pages: int


# --- Curriculum ---

class CurriculumCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    school_id: Optional[str] = None
    subject_id: str
    class_id: str
    term: Optional[str] = None
    year: Optional[int] = None
    syllabus_url: Optional[str] = None


class CurriculumResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    school_id: str
    subject_id: str
    class_id: str
    term: Optional[str] = None
    year: Optional[int] = None
    syllabus_url: Optional[str] = None


class CurriculumListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[CurriculumResponse]
    total: int
    page: int
    page_size: int
    pages: int


# --- TimetableSlot ---

class TimetableSlotCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    day_of_week: int
    start_time: Optional[str] = None
    end_time: Optional[str] = None
    subject_id: Optional[str] = None
    teacher_id: Optional[str] = None
    room: Optional[str] = None


class TimetableSlotResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    timetable_id: str
    day_of_week: int
    start_time: Optional[str] = None
    end_time: Optional[str] = None
    subject_id: Optional[str] = None
    teacher_id: Optional[str] = None
    room: Optional[str] = None


# --- Timetable ---

class TimetableCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    school_id: Optional[str] = None
    class_id: str
    term: Optional[str] = None
    year: Optional[int] = None
    is_active: bool = True


class TimetableUpdate(BaseModel):
    model_config = ConfigDict(strict=False)

    class_id: Optional[str] = None
    term: Optional[str] = None
    year: Optional[int] = None
    is_active: Optional[bool] = None


class TimetableResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    school_id: str
    class_id: str
    term: Optional[str] = None
    year: Optional[int] = None
    is_active: bool
    slots: List[TimetableSlotResponse] = []


class TimetableListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[TimetableResponse]
    total: int
    page: int
    page_size: int
    pages: int
