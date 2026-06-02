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
import clinicService from '../../services/clinicService';
import type { ClinicVisit } from '../../types';

const ClinicVisitFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = id && id !== 'new';

  const [formData, setFormData] = useState({
    patientId: '',
    patientType: 'student',
    complaint: '',
    diagnosis: '',
    treatment: '',
    prescribedMedication: '',
    followUpDate: '',
    status: 'completed',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      loadVisit();
    }
  }, [id]);

  const loadVisit = async () => {
    if (!id) return;
    try {
      const visit = await clinicService.getVisit(id);
      setFormData({
        patientId: visit.patientId || '',
        patientType: visit.patientType || 'student',
        complaint: visit.complaint || '',
        diagnosis: visit.diagnosis || '',
        treatment: visit.treatment || '',
        prescribedMedication: visit.prescribedMedication || '',
        followUpDate: visit.followUpDate || '',
        status: visit.status || 'completed',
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
        patient_id: formData.patientId,
        patient_type: formData.patientType,
        complaint: formData.complaint || undefined,
        diagnosis: formData.diagnosis || undefined,
        treatment: formData.treatment || undefined,
        prescribed_medication: formData.prescribedMedication || undefined,
        follow_up_date: formData.followUpDate || undefined,
        status: formData.status,
      };

      if (isEdit && id) {
        await clinicService.updateVisit(id, payload as Partial<ClinicVisit>);
      } else {
        await clinicService.createVisit(payload as Partial<ClinicVisit>);
      }
      navigate('/clinic/visits');
    } catch {
      // Handle error
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <PageHeader
        title={isEdit ? 'Edit Visit' : 'Record Visit'}
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Clinic' },
          { label: 'Visits', path: '/clinic/visits' },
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
                label="Patient ID"
                value={formData.patientId}
                onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Patient Type</InputLabel>
                <Select
                  value={formData.patientType}
                  onChange={(e) => setFormData({ ...formData, patientType: e.target.value })}
                  label="Patient Type"
                >
                  <MenuItem value="student">Student</MenuItem>
                  <MenuItem value="staff">Staff</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Complaint"
                value={formData.complaint}
                onChange={(e) => setFormData({ ...formData, complaint: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Diagnosis"
                value={formData.diagnosis}
                onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Treatment"
                value={formData.treatment}
                onChange={(e) => setFormData({ ...formData, treatment: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Prescribed Medication"
                value={formData.prescribedMedication}
                onChange={(e) => setFormData({ ...formData, prescribedMedication: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="date"
                label="Follow-up Date"
                value={formData.followUpDate}
                onChange={(e) => setFormData({ ...formData, followUpDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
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
                  <MenuItem value="completed">Completed</MenuItem>
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="follow_up">Follow-up Required</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
          <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
            <Button
              type="submit"
              variant="contained"
              startIcon={<SaveIcon />}
              disabled={loading}
            >
              {isEdit ? 'Update' : 'Record'} Visit
            </Button>
            <Button variant="outlined" onClick={() => navigate('/clinic/visits')}>
              Cancel
            </Button>
          </Box>
        </form>
      </Paper>
    </Box>
  );
};

export default ClinicVisitFormPage;
