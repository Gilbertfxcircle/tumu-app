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
  Typography,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import PageHeader from '../../components/common/PageHeader';
import transportService from '../../services/transportService';
import type { Vehicle } from '../../types';

const VehicleFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = id && id !== 'new';

  const [formData, setFormData] = useState({
    registration: '',
    makeModel: '',
    capacity: '',
    driverName: '',
    driverPhone: '',
    insuranceExpiry: '',
    status: 'active',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      loadVehicle();
    }
  }, [id]);

  const loadVehicle = async () => {
    if (!id) return;
    try {
      const vehicle = await transportService.getVehicle(id);
      setFormData({
        registration: vehicle.registration || '',
        makeModel: vehicle.makeModel || '',
        capacity: vehicle.capacity?.toString() || '',
        driverName: vehicle.driverName || '',
        driverPhone: vehicle.driverPhone || '',
        insuranceExpiry: vehicle.insuranceExpiry || '',
        status: vehicle.status || 'active',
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
        registration: formData.registration,
        make_model: formData.makeModel || undefined,
        capacity: formData.capacity ? parseInt(formData.capacity) : undefined,
        driver_name: formData.driverName || undefined,
        driver_phone: formData.driverPhone || undefined,
        insurance_expiry: formData.insuranceExpiry || undefined,
        status: formData.status,
      };

      if (isEdit && id) {
        await transportService.updateVehicle(id, payload as Partial<Vehicle>);
      } else {
        await transportService.createVehicle(payload as Partial<Vehicle>);
      }
      navigate('/transport/vehicles');
    } catch {
      // Handle error
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <PageHeader
        title={isEdit ? 'Edit Vehicle' : 'Add Vehicle'}
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Transport' },
          { label: 'Vehicles', path: '/transport/vehicles' },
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
                label="Registration"
                value={formData.registration}
                onChange={(e) => setFormData({ ...formData, registration: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Make/Model"
                value={formData.makeModel}
                onChange={(e) => setFormData({ ...formData, makeModel: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Capacity"
                type="number"
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  label="Status"
                >
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="inactive">Inactive</MenuItem>
                  <MenuItem value="maintenance">Maintenance</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Driver Name"
                value={formData.driverName}
                onChange={(e) => setFormData({ ...formData, driverName: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Driver Phone"
                value={formData.driverPhone}
                onChange={(e) => setFormData({ ...formData, driverPhone: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Insurance Expiry"
                type="date"
                value={formData.insuranceExpiry}
                onChange={(e) => setFormData({ ...formData, insuranceExpiry: e.target.value })}
                InputLabelProps={{ shrink: true }}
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
              {isEdit ? 'Update' : 'Create'} Vehicle
            </Button>
            <Button variant="outlined" onClick={() => navigate('/transport/vehicles')}>
              Cancel
            </Button>
          </Box>
        </form>
      </Paper>
    </Box>
  );
};

export default VehicleFormPage;
