import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Button,
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Grid,
  Paper,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import PageHeader from '../../components/common/PageHeader';
import inventoryService from '../../services/inventoryService';
import type { InventoryItem } from '../../types';

const InventoryFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = id && id !== 'new';

  const [formData, setFormData] = useState({
    name: '',
    category: '',
    quantity: '',
    unit: '',
    unitCost: '',
    reorderLevel: '',
    location: '',
    supplierId: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      loadItem();
    }
  }, [id]);

  const loadItem = async () => {
    if (!id) return;
    try {
      const item = await inventoryService.getItem(id);
      setFormData({
        name: item.name || '',
        category: item.category || '',
        quantity: item.quantity?.toString() || '0',
        unit: item.unit || '',
        unitCost: item.unitCost?.toString() || '',
        reorderLevel: item.reorderLevel?.toString() || '',
        location: item.location || '',
        supplierId: item.supplierId || '',
      });
    } catch {
      // Handle error
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        name: formData.name,
        category: formData.category || undefined,
        quantity: formData.quantity ? parseInt(formData.quantity) : 0,
        unit: formData.unit || undefined,
        unit_cost: formData.unitCost ? parseFloat(formData.unitCost) : undefined,
        reorder_level: formData.reorderLevel ? parseInt(formData.reorderLevel) : undefined,
        location: formData.location || undefined,
        supplier_id: formData.supplierId || undefined,
      };

      if (isEdit && id) {
        await inventoryService.updateItem(id, payload as Partial<InventoryItem>);
      } else {
        await inventoryService.createItem(payload as Partial<InventoryItem>);
      }
      navigate('/inventory/items');
    } catch {
      // Handle error
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <PageHeader
        title={isEdit ? 'Edit Item' : 'Add Item'}
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Inventory' },
          { label: 'Items', path: '/inventory/items' },
          { label: isEdit ? 'Edit' : 'New' },
        ]}
      />

      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                label="Item Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  label="Category"
                >
                  <MenuItem value="">None</MenuItem>
                  <MenuItem value="stationery">Stationery</MenuItem>
                  <MenuItem value="cleaning">Cleaning</MenuItem>
                  <MenuItem value="furniture">Furniture</MenuItem>
                  <MenuItem value="electronics">Electronics</MenuItem>
                  <MenuItem value="food">Food</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Quantity"
                type="number"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Unit"
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                placeholder="e.g., pieces, boxes, liters"
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Unit Cost (KES)"
                type="number"
                value={formData.unitCost}
                onChange={(e) => setFormData({ ...formData, unitCost: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Reorder Level"
                type="number"
                value={formData.reorderLevel}
                onChange={(e) => setFormData({ ...formData, reorderLevel: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="e.g., Store Room A"
              />
            </Grid>
          </Grid>
          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button
              type="submit"
              variant="contained"
              startIcon={<SaveIcon />}
              disabled={loading}
            >
              {isEdit ? 'Update' : 'Create'} Item
            </Button>
            <Button variant="outlined" onClick={() => navigate('/inventory/items')}>
              Cancel
            </Button>
          </Box>
        </form>
      </Paper>
    </Box>
  );
};

export default InventoryFormPage;
