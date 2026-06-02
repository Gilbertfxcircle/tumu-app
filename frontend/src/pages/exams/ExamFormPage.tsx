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
  Paper,
  Grid,
  CircularProgress,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PageHeader from '../../components/common/PageHeader';
import examinationService from '../../services/examinationService';

const EXAM_TYPE_OPTIONS = [
  { value: 'midterm', label: 'Mid-Term' },
  { value: 'endterm', label: 'End of Term' },
  { value: 'mock', label: 'Mock' },
  { value: 'national', label: 'National' },
];

const TERM_OPTIONS = [
  { value: 'Term 1', label: 'Term 1' },
  { value: 'Term 2', label: 'Term 2' },
  { value: 'Term 3', label: 'Term 3' },
];

const STATUS_OPTIONS = [
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'ongoing', label: 'Ongoing' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

interface ExamFormData {
  name: string;
  exam_type: string;
  term: string;
  year: string;
  start_date: string;
  end_date: string;
  status: string;
  school_id: string;
}

const ExamFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState<ExamFormData>({
    name: '',
    exam_type: '',
    term: '',
    year: new Date().getFullYear().toString(),
    start_date: '',
    end_date: '',
    status: 'scheduled',
    school_id: '',
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isEdit && id) {
      fetchExam(id);
    }
  }, [id, isEdit]);

  const fetchExam = async (examId: string) => {
    setLoading(true);
    try {
      const exam = await examinationService.getExam(examId);
      setFormData({
        name: exam.name || '',
        exam_type: exam.examType || '',
        term: exam.term || '',
        year: exam.year?.toString() || '',
        start_date: exam.startDate || '',
        end_date: exam.endDate || '',
        status: exam.status || 'scheduled',
        school_id: exam.schoolId || '',
      });
    } catch {
      // Handle error
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: keyof ExamFormData) => (
    e: React.ChangeEvent<HTMLInputElement | { value: unknown }>
  ) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value as string }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: formData.name,
        exam_type: formData.exam_type || undefined,
        term: formData.term || undefined,
        year: formData.year ? parseInt(formData.year) : undefined,
        start_date: formData.start_date || undefined,
        end_date: formData.end_date || undefined,
        status: formData.status,
        school_id: formData.school_id || undefined,
      };

      if (isEdit && id) {
        await examinationService.updateExam(id, payload);
      } else {
        await examinationService.createExam(payload);
      }
      navigate('/exams');
    } catch {
      // Handle error
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader
        title={isEdit ? 'Edit Examination' : 'Create Examination'}
        subtitle={isEdit ? `Editing: ${formData.name}` : 'Create a new examination'}
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Examinations', path: '/exams' },
          { label: isEdit ? 'Edit' : 'New' },
        ]}
        actions={
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/exams')}
          >
            Back
          </Button>
        }
      />

      <Paper sx={{ p: 3, mt: 2 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Exam Name"
                value={formData.name}
                onChange={handleChange('name')}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Exam Type</InputLabel>
                <Select
                  value={formData.exam_type}
                  onChange={(e) => setFormData((prev) => ({ ...prev, exam_type: e.target.value }))}
                  label="Exam Type"
                >
                  {EXAM_TYPE_OPTIONS.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Term</InputLabel>
                <Select
                  value={formData.term}
                  onChange={(e) => setFormData((prev) => ({ ...prev, term: e.target.value }))}
                  label="Term"
                >
                  {TERM_OPTIONS.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Year"
                type="number"
                value={formData.year}
                onChange={handleChange('year')}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={formData.status}
                  onChange={(e) => setFormData((prev) => ({ ...prev, status: e.target.value }))}
                  label="Status"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Start Date"
                type="date"
                value={formData.start_date}
                onChange={handleChange('start_date')}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="End Date"
                type="date"
                value={formData.end_date}
                onChange={handleChange('end_date')}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12}>
              <Box display="flex" gap={2} justifyContent="flex-end">
                <Button variant="outlined" onClick={() => navigate('/exams')}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={<SaveIcon />}
                  disabled={saving}
                >
                  {saving ? 'Saving...' : isEdit ? 'Update Exam' : 'Create Exam'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  );
};

export default ExamFormPage;
