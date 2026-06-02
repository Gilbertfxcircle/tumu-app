import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Button,
  TextField,
  Grid,
  Paper,
  Typography,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import PageHeader from '../../components/common/PageHeader';
import transportService from '../../services/transportService';
import type { TransportRoute, RouteStop } from '../../types';

const RouteFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = id && id !== 'new';

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    vehicleId: '',
    departureTime: '',
    returnTime: '',
    feePerTerm: '',
  });
  const [stops, setStops] = useState<RouteStop[]>([]);
  const [newStop, setNewStop] = useState({ stopName: '', stopOrder: '', pickupTime: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      loadRoute();
    }
  }, [id]);

  const loadRoute = async () => {
    if (!id) return;
    try {
      const route = await transportService.getRoute(id);
      setFormData({
        name: route.name || '',
        description: route.description || '',
        vehicleId: route.vehicleId || '',
        departureTime: route.departureTime || '',
        returnTime: route.returnTime || '',
        feePerTerm: route.feePerTerm?.toString() || '',
      });
      setStops(route.stops || []);
    } catch {
      // Handle error
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload: Record<string, unknown> = {
        name: formData.name,
        description: formData.description || undefined,
        vehicle_id: formData.vehicleId || undefined,
        departure_time: formData.departureTime || undefined,
        return_time: formData.returnTime || undefined,
        fee_per_term: formData.feePerTerm ? parseFloat(formData.feePerTerm) : undefined,
      };

      if (!isEdit) {
        payload.stops = stops.map((s) => ({
          stop_name: s.stopName,
          stop_order: s.stopOrder,
          pickup_time: s.pickupTime || undefined,
        }));
      }

      if (isEdit && id) {
        await transportService.updateRoute(id, payload as Partial<TransportRoute>);
      } else {
        await transportService.createRoute(payload as Partial<TransportRoute>);
      }
      navigate('/transport/routes');
    } catch {
      // Handle error
    } finally {
      setLoading(false);
    }
  };

  const handleAddStop = async () => {
    if (!newStop.stopName || !newStop.stopOrder) return;

    if (isEdit && id) {
      try {
        const stop = await transportService.addStop(id, {
          stopName: newStop.stopName,
          stopOrder: parseInt(newStop.stopOrder),
          pickupTime: newStop.pickupTime || undefined,
        } as Partial<RouteStop>);
        setStops([...stops, stop]);
      } catch {
        // Handle error
      }
    } else {
      setStops([
        ...stops,
        {
          id: `temp-${Date.now()}`,
          routeId: '',
          stopName: newStop.stopName,
          stopOrder: parseInt(newStop.stopOrder),
          pickupTime: newStop.pickupTime || null,
        },
      ]);
    }
    setNewStop({ stopName: '', stopOrder: '', pickupTime: '' });
  };

  const handleDeleteStop = async (stop: RouteStop) => {
    if (isEdit && stop.id && !stop.id.startsWith('temp-')) {
      try {
        await transportService.deleteStop(stop.id);
      } catch {
        return;
      }
    }
    setStops(stops.filter((s) => s.id !== stop.id));
  };

  return (
    <Box>
      <PageHeader
        title={isEdit ? 'Edit Route' : 'Add Route'}
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Transport' },
          { label: 'Routes', path: '/transport/routes' },
          { label: isEdit ? 'Edit' : 'New' },
        ]}
      />

      <Paper sx={{ p: 3, mb: 3 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                label="Route Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Departure Time"
                placeholder="07:00"
                value={formData.departureTime}
                onChange={(e) => setFormData({ ...formData, departureTime: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Return Time"
                placeholder="17:00"
                value={formData.returnTime}
                onChange={(e) => setFormData({ ...formData, returnTime: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Fee Per Term"
                type="number"
                value={formData.feePerTerm}
                onChange={(e) => setFormData({ ...formData, feePerTerm: e.target.value })}
              />
            </Grid>
          </Grid>

          {/* Stops Management */}
          <Box sx={{ mt: 4 }}>
            <Typography variant="h6" gutterBottom>Route Stops</Typography>
            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  size="small"
                  label="Stop Name"
                  value={newStop.stopName}
                  onChange={(e) => setNewStop({ ...newStop, stopName: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField
                  fullWidth
                  size="small"
                  label="Order"
                  type="number"
                  value={newStop.stopOrder}
                  onChange={(e) => setNewStop({ ...newStop, stopOrder: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField
                  fullWidth
                  size="small"
                  label="Pickup Time"
                  placeholder="07:15"
                  value={newStop.pickupTime}
                  onChange={(e) => setNewStop({ ...newStop, pickupTime: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={2}>
                <Button
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={handleAddStop}
                  fullWidth
                >
                  Add
                </Button>
              </Grid>
            </Grid>
            <List>
              {stops.sort((a, b) => a.stopOrder - b.stopOrder).map((stop) => (
                <ListItem key={stop.id} divider>
                  <ListItemText
                    primary={`${stop.stopOrder}. ${stop.stopName}`}
                    secondary={stop.pickupTime ? `Pickup: ${stop.pickupTime}` : undefined}
                  />
                  <ListItemSecondaryAction>
                    <IconButton edge="end" size="small" color="error" onClick={() => handleDeleteStop(stop)}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </ListItemSecondaryAction>
                </ListItem>
              ))}
            </List>
          </Box>

          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button
              type="submit"
              variant="contained"
              startIcon={<SaveIcon />}
              disabled={loading}
            >
              {isEdit ? 'Update' : 'Create'} Route
            </Button>
            <Button variant="outlined" onClick={() => navigate('/transport/routes')}>
              Cancel
            </Button>
          </Box>
        </form>
      </Paper>
    </Box>
  );
};

export default RouteFormPage;
