"""Library-related Pydantic schemas."""

from datetime import date
from typing import Optional, List
from pydantic import BaseModel, ConfigDict


class BookCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    school_id: Optional[str] = None
    title: str
    author: Optional[str] = None
    isbn: Optional[str] = None
    category: Optional[str] = None
    publisher: Optional[str] = None
    year_published: Optional[int] = None
    total_copies: int = 1


class BookUpdate(BaseModel):
    model_config = ConfigDict(strict=False)

    title: Optional[str] = None
    author: Optional[str] = None
    isbn: Optional[str] = None
    category: Optional[str] = None
    publisher: Optional[str] = None
    year_published: Optional[int] = None
    total_copies: Optional[int] = None


class BookResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    school_id: str
    title: str
    author: Optional[str] = None
    isbn: Optional[str] = None
    category: Optional[str] = None
    publisher: Optional[str] = None
    year_published: Optional[int] = None
    total_copies: int
    available_copies: int


class BookListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[BookResponse]
    total: int
    page: int
    page_size: int
    pages: int


class BorrowingCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    school_id: Optional[str] = None
    book_id: str
    borrower_id: str
    borrower_type: str  # student or staff
    borrow_date: date
    due_date: date


class BorrowingUpdate(BaseModel):
    model_config = ConfigDict(strict=False)

    due_date: Optional[date] = None
    status: Optional[str] = None


class BorrowingResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    school_id: str
    book_id: str
    borrower_id: str
    borrower_type: str
    borrow_date: date
    due_date: date
    return_date: Optional[date] = None
    status: str
    fine_amount: Optional[float] = None


class BorrowingListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[BorrowingResponse]
    total: int
    page: int
    page_size: int
    pages: int


class LibraryStatsResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    total_books: int
    total_copies: int
    available_copies: int
    borrowed_count: int
    overdue_count: int
