import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Button,
  Paper,
  Typography,
  Chip,
  Grid,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import PageHeader from '../../components/common/PageHeader';
import DataTable, { type Column } from '../../components/common/DataTable';
import dormitoryService from '../../services/dormitoryService';
import type { DormitoryInfo, Room } from '../../types';

const DormitoryDetailPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [dormitory, setDormitory] = useState<DormitoryInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAddRoom, setShowAddRoom] = useState(false);
  const [roomNumber, setRoomNumber] = useState('');
  const [roomCapacity, setRoomCapacity] = useState('');
  const [roomFloor, setRoomFloor] = useState('');

  useEffect(() => {
    if (id) loadDormitory();
  }, [id]);

  const loadDormitory = async () => {
    if (!id) return;
    try {
      const data = await dormitoryService.getDormitory(id);
      setDormitory(data);
    } catch {
      // Handle error
    } finally {
      setLoading(false);
    }
  };

  const handleAddRoom = async () => {
    if (!id || !roomNumber) return;
    try {
      await dormitoryService.createRoom(id, {
        room_number: roomNumber,
        capacity: roomCapacity ? parseInt(roomCapacity) : undefined,
        floor: roomFloor ? parseInt(roomFloor) : undefined,
      } as any);
      setShowAddRoom(false);
      setRoomNumber('');
      setRoomCapacity('');
      setRoomFloor('');
      loadDormitory();
    } catch {
      // Handle error
    }
  };

  const handleDeleteRoom = async (roomId: string) => {
    try {
      await dormitoryService.deleteRoom(roomId);
      loadDormitory();
    } catch {
      // Handle error
    }
  };

  if (loading || !dormitory) {
    return <Box>Loading...</Box>;
  }

  const roomColumns: Column<Room>[] = [
    { accessor: 'roomNumber', header: 'Room Number' },
    { accessor: 'floor', header: 'Floor' },
    { accessor: 'capacity', header: 'Capacity' },
    { accessor: 'currentOccupancy', header: 'Occupied' },
    {
      accessor: 'id',
      header: 'Actions',
      render: (row) => (
        <Box>
          <Button
            size="small"
            onClick={(e) => { e.stopPropagation(); navigate(`/dormitory/rooms/${row.id}/allocate`); }}
          >
            Allocate
          </Button>
          <Button
            size="small"
            color="error"
            onClick={(e) => { e.stopPropagation(); handleDeleteRoom(row.id); }}
            startIcon={<DeleteIcon />}
          >
            Delete
          </Button>
        </Box>
      ),
    },
  ];

  return (
    <Box>
      <PageHeader
        title={dormitory.name}
        subtitle="Dormitory Details"
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Dormitories', path: '/dormitory' },
          { label: dormitory.name },
        ]}
        actions={
          <Box display="flex" gap={1}>
            <Button
              variant="outlined"
              startIcon={<EditIcon />}
              onClick={() => navigate(`/dormitory/${id}/edit`)}
            >
              Edit
            </Button>
          </Box>
        }
      />

      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" color="text.secondary">Gender</Typography>
            <Chip label={dormitory.gender || 'Mixed'} size="small" />
          </Grid>
          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" color="text.secondary">Capacity</Typography>
            <Typography variant="body1">{dormitory.capacity || 'N/A'}</Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" color="text.secondary">Floors</Typography>
            <Typography variant="body1">{dormitory.floorCount || 'N/A'}</Typography>
          </Grid>
        </Grid>
      </Paper>

      <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Typography variant="h6">Rooms ({dormitory.rooms?.length || 0})</Typography>
        <Button
          variant="contained"
          size="small"
          startIcon={<AddIcon />}
          onClick={() => setShowAddRoom(true)}
        >
          Add Room
        </Button>
      </Box>

      <DataTable<Room>
        columns={roomColumns}
        data={dormitory.rooms || []}
        loading={false}
        pagination={{ page: 1, limit: 100, total: dormitory.rooms?.length || 0 }}
        onPageChange={() => {}}
        onRowsPerPageChange={() => {}}
      />

      <Dialog open={showAddRoom} onClose={() => setShowAddRoom(false)}>
        <DialogTitle>Add Room</DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={2} sx={{ mt: 1, minWidth: 300 }}>
            <TextField
              label="Room Number"
              value={roomNumber}
              onChange={(e) => setRoomNumber(e.target.value)}
              fullWidth
              required
            />
            <TextField
              label="Capacity"
              type="number"
              value={roomCapacity}
              onChange={(e) => setRoomCapacity(e.target.value)}
              fullWidth
            />
            <TextField
              label="Floor"
              type="number"
              value={roomFloor}
              onChange={(e) => setRoomFloor(e.target.value)}
              fullWidth
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowAddRoom(false)}>Cancel</Button>
          <Button onClick={handleAddRoom} variant="contained" disabled={!roomNumber}>
            Add
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DormitoryDetailPage;
