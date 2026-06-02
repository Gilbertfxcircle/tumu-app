import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Button,
  Paper,
  Typography,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Alert,
  Snackbar,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PageHeader from '../../components/common/PageHeader';
import examinationService from '../../services/examinationService';
import type { Examination } from '../../types';

interface MarksRow {
  student_id: string;
  student_name: string;
  subject_id: string;
  marks: string;
  grade: string;
  remarks: string;
}

const MarksEntryPage: React.FC = () => {
  const navigate = useNavigate();
  const { id: examId } = useParams<{ id: string }>();
  const [exam, setExam] = useState<Examination | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [rows, setRows] = useState<MarksRow[]>([]);
  const [subjectId, setSubjectId] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (examId) {
      fetchExam(examId);
    }
  }, [examId]);

  const fetchExam = async (id: string) => {
    setLoading(true);
    try {
      const data = await examinationService.getExam(id);
      setExam(data);
      // Initialize with sample rows - in real app, fetch students from the class
      setRows([
        { student_id: '', student_name: '', subject_id: '', marks: '', grade: '', remarks: '' },
      ]);
    } catch {
      // Handle error
    } finally {
      setLoading(false);
    }
  };

  const handleRowChange = (index: number, field: keyof MarksRow, value: string) => {
    setRows((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      { student_id: '', student_name: '', subject_id: subjectId, marks: '', grade: '', remarks: '' },
    ]);
  };

  const removeRow = (index: number) => {
    setRows((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!examId) return;

    const validRows = rows.filter((row) => row.student_id && row.marks);
    if (validRows.length === 0) {
      setErrorMessage('Please enter at least one result with student ID and marks');
      return;
    }

    setSaving(true);
    try {
      const results = validRows.map((row) => ({
        student_id: row.student_id,
        subject_id: row.subject_id || subjectId,
        marks: parseFloat(row.marks),
        grade: row.grade || undefined,
        remarks: row.remarks || undefined,
      }));

      await examinationService.submitResults(examId, results);
      setSuccessMessage('Marks submitted successfully');
    } catch {
      setErrorMessage('Failed to submit marks');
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
        title="Marks Entry"
        subtitle={exam ? `${exam.name} - ${exam.term} ${exam.year}` : 'Enter marks'}
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Examinations', path: '/exams' },
          { label: exam?.name || 'Exam', path: `/exams/${examId}` },
          { label: 'Marks Entry' },
        ]}
        actions={
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate(`/exams/${examId}`)}
          >
            Back
          </Button>
        }
      />

      {/* Subject Selection */}
      <Paper sx={{ p: 3, mt: 2, mb: 2 }}>
        <Box display="flex" gap={2} alignItems="center">
          <TextField
            label="Subject ID"
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            size="small"
            sx={{ minWidth: 250 }}
            placeholder="Enter subject ID for marks entry"
          />
        </Box>
      </Paper>

      {/* Marks Entry Table */}
      <Paper sx={{ p: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6">Student Marks</Typography>
          <Button variant="outlined" size="small" onClick={addRow}>
            Add Row
          </Button>
        </Box>

        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Student ID</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Student Name</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Marks</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Grade</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Remarks</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <TextField
                      size="small"
                      value={row.student_id}
                      onChange={(e) => handleRowChange(index, 'student_id', e.target.value)}
                      placeholder="Student ID"
                      sx={{ minWidth: 150 }}
                    />
                  </TableCell>
                  <TableCell>
                    <TextField
                      size="small"
                      value={row.student_name}
                      onChange={(e) => handleRowChange(index, 'student_name', e.target.value)}
                      placeholder="Student Name"
                      sx={{ minWidth: 150 }}
                    />
                  </TableCell>
                  <TableCell>
                    <TextField
                      size="small"
                      type="number"
                      value={row.marks}
                      onChange={(e) => handleRowChange(index, 'marks', e.target.value)}
                      placeholder="0"
                      sx={{ width: 80 }}
                    />
                  </TableCell>
                  <TableCell>
                    <TextField
                      size="small"
                      value={row.grade}
                      onChange={(e) => handleRowChange(index, 'grade', e.target.value)}
                      placeholder="A"
                      sx={{ width: 60 }}
                    />
                  </TableCell>
                  <TableCell>
                    <TextField
                      size="small"
                      value={row.remarks}
                      onChange={(e) => handleRowChange(index, 'remarks', e.target.value)}
                      placeholder="Remarks"
                      sx={{ minWidth: 120 }}
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      size="small"
                      color="error"
                      onClick={() => removeRow(index)}
                      disabled={rows.length === 1}
                    >
                      Remove
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        <Box display="flex" justifyContent="flex-end" mt={3}>
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={handleSubmit}
            disabled={saving}
          >
            {saving ? 'Submitting...' : 'Submit Marks'}
          </Button>
        </Box>
      </Paper>

      {/* Success Snackbar */}
      <Snackbar
        open={!!successMessage}
        autoHideDuration={4000}
        onClose={() => setSuccessMessage('')}
      >
        <Alert severity="success" onClose={() => setSuccessMessage('')}>
          {successMessage}
        </Alert>
      </Snackbar>

      {/* Error Snackbar */}
      <Snackbar
        open={!!errorMessage}
        autoHideDuration={4000}
        onClose={() => setErrorMessage('')}
      >
        <Alert severity="error" onClose={() => setErrorMessage('')}>
          {errorMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default MarksEntryPage;
