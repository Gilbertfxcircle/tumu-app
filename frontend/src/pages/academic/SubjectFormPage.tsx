import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Button,
  TextField,
  Paper,
  FormControlLabel,
  Switch,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import PageHeader from '../../components/common/PageHeader';
import academicService from '../../services/academicService';

const SubjectFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id && id !== 'new';

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    department: '',
    is_elective: false,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      loadSubject();
    }
  }, [id]);

  const loadSubject = async () => {
    if (!id) return;
    try {
      const subject = await academicService.getSubject(id);
      setFormData({
        name: subject.name,
        code: subject.code || '',
        department: subject.department || '',
        is_elective: subject.isElective,
      });
    } catch {
      // Handle error
    }
  };

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        name: formData.name,
        code: formData.code || null,
        department: formData.department || null,
        is_elective: formData.is_elective,
      };

      if (isEdit && id) {
        await academicService.updateSubject(id, payload);
      } else {
        await academicService.createSubject(payload);
      }
      navigate('/academic/subjects');
    } catch {
      // Handle error
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <PageHeader
        title={isEdit ? 'Edit Subject' : 'Add Subject'}
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Subjects', path: '/academic/subjects' },
          { label: isEdit ? 'Edit' : 'New' },
        ]}
      />

      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit}>
          <Box display="flex" flexDirection="column" gap={2}>
            <TextField
              label="Subject Name"
              value={formData.name}
              onChange={handleChange('name')}
              required
              fullWidth
            />
            <Box display="flex" gap={2}>
              <TextField
                label="Subject Code"
                value={formData.code}
                onChange={handleChange('code')}
                fullWidth
              />
              <FormControl fullWidth>
                <InputLabel>Department</InputLabel>
                <Select
                  value={formData.department}
                  onChange={(e) => setFormData((prev) => ({ ...prev, department: e.target.value }))}
                  label="Department"
                >
                  <MenuItem value="">None</MenuItem>
                  <MenuItem value="Sciences">Sciences</MenuItem>
                  <MenuItem value="Arts">Arts</MenuItem>
                  <MenuItem value="Languages">Languages</MenuItem>
                  <MenuItem value="Mathematics">Mathematics</MenuItem>
                  <MenuItem value="Humanities">Humanities</MenuItem>
                  <MenuItem value="Technical">Technical</MenuItem>
                </Select>
              </FormControl>
            </Box>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.is_elective}
                  onChange={(e) => setFormData((prev) => ({ ...prev, is_elective: e.target.checked }))}
                />
              }
              label="Elective Subject"
            />
            <Box display="flex" gap={2} justifyContent="flex-end">
              <Button onClick={() => navigate('/academic/subjects')}>Cancel</Button>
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
    </Box>
  );
};

export default SubjectFormPage;
