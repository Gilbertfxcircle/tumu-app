import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Button,
  TextField,
  Paper,
  Typography,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Alert,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import AddIcon from '@mui/icons-material/Add';
import PageHeader from '../../components/common/PageHeader';
import timetableService from '../../services/timetableService';
import type { TimetableInfo, TimetableSlot } from '../../types';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

const TimetableFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id && id !== 'new';

  const [timetable, setTimetable] = useState<TimetableInfo | null>(null);
  const [formData, setFormData] = useState({
    class_id: '',
    term: '',
    year: '',
    is_active: true,
  });
  const [slotForm, setSlotForm] = useState({
    day_of_week: 0,
    start_time: '',
    end_time: '',
    subject_id: '',
    teacher_id: '',
    room: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [slotError, setSlotError] = useState('');

  useEffect(() => {
    if (isEdit) {
      loadTimetable();
    }
  }, [id]);

  const loadTimetable = async () => {
    if (!id) return;
    try {
      const data = await timetableService.getTimetable(id);
      setTimetable(data);
      setFormData({
        class_id: data.classId,
        term: data.term || '',
        year: data.year?.toString() || '',
        is_active: data.isActive,
      });
    } catch {
      // Handle error
    }
  };

  const handleCreateTimetable = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload = {
        class_id: formData.class_id,
        term: formData.term || null,
        year: formData.year ? parseInt(formData.year) : null,
        is_active: formData.is_active,
      };

      if (isEdit && id) {
        await timetableService.updateTimetable(id, payload);
        loadTimetable();
      } else {
        const created = await timetableService.createTimetable(payload);
        navigate(`/timetable/${created.id}/edit`);
      }
    } catch {
      setError('Failed to save timetable');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSlot = async () => {
    if (!id) return;
    setSlotError('');
    try {
      await timetableService.addSlot(id, {
        day_of_week: slotForm.day_of_week,
        start_time: slotForm.start_time || undefined,
        end_time: slotForm.end_time || undefined,
        subject_id: slotForm.subject_id || undefined,
        teacher_id: slotForm.teacher_id || undefined,
        room: slotForm.room || undefined,
      });
      // Reset slot form
      setSlotForm({
        day_of_week: 0,
        start_time: '',
        end_time: '',
        subject_id: '',
        teacher_id: '',
        room: '',
      });
      loadTimetable();
    } catch (err: any) {
      const detail = err?.response?.data?.detail || 'Failed to add slot';
      setSlotError(detail);
    }
  };

  const handleDeleteSlot = async (slotId: string) => {
    if (!id) return;
    try {
      await timetableService.deleteSlot(id, slotId);
      loadTimetable();
    } catch {
      // Handle error
    }
  };

  return (
    <Box>
      <PageHeader
        title={isEdit ? 'Edit Timetable' : 'Create Timetable'}
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Timetable', path: '/timetable' },
          { label: isEdit ? 'Edit' : 'New' },
        ]}
      />

      {/* Timetable Form */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Timetable Details
        </Typography>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <form onSubmit={handleCreateTimetable}>
          <Box display="flex" flexDirection="column" gap={2}>
            <TextField
              label="Class ID"
              value={formData.class_id}
              onChange={(e) => setFormData((prev) => ({ ...prev, class_id: e.target.value }))}
              required
              fullWidth
            />
            <Box display="flex" gap={2}>
              <TextField
                label="Term"
                value={formData.term}
                onChange={(e) => setFormData((prev) => ({ ...prev, term: e.target.value }))}
                fullWidth
              />
              <TextField
                label="Year"
                type="number"
                value={formData.year}
                onChange={(e) => setFormData((prev) => ({ ...prev, year: e.target.value }))}
                fullWidth
              />
            </Box>
            <Box display="flex" gap={2} justifyContent="flex-end">
              <Button onClick={() => navigate('/timetable')}>Cancel</Button>
              <Button
                type="submit"
                variant="contained"
                startIcon={<SaveIcon />}
                disabled={loading}
              >
                {isEdit ? 'Update' : 'Create'}
              </Button>
            </Box>
          </Box>
        </form>
      </Paper>

      {/* Add Slot Form (only in edit mode) */}
      {isEdit && timetable && (
        <>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Add Slot
            </Typography>
            {slotError && <Alert severity="error" sx={{ mb: 2 }}>{slotError}</Alert>}
            <Box display="flex" flexDirection="column" gap={2}>
              <Box display="flex" gap={2}>
                <FormControl fullWidth>
                  <InputLabel>Day</InputLabel>
                  <Select
                    value={slotForm.day_of_week}
                    onChange={(e) => setSlotForm((prev) => ({ ...prev, day_of_week: Number(e.target.value) }))}
                    label="Day"
                  >
                    {DAYS.map((day, idx) => (
                      <MenuItem key={idx} value={idx}>{day}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <TextField
                  label="Start Time"
                  placeholder="08:00"
                  value={slotForm.start_time}
                  onChange={(e) => setSlotForm((prev) => ({ ...prev, start_time: e.target.value }))}
                  fullWidth
                />
                <TextField
                  label="End Time"
                  placeholder="08:45"
                  value={slotForm.end_time}
                  onChange={(e) => setSlotForm((prev) => ({ ...prev, end_time: e.target.value }))}
                  fullWidth
                />
              </Box>
              <Box display="flex" gap={2}>
                <TextField
                  label="Subject ID"
                  value={slotForm.subject_id}
                  onChange={(e) => setSlotForm((prev) => ({ ...prev, subject_id: e.target.value }))}
                  fullWidth
                />
                <TextField
                  label="Teacher ID"
                  value={slotForm.teacher_id}
                  onChange={(e) => setSlotForm((prev) => ({ ...prev, teacher_id: e.target.value }))}
                  fullWidth
                />
                <TextField
                  label="Room"
                  value={slotForm.room}
                  onChange={(e) => setSlotForm((prev) => ({ ...prev, room: e.target.value }))}
                  fullWidth
                />
              </Box>
              <Box display="flex" justifyContent="flex-end">
                <Button
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={handleAddSlot}
                >
                  Add Slot
                </Button>
              </Box>
            </Box>
          </Paper>

          {/* Current Slots */}
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Current Slots ({timetable.slots.length})
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Day</TableCell>
                    <TableCell>Start</TableCell>
                    <TableCell>End</TableCell>
                    <TableCell>Subject</TableCell>
                    <TableCell>Teacher</TableCell>
                    <TableCell>Room</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {timetable.slots.map((slot: TimetableSlot) => (
                    <TableRow key={slot.id}>
                      <TableCell>{DAYS[slot.dayOfWeek] || slot.dayOfWeek}</TableCell>
                      <TableCell>{slot.startTime || '-'}</TableCell>
                      <TableCell>{slot.endTime || '-'}</TableCell>
                      <TableCell>{slot.subjectId || '-'}</TableCell>
                      <TableCell>{slot.teacherId || '-'}</TableCell>
                      <TableCell>{slot.room || '-'}</TableCell>
                      <TableCell>
                        <Button
                          size="small"
                          color="error"
                          onClick={() => handleDeleteSlot(slot.id)}
                        >
                          Remove
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {timetable.slots.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} align="center">
                        <Typography color="text.secondary" sx={{ py: 2 }}>
                          No slots added yet
                        </Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </>
      )}
    </Box>
  );
};

export default TimetableFormPage;
