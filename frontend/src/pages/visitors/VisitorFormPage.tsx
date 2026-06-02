import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  TextField,
  Grid,
  Paper,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import PageHeader from '../../components/common/PageHeader';
import visitorService from '../../services/visitorService';
import type { Visitor } from '../../types';

const VisitorFormPage: React.FC = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    purpose: '',
    whomToSee: '',
    idNumber: '',
    vehicleRegistration: '',
    badgeNumber: '',
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        name: formData.name,
        phone: formData.phone || undefined,
        purpose: formData.purpose || undefined,
        whom_to_see: formData.whomToSee || undefined,
        id_number: formData.idNumber || undefined,
        vehicle_registration: formData.vehicleRegistration || undefined,
        badge_number: formData.badgeNumber || undefined,
      };

      await visitorService.createVisitor(payload as Partial<Visitor>);
      navigate('/visitors');
    } catch {
      // Handle error
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <PageHeader
        title="Register Visitor"
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Visitors', path: '/visitors' },
          { label: 'Check In' },
        ]}
      />

      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                label="Full Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Phone Number"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Purpose of Visit"
                value={formData.purpose}
                onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Whom to See"
                value={formData.whomToSee}
                onChange={(e) => setFormData({ ...formData, whomToSee: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="ID Number"
                value={formData.idNumber}
                onChange={(e) => setFormData({ ...formData, idNumber: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Vehicle Registration"
                value={formData.vehicleRegistration}
                onChange={(e) => setFormData({ ...formData, vehicleRegistration: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Badge Number"
                value={formData.badgeNumber}
                onChange={(e) => setFormData({ ...formData, badgeNumber: e.target.value })}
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
              Check In Visitor
            </Button>
            <Button variant="outlined" onClick={() => navigate('/visitors')}>
              Cancel
            </Button>
          </Box>
        </form>
      </Paper>
    </Box>
  );
};

export default VisitorFormPage;
