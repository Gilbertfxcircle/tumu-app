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
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import PageHeader from '../../components/common/PageHeader';
import disciplineService from '../../services/disciplineService';

const DisciplineFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;

  const [studentId, setStudentId] = useState('');
  const [incidentDate, setIncidentDate] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState('');
  const [actionTaken, setActionTaken] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      loadCase();
    }
  }, [id]);

  const loadCase = async () => {
    if (!id) return;
    try {
      const caseData = await disciplineService.getCase(id);
      setStudentId(caseData.studentId);
      setIncidentDate(caseData.incidentDate || '');
      setCategory(caseData.category || '');
      setDescription(caseData.description || '');
      setSeverity(caseData.severity || '');
      setActionTaken(caseData.actionTaken || '');
    } catch {
      // Handle error
    }
  };

  const handleSubmit = async () => {
    if (!studentId) return;
    setLoading(true);
    try {
      const data = {
        student_id: studentId,
        incident_date: incidentDate || undefined,
        category: category || undefined,
        description: description || undefined,
        severity: severity || undefined,
        action_taken: actionTaken || undefined,
      };

      if (isEdit && id) {
        await disciplineService.updateCase(id, data);
      } else {
        await disciplineService.createCase(data);
      }
      navigate('/discipline');
    } catch {
      // Handle error
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <PageHeader
        title={isEdit ? 'Edit Discipline Case' : 'Record Discipline Case'}
        subtitle={isEdit ? 'Update case details' : 'Record a new discipline case'}
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Discipline', path: '/discipline' },
          { label: isEdit ? 'Edit' : 'New' },
        ]}
      />

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Case Details
        </Typography>

        <Box display="flex" flexDirection="column" gap={2}>
          <TextField
            label="Student ID"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            fullWidth
            required
            disabled={isEdit}
          />
          <TextField
            label="Incident Date"
            type="date"
            value={incidentDate}
            onChange={(e) => setIncidentDate(e.target.value)}
            fullWidth
            InputLabelProps={{ shrink: true }}
          />
          <Box display="flex" gap={2}>
            <FormControl fullWidth>
              <InputLabel>Category</InputLabel>
              <Select value={category} onChange={(e) => setCategory(e.target.value)} label="Category">
                <MenuItem value="bullying">Bullying</MenuItem>
                <MenuItem value="cheating">Cheating</MenuItem>
                <MenuItem value="misconduct">Misconduct</MenuItem>
                <MenuItem value="truancy">Truancy</MenuItem>
                <MenuItem value="fighting">Fighting</MenuItem>
                <MenuItem value="other">Other</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Severity</InputLabel>
              <Select value={severity} onChange={(e) => setSeverity(e.target.value)} label="Severity">
                <MenuItem value="low">Low</MenuItem>
                <MenuItem value="medium">Medium</MenuItem>
                <MenuItem value="high">High</MenuItem>
              </Select>
            </FormControl>
          </Box>
          <TextField
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            fullWidth
            multiline
            rows={4}
          />
          <TextField
            label="Action Taken"
            value={actionTaken}
            onChange={(e) => setActionTaken(e.target.value)}
            fullWidth
            multiline
            rows={2}
          />
          <Box display="flex" gap={2}>
            <Button
              variant="contained"
              startIcon={<SaveIcon />}
              onClick={handleSubmit}
              disabled={loading || !studentId}
            >
              {isEdit ? 'Update' : 'Record'} Case
            </Button>
            <Button
              variant="outlined"
              onClick={() => navigate('/discipline')}
            >
              Cancel
            </Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default DisciplineFormPage;
