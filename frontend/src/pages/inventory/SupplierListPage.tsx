import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  TextField,
  IconButton,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import PageHeader from '../../components/common/PageHeader';
import DataTable, { type Column } from '../../components/common/DataTable';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import inventoryService from '../../services/inventoryService';
import type { Supplier } from '../../types';

const SupplierListPage: React.FC = () => {
  const navigate = useNavigate();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Supplier | null>(null);
  const [editDialog, setEditDialog] = useState(false);
  const [editTarget, setEditTarget] = useState<Supplier | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
    category: '',
  });

  const fetchSuppliers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await inventoryService.getSuppliers({
        page,
        page_size: limit,
        search: search || undefined,
      });
      setSuppliers(response.items);
      setTotal(response.total);
    } catch {
      // Handle error silently
    } finally {
      setLoading(false);
    }
  }, [page, limit, search]);

  useEffect(() => {
    fetchSuppliers();
  }, [fetchSuppliers]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await inventoryService.deleteSupplier(deleteTarget.id);
      setDeleteTarget(null);
      fetchSuppliers();
    } catch {
      // Handle error
    }
  };

  const openEditDialog = (supplier?: Supplier) => {
    if (supplier) {
      setEditTarget(supplier);
      setFormData({
        name: supplier.name || '',
        contactPerson: supplier.contactPerson || '',
        phone: supplier.phone || '',
        email: supplier.email || '',
        address: supplier.address || '',
        category: supplier.category || '',
      });
    } else {
      setEditTarget(null);
      setFormData({ name: '', contactPerson: '', phone: '', email: '', address: '', category: '' });
    }
    setEditDialog(true);
  };

  const handleSaveSupplier = async () => {
    try {
      const payload = {
        name: formData.name,
        contact_person: formData.contactPerson || undefined,
        phone: formData.phone || undefined,
        email: formData.email || undefined,
        address: formData.address || undefined,
        category: formData.category || undefined,
      };
      if (editTarget) {
        await inventoryService.updateSupplier(editTarget.id, payload as Partial<Supplier>);
      } else {
        await inventoryService.createSupplier(payload as Partial<Supplier>);
      }
      setEditDialog(false);
      fetchSuppliers();
    } catch {
      // Handle error
    }
  };

  const columns: Column<Supplier>[] = [
    { accessor: 'name', header: 'Name' },
    { accessor: 'contactPerson', header: 'Contact Person' },
    { accessor: 'phone', header: 'Phone' },
    { accessor: 'email', header: 'Email' },
    { accessor: 'category', header: 'Category' },
    {
      accessor: 'id',
      header: 'Actions',
      render: (row) => (
        <Box>
          <IconButton size="small" onClick={(e) => { e.stopPropagation(); openEditDialog(row); }}>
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
        title="Suppliers"
        subtitle={`${total} suppliers registered`}
        breadcrumbs={[{ label: 'Dashboard', path: '/' }, { label: 'Inventory' }, { label: 'Suppliers' }]}
        actions={
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => openEditDialog()}>
            Add Supplier
          </Button>
        }
      />

      <Box display="flex" gap={2} sx={{ mb: 3 }}>
        <TextField
          placeholder="Search suppliers..."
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
      </Box>

      <DataTable<Supplier>
        columns={columns}
        data={suppliers}
        loading={loading}
        pagination={{ page, limit, total }}
        onPageChange={setPage}
        onRowsPerPageChange={(newLimit) => { setLimit(newLimit); setPage(1); }}
      />

      {/* Supplier Edit Dialog */}
      <Dialog open={editDialog} onClose={() => setEditDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editTarget ? 'Edit Supplier' : 'Add Supplier'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField fullWidth required label="Name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Contact Person" value={formData.contactPerson} onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Phone" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Category" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} />
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth label="Address" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveSupplier}>Save</Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Supplier"
        message={`Are you sure you want to delete supplier "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
        confirmColor="error"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Box>
  );
};

export default SupplierListPage;
