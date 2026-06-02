"""Inventory-related Pydantic schemas."""

from datetime import date
from typing import Optional, List
from pydantic import BaseModel, ConfigDict


class SupplierCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    school_id: Optional[str] = None
    name: str
    contact_person: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    category: Optional[str] = None


class SupplierUpdate(BaseModel):
    model_config = ConfigDict(strict=False)

    name: Optional[str] = None
    contact_person: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    category: Optional[str] = None


class SupplierResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    school_id: str
    name: str
    contact_person: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    address: Optional[str] = None
    category: Optional[str] = None


class SupplierListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[SupplierResponse]
    total: int
    page: int
    page_size: int
    pages: int


class InventoryItemCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    school_id: Optional[str] = None
    name: str
    category: Optional[str] = None
    quantity: int = 0
    unit: Optional[str] = None
    unit_cost: Optional[float] = None
    reorder_level: Optional[int] = None
    location: Optional[str] = None
    supplier_id: Optional[str] = None
    last_restocked: Optional[date] = None


class InventoryItemUpdate(BaseModel):
    model_config = ConfigDict(strict=False)

    name: Optional[str] = None
    category: Optional[str] = None
    quantity: Optional[int] = None
    unit: Optional[str] = None
    unit_cost: Optional[float] = None
    reorder_level: Optional[int] = None
    location: Optional[str] = None
    supplier_id: Optional[str] = None
    last_restocked: Optional[date] = None


class InventoryItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    school_id: str
    name: str
    category: Optional[str] = None
    quantity: int
    unit: Optional[str] = None
    unit_cost: Optional[float] = None
    reorder_level: Optional[int] = None
    location: Optional[str] = None
    supplier_id: Optional[str] = None
    last_restocked: Optional[date] = None


class InventoryItemListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[InventoryItemResponse]
    total: int
    page: int
    page_size: int
    pages: int


class LowStockAlertResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    name: str
    category: Optional[str] = None
    quantity: int
    reorder_level: Optional[int] = None


class ProcurementCreate(BaseModel):
    model_config = ConfigDict(strict=False)

    school_id: Optional[str] = None
    item_id: str
    quantity: int
    unit_cost: float
    total_cost: float
    status: str = "pending"
    delivery_date: Optional[date] = None


class ProcurementUpdate(BaseModel):
    model_config = ConfigDict(strict=False)

    quantity: Optional[int] = None
    unit_cost: Optional[float] = None
    total_cost: Optional[float] = None
    status: Optional[str] = None
    delivery_date: Optional[date] = None


class ProcurementResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    school_id: str
    item_id: str
    quantity: int
    unit_cost: float
    total_cost: float
    requested_by: Optional[str] = None
    approved_by: Optional[str] = None
    status: str
    delivery_date: Optional[date] = None


class ProcurementListResponse(BaseModel):
    model_config = ConfigDict(strict=False)

    items: List[ProcurementResponse]
    total: int
    page: int
    page_size: int
    pages: int
