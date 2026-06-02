import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Button,
  TextField,
  Grid,
  Paper,
  Typography,
  Alert,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import PageHeader from '../../components/common/PageHeader';
import clinicService from '../../services/clinicService';

const MedicalRecordPage: React.FC = () => {
  const navigate = useNavigate();
  const { studentId } = useParams<{ studentId: string }>();
  const [isNew, setIsNew] = useState(false);
  const [recordId, setRecordId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    bloodType: '',
    allergies: '',
    chronicConditions: '',
    emergencyContact: '',
    insuranceProvider: '',
    insuranceNumber: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (studentId) {
      loadRecord();
    }
  }, [studentId]);

  const loadRecord = async () => {
    if (!studentId) return;
    try {
      const record = await clinicService.getStudentRecord(studentId);
      setRecordId(record.id);
      setFormData({
        bloodType: record.bloodType || '',
        allergies: record.allergies || '',
        chronicConditions: record.chronicConditions || '',
        emergencyContact: record.emergencyContact || '',
        insuranceProvider: record.insuranceProvider || '',
        insuranceNumber: record.insuranceNumber || '',
      });
    } catch {
      setIsNew(true);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload: Record<string, unknown> = {
        blood_type: formData.bloodType || undefined,
        allergies: formData.allergies || undefined,
        chronic_conditions: formData.chronicConditions || undefined,
        emergency_contact: formData.emergencyContact || undefined,
        insurance_provider: formData.insuranceProvider || undefined,
        insurance_number: formData.insuranceNumber || undefined,
      };

      if (isNew) {
        payload.student_id = studentId;
        await clinicService.createRecord(payload);
      } else if (recordId) {
        await clinicService.updateRecord(recordId, payload);
      }
      navigate('/clinic/records');
    } catch {
      setError('Failed to save medical record');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <PageHeader
        title={isNew ? 'Create Medical Record' : 'Medical Record'}
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Clinic' },
          { label: 'Medical Records' },
          { label: studentId || 'Student' },
        ]}
      />

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Blood Type"
                value={formData.bloodType}
                onChange={(e) => setFormData({ ...formData, bloodType: e.target.value })}
                placeholder="e.g., A+, O-, AB+"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Emergency Contact"
                value={formData.emergencyContact}
                onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Allergies"
                value={formData.allergies}
                onChange={(e) => setFormData({ ...formData, allergies: e.target.value })}
                placeholder="List any known allergies"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Chronic Conditions"
                value={formData.chronicConditions}
                onChange={(e) => setFormData({ ...formData, chronicConditions: e.target.value })}
                placeholder="List any chronic conditions"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Insurance Provider"
                value={formData.insuranceProvider}
                onChange={(e) => setFormData({ ...formData, insuranceProvider: e.target.value })}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Insurance Number"
                value={formData.insuranceNumber}
                onChange={(e) => setFormData({ ...formData, insuranceNumber: e.target.value })}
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
              {isNew ? 'Create' : 'Update'} Record
            </Button>
            <Button variant="outlined" onClick={() => navigate(-1)}>
              Cancel
            </Button>
          </Box>
        </form>
      </Paper>
    </Box>
  );
};

export default MedicalRecordPage;
