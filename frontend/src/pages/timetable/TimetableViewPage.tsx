import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Button,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import PageHeader from '../../components/common/PageHeader';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import timetableService from '../../services/timetableService';
import type { TimetableInfo, TimetableSlot } from '../../types';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

const TimetableViewPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [timetable, setTimetable] = useState<TimetableInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleteSlotTarget, setDeleteSlotTarget] = useState<TimetableSlot | null>(null);

  const loadTimetable = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await timetableService.getTimetable(id);
      setTimetable(data);
    } catch {
      // Handle error
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadTimetable();
  }, [loadTimetable]);

  const handleDeleteSlot = async () => {
    if (!deleteSlotTarget || !id) return;
    try {
      await timetableService.deleteSlot(id, deleteSlotTarget.id);
      setDeleteSlotTarget(null);
      loadTimetable();
    } catch {
      // Handle error
    }
  };

  // Get unique time periods from slots
  const getTimePeriods = (): string[] => {
    if (!timetable) return [];
    const times = new Set<string>();
    timetable.slots.forEach((slot) => {
      if (slot.startTime) {
        times.add(slot.startTime);
      }
    });
    return Array.from(times).sort();
  };

  // Find slot for a given day and time
  const getSlotForCell = (dayIndex: number, startTime: string): TimetableSlot | undefined => {
    if (!timetable) return undefined;
    return timetable.slots.find(
      (slot) => slot.dayOfWeek === dayIndex && slot.startTime === startTime
    );
  };

  const timePeriods = getTimePeriods();

  if (loading) {
    return (
      <Box>
        <PageHeader
          title="Timetable"
          breadcrumbs={[{ label: 'Dashboard', path: '/' }, { label: 'Timetable' }]}
        />
        <Typography>Loading...</Typography>
      </Box>
    );
  }

  if (!timetable) {
    return (
      <Box>
        <PageHeader
          title="Timetable"
          breadcrumbs={[{ label: 'Dashboard', path: '/' }, { label: 'Timetable' }]}
        />
        <Typography>Timetable not found</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader
        title="Timetable View"
        subtitle={`Term: ${timetable.term || '-'} | Year: ${timetable.year || '-'}`}
        breadcrumbs={[{ label: 'Dashboard', path: '/' }, { label: 'Timetable', path: '/timetable' }, { label: 'View' }]}
        actions={
          <Box display="flex" gap={1}>
            <Chip
              label={timetable.isActive ? 'Active' : 'Inactive'}
              color={timetable.isActive ? 'success' : 'default'}
            />
            <Button
              variant="contained"
              startIcon={<EditIcon />}
              onClick={() => navigate(`/timetable/${id}/edit`)}
            >
              Add Slots
            </Button>
          </Box>
        }
      />

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>Time</TableCell>
              {DAYS.map((day) => (
                <TableCell key={day} align="center" sx={{ fontWeight: 'bold' }}>
                  {day}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {timePeriods.map((time) => (
              <TableRow key={time}>
                <TableCell sx={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                  {time}
                </TableCell>
                {DAYS.map((_, dayIndex) => {
                  const slot = getSlotForCell(dayIndex, time);
                  return (
                    <TableCell key={dayIndex} align="center" sx={{ minWidth: 120 }}>
                      {slot ? (
                        <Box>
                          <Typography variant="body2" fontWeight="bold">
                            {slot.subjectId ? `Subject` : '-'}
                          </Typography>
                          {slot.room && (
                            <Typography variant="caption" display="block" color="text.secondary">
                              Room: {slot.room}
                            </Typography>
                          )}
                          {slot.endTime && (
                            <Typography variant="caption" display="block" color="text.secondary">
                              {slot.startTime} - {slot.endTime}
                            </Typography>
                          )}
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => setDeleteSlotTarget(slot)}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      ) : (
                        <Typography variant="body2" color="text.disabled">
                          -
                        </Typography>
                      )}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
            {timePeriods.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  <Typography color="text.secondary" sx={{ py: 3 }}>
                    No slots added yet. Click "Add Slots" to build the timetable.
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <ConfirmDialog
        open={!!deleteSlotTarget}
        title="Delete Slot"
        message="Are you sure you want to remove this slot from the timetable?"
        confirmLabel="Delete"
        confirmColor="error"
        onConfirm={handleDeleteSlot}
        onCancel={() => setDeleteSlotTarget(null)}
      />
    </Box>
  );
};

export default TimetableViewPage;
