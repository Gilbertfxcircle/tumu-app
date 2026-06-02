import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Button,
  TextField,
  Paper,
  Typography,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import PageHeader from '../../components/common/PageHeader';
import dormitoryService from '../../services/dormitoryService';

const RoomAllocationPage: React.FC = () => {
  const navigate = useNavigate();
  const { roomId } = useParams<{ roomId: string }>();
  const [studentId, setStudentId] = useState('');
  const [bedNumber, setBedNumber] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAllocate = async () => {
    if (!roomId || !studentId) return;
    setLoading(true);
    try {
      await dormitoryService.allocateBed(roomId, {
        student_id: studentId,
        bed_number: bedNumber || undefined,
      });
      navigate(-1);
    } catch {
      // Handle error
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <PageHeader
        title="Allocate Bed"
        subtitle="Assign a student to a bed in this room"
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Dormitories', path: '/dormitory' },
          { label: 'Allocate Bed' },
        ]}
      />

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Bed Allocation
        </Typography>

        <Box display="flex" flexDirection="column" gap={2}>
          <TextField
            label="Student ID"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            fullWidth
            required
          />
          <TextField
            label="Bed Number"
            value={bedNumber}
            onChange={(e) => setBedNumber(e.target.value)}
            fullWidth
          />
          <Box display="flex" gap={2}>
            <Button
              variant="contained"
              startIcon={<SaveIcon />}
              onClick={handleAllocate}
              disabled={loading || !studentId}
            >
              Allocate Bed
            </Button>
            <Button
              variant="outlined"
              onClick={() => navigate(-1)}
            >
              Cancel
            </Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default RoomAllocationPage;
