"""Inventory CRUD routes."""

from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, func, or_
from sqlalchemy.ext.asyncio import AsyncSession

from app.auth.dependencies import get_current_active_user
from app.database import get_db
from app.models.inventory import InventoryItem, Supplier, Procurement
from app.models.user import User
from app.schemas.inventory import (
    InventoryItemCreate,
    InventoryItemUpdate,
    InventoryItemResponse,
    InventoryItemListResponse,
    SupplierCreate,
    SupplierUpdate,
    SupplierResponse,
    SupplierListResponse,
    ProcurementCreate,
    ProcurementUpdate,
    ProcurementResponse,
    ProcurementListResponse,
)

router = APIRouter(prefix="/inventory", tags=["Inventory"])


# ─── Inventory Items ─────────────────────────────────────────────────────────────


@router.get("/items", response_model=InventoryItemListResponse)
async def list_inventory_items(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    category: Optional[str] = None,
    low_stock: Optional[bool] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List inventory items with pagination and optional filters."""
    query = select(InventoryItem)

    if current_user.school_id:
        query = query.where(InventoryItem.school_id == current_user.school_id)

    if search:
        query = query.where(InventoryItem.name.ilike(f"%{search}%"))

    if category:
        query = query.where(InventoryItem.category == category)

    if low_stock:
        query = query.where(
            InventoryItem.reorder_level.isnot(None),
            InventoryItem.quantity <= InventoryItem.reorder_level,
        )

    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    items = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return InventoryItemListResponse(
        items=[InventoryItemResponse.model_validate(i) for i in items],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.get("/items/{item_id}", response_model=InventoryItemResponse)
async def get_inventory_item(
    item_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single inventory item by ID."""
    query = select(InventoryItem).where(InventoryItem.id == item_id)
    if current_user.school_id:
        query = query.where(InventoryItem.school_id == current_user.school_id)

    result = await db.execute(query)
    item = result.scalar_one_or_none()

    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Inventory item not found",
        )

    return InventoryItemResponse.model_validate(item)


@router.post("/items", response_model=InventoryItemResponse, status_code=status.HTTP_201_CREATED)
async def create_inventory_item(
    data: InventoryItemCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new inventory item."""
    item = InventoryItem(
        school_id=data.school_id or current_user.school_id,
        name=data.name,
        category=data.category,
        quantity=data.quantity,
        unit=data.unit,
        unit_cost=data.unit_cost,
        reorder_level=data.reorder_level,
        location=data.location,
        supplier_id=data.supplier_id,
        last_restocked=data.last_restocked,
    )
    db.add(item)
    await db.flush()
    await db.refresh(item)

    return InventoryItemResponse.model_validate(item)


@router.put("/items/{item_id}", response_model=InventoryItemResponse)
async def update_inventory_item(
    item_id: str,
    data: InventoryItemUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing inventory item."""
    query = select(InventoryItem).where(InventoryItem.id == item_id)
    if current_user.school_id:
        query = query.where(InventoryItem.school_id == current_user.school_id)

    result = await db.execute(query)
    item = result.scalar_one_or_none()

    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Inventory item not found",
        )

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(item, field, value)

    await db.flush()
    await db.refresh(item)

    return InventoryItemResponse.model_validate(item)


