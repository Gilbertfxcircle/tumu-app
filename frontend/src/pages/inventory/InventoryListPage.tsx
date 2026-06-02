import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Chip,
  IconButton,
  InputAdornment,
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import WarningIcon from '@mui/icons-material/Warning';
import PageHeader from '../../components/common/PageHeader';
import DataTable, { type Column } from '../../components/common/DataTable';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import inventoryService from '../../services/inventoryService';
import type { InventoryItem } from '../../types';

const InventoryListPage: React.FC = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<InventoryItem | null>(null);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const response = await inventoryService.getItems({
        page,
        page_size: limit,
        search: search || undefined,
        category: category || undefined,
        low_stock: lowStockOnly || undefined,
      });
      setItems(response.items);
      setTotal(response.total);
    } catch {
      // Handle error silently
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, category, lowStockOnly]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await inventoryService.deleteItem(deleteTarget.id);
      setDeleteTarget(null);
      fetchItems();
    } catch {
      // Handle error
    }
  };

  const isLowStock = (item: InventoryItem) => {
    return item.reorderLevel !== null && item.quantity <= (item.reorderLevel || 0);
  };

  const columns: Column<InventoryItem>[] = [
    {
      accessor: 'name',
      header: 'Item',
      render: (row) => (
        <Box display="flex" alignItems="center" gap={1}>
          {row.name}
          {isLowStock(row) && <WarningIcon fontSize="small" color="warning" />}
        </Box>
      ),
    },
    { accessor: 'category', header: 'Category' },
    {
      accessor: 'quantity',
      header: 'Quantity',
      render: (row) => (
        <Chip
          label={`${row.quantity} ${row.unit || ''}`}
          size="small"
          color={isLowStock(row) ? 'warning' : 'default'}
          variant="outlined"
        />
      ),
    },
    { accessor: 'reorderLevel', header: 'Reorder Level' },
    { accessor: 'location', header: 'Location' },
    {
      accessor: 'unitCost',
      header: 'Unit Cost',
      render: (row) => row.unitCost ? `KES ${row.unitCost.toLocaleString()}` : '-',
    },
    {
      accessor: 'id',
      header: 'Actions',
      render: (row) => (
        <Box>
          <IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate(`/inventory/items/${row.id}/edit`); }}>
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" color="error" onClick={(e) => { e.stopPropagation(); setDeleteTarget(row); }}>
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Box>
      ),
    },
  ];

  return (
    <Box>
      <PageHeader
        title="Inventory"
        subtitle={`${total} items in stock`}
        breadcrumbs={[{ label: 'Dashboard', path: '/' }, { label: 'Inventory' }, { label: 'Items' }]}
        actions={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/inventory/items/new')}
          >
            Add Item
          </Button>
        }
      />

      <Box display="flex" gap={2} sx={{ mb: 3 }} flexWrap="wrap" alignItems="center">
        <TextField
          placeholder="Search items..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          sx={{ minWidth: 250 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
        <FormControl sx={{ minWidth: 150 }} size="small">
          <InputLabel>Category</InputLabel>
          <Select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} label="Category">
            <MenuItem value="">All</MenuItem>
            <MenuItem value="stationery">Stationery</MenuItem>
            <MenuItem value="cleaning">Cleaning</MenuItem>
            <MenuItem value="furniture">Furniture</MenuItem>
            <MenuItem value="electronics">Electronics</MenuItem>
            <MenuItem value="food">Food</MenuItem>
          </Select>
        </FormControl>
        <FormControlLabel
          control={
            <Checkbox
              checked={lowStockOnly}
              onChange={(e) => { setLowStockOnly(e.target.checked); setPage(1); }}
              color="warning"
            />
          }
          label="Low Stock Only"
        />
      </Box>

      <DataTable<InventoryItem>
        columns={columns}
        data={items}
        loading={loading}
        pagination={{ page, limit, total }}
        onPageChange={setPage}
        onRowsPerPageChange={(newLimit) => { setLimit(newLimit); setPage(1); }}
        onRowClick={(row) => navigate(`/inventory/items/${row.id}/edit`)}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Item"
        message={`Are you sure you want to delete "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
        confirmColor="error"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Box>
  );
};

export default InventoryListPage;
