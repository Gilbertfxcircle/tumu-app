import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  TextField,
  MenuItem,
  Paper,
  Typography,
} from '@mui/material';
import PageHeader from '../../components/common/PageHeader';
import hrService from '../../services/hrService';

const LEAVE_TYPES = [
  { value: 'annual', label: 'Annual Leave' },
  { value: 'sick', label: 'Sick Leave' },
  { value: 'maternity', label: 'Maternity Leave' },
  { value: 'paternity', label: 'Paternity Leave' },
  { value: 'compassionate', label: 'Compassionate Leave' },
  { value: 'study', label: 'Study Leave' },
  { value: 'other', label: 'Other' },
];

const LeaveRequestFormPage: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    staff_id: '',
    leave_type: '',
    start_date: '',
    end_date: '',
    reason: '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await hrService.createLeaveRequest(formData);
      navigate('/hr/leave');
    } catch {
      // Handle error
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [field]: e.target.value });
  };

  return (
    <Box>
      <PageHeader
        title="Submit Leave Request"
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Leave Requests', path: '/hr/leave' },
          { label: 'New Request' },
        ]}
      />

      <Paper sx={{ p: 3, maxWidth: 600 }}>
        <Typography variant="h6" gutterBottom>
          Leave Request Details
        </Typography>
        <Box component="form" onSubmit={handleSubmit} display="flex" flexDirection="column" gap={2}>
          <TextField
            label="Staff ID"
            value={formData.staff_id}
            onChange={handleChange('staff_id')}
            required
            fullWidth
          />
          <TextField
            label="Leave Type"
            value={formData.leave_type}
            onChange={handleChange('leave_type')}
            required
            fullWidth
            select
          >
            {LEAVE_TYPES.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
            ))}
          </TextField>
          <TextField
            label="Start Date"
            type="date"
            value={formData.start_date}
            onChange={handleChange('start_date')}
            required
            fullWidth
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            label="End Date"
            type="date"
            value={formData.end_date}
            onChange={handleChange('end_date')}
            required
            fullWidth
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            label="Reason"
            value={formData.reason}
            onChange={handleChange('reason')}
            multiline
            rows={3}
            fullWidth
          />
          <Box display="flex" gap={2} justifyContent="flex-end">
            <Button variant="outlined" onClick={() => navigate('/hr/leave')}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={saving}>
              {saving ? 'Submitting...' : 'Submit Request'}
            </Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default LeaveRequestFormPage;
