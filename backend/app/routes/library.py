"""Library CRUD routes."""

from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, func, or_
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.database import get_db
from app.models.library import Book, Borrowing
from app.models.user import User
from app.schemas.library import (
    BookCreate,
    BookListResponse,
    BookResponse,
    BookUpdate,
    BorrowingCreate,
    BorrowingListResponse,
    BorrowingResponse,
    BorrowingUpdate,
    LibraryStatsResponse,
)

router = APIRouter(prefix="/library", tags=["Library"])


# ---- Book CRUD ----

@router.get("/books", response_model=BookListResponse)
async def list_books(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    category: Optional[str] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List books with pagination and optional search/filter."""
    query = select(Book)

    if current_user.school_id:
        query = query.where(Book.school_id == current_user.school_id)

    if search:
        query = query.where(
            or_(
                Book.title.ilike(f"%{search}%"),
                Book.author.ilike(f"%{search}%"),
                Book.isbn.ilike(f"%{search}%"),
            )
        )

    if category:
        query = query.where(Book.category == category)

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    # Paginate
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    books = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return BookListResponse(
        items=[BookResponse.model_validate(b) for b in books],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.get("/books/{book_id}", response_model=BookResponse)
async def get_book(
    book_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single book by ID."""
    query = select(Book).where(Book.id == book_id)
    if current_user.school_id:
        query = query.where(Book.school_id == current_user.school_id)

    result = await db.execute(query)
    book = result.scalar_one_or_none()

    if not book:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Book not found",
        )

    return BookResponse.model_validate(book)


@router.post("/books", response_model=BookResponse, status_code=status.HTTP_201_CREATED)
async def create_book(
    data: BookCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new book."""
    book = Book(
        school_id=data.school_id or current_user.school_id,
        title=data.title,
        author=data.author,
        isbn=data.isbn,
        category=data.category,
        publisher=data.publisher,
        year_published=data.year_published,
        total_copies=data.total_copies,
        available_copies=data.total_copies,
    )
    db.add(book)
    await db.flush()
    await db.refresh(book)

    return BookResponse.model_validate(book)


@router.put("/books/{book_id}", response_model=BookResponse)
async def update_book(
    book_id: str,
    data: BookUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing book."""
    query = select(Book).where(Book.id == book_id)
    if current_user.school_id:
        query = query.where(Book.school_id == current_user.school_id)

    result = await db.execute(query)
    book = result.scalar_one_or_none()

    if not book:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Book not found",
        )

    update_data = data.model_dump(exclude_unset=True)

    # If total_copies is updated, adjust available_copies accordingly
    if "total_copies" in update_data:
        diff = update_data["total_copies"] - book.total_copies
        book.available_copies = max(0, book.available_copies + diff)

    for field, value in update_data.items():
        setattr(book, field, value)

    await db.flush()
    await db.refresh(book)

    return BookResponse.model_validate(book)