@router.delete("/items/{item_id}")
async def delete_inventory_item(
    item_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete an inventory item."""
    query = select(InventoryItem).where(InventoryItem.id == item_id)
    if current_user.school_id:
        query = query.where(InventoryItem.school_id == current_user.school_id)

    result = await db.execute(query)
    item = result.scalar_one_or_none()

    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Inventory item not found",
        )

    await db.delete(item)
    await db.flush()

    return {"message": "Inventory item deleted successfully"}


# ─── Suppliers ───────────────────────────────────────────────────────────────────


@router.get("/suppliers", response_model=SupplierListResponse)
async def list_suppliers(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    search: Optional[str] = None,
    category: Optional[str] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List suppliers with pagination and optional filters."""
    query = select(Supplier)

    if current_user.school_id:
        query = query.where(Supplier.school_id == current_user.school_id)

    if search:
        query = query.where(Supplier.name.ilike(f"%{search}%"))

    if category:
        query = query.where(Supplier.category == category)

    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    suppliers = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return SupplierListResponse(
        items=[SupplierResponse.model_validate(s) for s in suppliers],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.get("/suppliers/{supplier_id}", response_model=SupplierResponse)
async def get_supplier(
    supplier_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Get a single supplier by ID."""
    query = select(Supplier).where(Supplier.id == supplier_id)
    if current_user.school_id:
        query = query.where(Supplier.school_id == current_user.school_id)

    result = await db.execute(query)
    supplier = result.scalar_one_or_none()

    if not supplier:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Supplier not found",
        )

    return SupplierResponse.model_validate(supplier)


@router.post("/suppliers", response_model=SupplierResponse, status_code=status.HTTP_201_CREATED)
async def create_supplier(
    data: SupplierCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new supplier."""
    supplier = Supplier(
        school_id=data.school_id or current_user.school_id,
        name=data.name,
        contact_person=data.contact_person,
        phone=data.phone,
        email=data.email,
        address=data.address,
        category=data.category,
    )
    db.add(supplier)
    await db.flush()
    await db.refresh(supplier)

    return SupplierResponse.model_validate(supplier)


@router.put("/suppliers/{supplier_id}", response_model=SupplierResponse)
async def update_supplier(
    supplier_id: str,
    data: SupplierUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Update an existing supplier."""
    query = select(Supplier).where(Supplier.id == supplier_id)
    if current_user.school_id:
        query = query.where(Supplier.school_id == current_user.school_id)

    result = await db.execute(query)
    supplier = result.scalar_one_or_none()

    if not supplier:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Supplier not found",
        )

    update_data = data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(supplier, field, value)

    await db.flush()
    await db.refresh(supplier)

    return SupplierResponse.model_validate(supplier)


@router.delete("/suppliers/{supplier_id}")
async def delete_supplier(
    supplier_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a supplier."""
    query = select(Supplier).where(Supplier.id == supplier_id)
    if current_user.school_id:
        query = query.where(Supplier.school_id == current_user.school_id)

    result = await db.execute(query)
    supplier = result.scalar_one_or_none()

    if not supplier:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Supplier not found",
        )

    await db.delete(supplier)
    await db.flush()

    return {"message": "Supplier deleted successfully"}


# ─── Procurements ────────────────────────────────────────────────────────────────


@router.get("/procurements", response_model=ProcurementListResponse)
async def list_procurements(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status_filter: Optional[str] = Query(None, alias="status"),
    item_id: Optional[str] = None,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """List procurements with pagination and optional filters."""
    query = select(Procurement)

    if current_user.school_id:
        query = query.where(Procurement.school_id == current_user.school_id)

    if status_filter:
        query = query.where(Procurement.status == status_filter)

    if item_id:
        query = query.where(Procurement.item_id == item_id)

    count_query = select(func.count()).select_from(query.subquery())
    total_result = await db.execute(count_query)
    total = total_result.scalar() or 0

    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)

    result = await db.execute(query)
    procurements = result.scalars().all()

    pages = (total + page_size - 1) // page_size

    return ProcurementListResponse(
        items=[ProcurementResponse.model_validate(p) for p in procurements],
        total=total,
        page=page,
        page_size=page_size,
        pages=pages,
    )


@router.post("/procurements", response_model=ProcurementResponse, status_code=status.HTTP_201_CREATED)
async def create_procurement(
    data: ProcurementCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a new procurement request. Requested_by is auto-set to current user."""
    procurement = Procurement(
        school_id=data.school_id or current_user.school_id,
        item_id=data.item_id,
        quantity=data.quantity,
        unit_cost=data.unit_cost,
        total_cost=data.total_cost,
        requested_by=current_user.id,
        status=data.status,
        delivery_date=data.delivery_date,
    )
    db.add(procurement)
    await db.flush()
    await db.refresh(procurement)

    return ProcurementResponse.model_validate(procurement)


@router.put("/procurements/{procurement_id}/approve", response_model=ProcurementResponse)
async def approve_procurement(
    procurement_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Approve a procurement request."""
    query = select(Procurement).where(Procurement.id == procurement_id)
    if current_user.school_id:
        query = query.where(Procurement.school_id == current_user.school_id)

    result = await db.execute(query)
    procurement = result.scalar_one_or_none()

    if not procurement:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Procurement not found",
        )

    procurement.status = "approved"
    procurement.approved_by = current_user.id

    await db.flush()
    await db.refresh(procurement)

    return ProcurementResponse.model_validate(procurement)


@router.put("/procurements/{procurement_id}/reject", response_model=ProcurementResponse)
async def reject_procurement(
    procurement_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Reject a procurement request."""
    query = select(Procurement).where(Procurement.id == procurement_id)
    if current_user.school_id:
        query = query.where(Procurement.school_id == current_user.school_id)

    result = await db.execute(query)
    procurement = result.scalar_one_or_none()

    if not procurement:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Procurement not found",
        )

    procurement.status = "rejected"

    await db.flush()
    await db.refresh(procurement)

    return ProcurementResponse.model_validate(procurement)


@router.put("/procurements/{procurement_id}/deliver", response_model=ProcurementResponse)
async def deliver_procurement(
    procurement_id: str,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db),
):
    """Mark a procurement as delivered and update inventory quantity."""
    query = select(Procurement).where(Procurement.id == procurement_id)
    if current_user.school_id:
        query = query.where(Procurement.school_id == current_user.school_id)

    result = await db.execute(query)
    procurement = result.scalar_one_or_none()

    if not procurement:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Procurement not found",
        )

    procurement.status = "delivered"
    procurement.delivery_date = date.today()

    # Update inventory item quantity
    item_query = select(InventoryItem).where(InventoryItem.id == procurement.item_id)
    item_result = await db.execute(item_query)
    item = item_result.scalar_one_or_none()

    if item:
        item.quantity = item.quantity + procurement.quantity
        item.last_restocked = date.today()

    await db.flush()
    await db.refresh(procurement)

    return ProcurementResponse.model_validate(procurement)