@router.delete("/books/{book_id}")
async def delete_book(
    book_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a book."""
    query = select(Book).where(Book.id == book_id)
    if current_user.school_id:
        query = query.where(Book.school_id == current_user.school_id)

    result = await db.execute(query)
    book = result.scalar_one_or_none()

    if not book:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Book not found",
        )

    await db.delete(book)
    await db.flush()

    return {"message": "Book deleted successfully"}


# ---- Borrowing CRUD ----

@router.get("/borrowings", response_model=BorrowingListResponse)
async def list_borrowings(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status_filter: Optional[str] = Query(None, alias="status"),
    borrower_type: Optional[str] = None,
    book_id: Optional[str] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List borrowings with pagination and optional filters."""
    query = select(Borrowing)

    if current_user.school_id:
        query = query.where(Borrowing.school_id == current_user.school_id)

    if status_filter:
        if status_filter == "overdue":
            query = query.where(
                Borrowing.status == "borrowed",
                Borrowing.due_date < date.today(),
            )
        else:
            query = query.where(Borrowing.status == status_filter)

    if borrower_type:
        query = query.where(Borrowing.borrower_type == borrower_type)

    if book_id:
        query = query.where(Borrowing.book_id == book_id)

    # Count total
    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    # Paginate
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    borrowings = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return BorrowingListResponse(
        items=[BorrowingResponse.model_validate(b) for b in borrowings],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.get("/borrowings/{borrowing_id}", response_model=BorrowingResponse)
async def get_borrowing(
    borrowing_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single borrowing by ID."""
    query = select(Borrowing).where(Borrowing.id == borrowing_id)
    if current_user.school_id:
        query = query.where(Borrowing.school_id == current_user.school_id)

    result = await db.execute(query)
    borrowing = result.scalar_one_or_none()

    if not borrowing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Borrowing record not found",
        )

    return BorrowingResponse.model_validate(borrowing)


@router.post("/borrowings", response_model=BorrowingResponse, status_code=status.HTTP_201_CREATED)
async def issue_book(
    data: BorrowingCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Issue a book - create a borrowing record and decrement available_copies."""
    # Validate book exists and is available
    book_query = select(Book).where(Book.id == data.book_id)
    if current_user.school_id:
        book_query = book_query.where(Book.school_id == current_user.school_id)

    book_result = await db.execute(book_query)
    book = book_result.scalar_one_or_none()

    if not book:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Book not found",
        )

    if book.available_copies <= 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No available copies of this book",
        )

    # Decrement available copies
    book.available_copies -= 1

    # Create borrowing record
    borrowing = Borrowing(
        school_id=data.school_id or current_user.school_id,
        book_id=data.book_id,
        borrower_id=data.borrower_id,
        borrower_type=data.borrower_type,
        borrow_date=data.borrow_date,
        due_date=data.due_date,
        status="borrowed",
    )
    db.add(borrowing)
    await db.flush()
    await db.refresh(borrowing)

    return BorrowingResponse.model_validate(borrowing)


@router.put("/borrowings/{borrowing_id}/return", response_model=BorrowingResponse)
async def return_book(
    borrowing_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Return a book - mark as returned, increment available_copies, calculate fine if overdue."""
    query = select(Borrowing).where(Borrowing.id == borrowing_id)
    if current_user.school_id:
        query = query.where(Borrowing.school_id == current_user.school_id)

    result = await db.execute(query)
    borrowing = result.scalar_one_or_none()

    if not borrowing:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Borrowing record not found",
        )

    if borrowing.status == "returned":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Book has already been returned",
        )

    # Mark as returned
    today = date.today()
    borrowing.return_date = today
    borrowing.status = "returned"

    # Calculate fine if overdue (rate: 50 per day)
    if today > borrowing.due_date:
        overdue_days = (today - borrowing.due_date).days
        borrowing.fine_amount = float(overdue_days * 50)

    # Increment available copies on the book
    book_query = select(Book).where(Book.id == borrowing.book_id)
    book_result = await db.execute(book_query)
    book = book_result.scalar_one_or_none()

    if book:
        book.available_copies += 1

    await db.flush()
    await db.refresh(borrowing)

    return BorrowingResponse.model_validate(borrowing)


# ---- Stats ----

@router.get("/stats", response_model=LibraryStatsResponse)
async def get_library_stats(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get library statistics."""
    school_filter = []
    if current_user.school_id:
        school_filter.append(Book.school_id == current_user.school_id)

    # Total books count
    total_books_query = select(func.count()).select_from(Book)
    if school_filter:
        total_books_query = total_books_query.where(*school_filter)
    total_books_result = await db.execute(total_books_query)
    total_books = total_books_result.scalar() or 0

    # Total copies
    total_copies_query = select(func.coalesce(func.sum(Book.total_copies), 0))
    if school_filter:
        total_copies_query = total_copies_query.where(*school_filter)
    total_copies_result = await db.execute(total_copies_query)
    total_copies = total_copies_result.scalar() or 0

    # Available copies
    available_copies_query = select(func.coalesce(func.sum(Book.available_copies), 0))
    if school_filter:
        available_copies_query = available_copies_query.where(*school_filter)
    available_copies_result = await db.execute(available_copies_query)
    available_copies = available_copies_result.scalar() or 0

    # Borrowed count (active borrowings)
    borrowing_filter = []
    if current_user.school_id:
        borrowing_filter.append(Borrowing.school_id == current_user.school_id)

    borrowed_query = select(func.count()).select_from(Borrowing).where(
        Borrowing.status == "borrowed"
    )
    if borrowing_filter:
        borrowed_query = borrowed_query.where(*borrowing_filter)
    borrowed_result = await db.execute(borrowed_query)
    borrowed_count = borrowed_result.scalar() or 0

    # Overdue count
    overdue_query = select(func.count()).select_from(Borrowing).where(
        Borrowing.status == "borrowed",
        Borrowing.due_date < date.today(),
    )
    if borrowing_filter:
        overdue_query = overdue_query.where(*borrowing_filter)
    overdue_result = await db.execute(overdue_query)
    overdue_count = overdue_result.scalar() or 0

    return LibraryStatsResponse(
        total_books=total_books,
        total_copies=int(total_copies),
        available_copies=int(available_copies),
        borrowed_count=borrowed_count,
        overdue_count=overdue_count,
    )
