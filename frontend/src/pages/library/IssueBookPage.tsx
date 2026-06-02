import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  TextField,
  MenuItem,
  Grid,
  Paper,
  Typography,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PageHeader from '../../components/common/PageHeader';
import libraryService from '../../services/libraryService';

const IssueBookPage: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    book_id: '',
    borrower_id: '',
    borrower_type: 'student',
    borrow_date: new Date().toISOString().split('T')[0],
    due_date: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      await libraryService.issueBook({
        book_id: formData.book_id,
        borrower_id: formData.borrower_id,
        borrower_type: formData.borrower_type,
        borrow_date: formData.borrow_date,
        due_date: formData.due_date,
      });
      navigate('/library/borrowings');
    } catch (err: unknown) {
      const apiError = err as { response?: { data?: { detail?: string } } };
      setError(apiError?.response?.data?.detail || 'Failed to issue book');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box>
      <PageHeader
        title="Issue Book"
        subtitle="Issue a book to a student or staff member"
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Library', path: '/library/borrowings' },
          { label: 'Issue Book' },
        ]}
        actions={
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/library/borrowings')}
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
                label="Book ID"
                value={formData.book_id}
                onChange={handleChange('book_id')}
                fullWidth
                required
                helperText="Enter the ID of the book to issue"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                label="Borrower Type"
                value={formData.borrower_type}
                onChange={handleChange('borrower_type')}
                fullWidth
                required
                select
              >
                <MenuItem value="student">Student</MenuItem>
                <MenuItem value="staff">Staff</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                label="Borrower ID"
                value={formData.borrower_id}
                onChange={handleChange('borrower_id')}
                fullWidth
                required
                helperText="Enter the student or staff ID"
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                label="Borrow Date"
                value={formData.borrow_date}
                onChange={handleChange('borrow_date')}
                fullWidth
                required
                type="date"
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                label="Due Date"
                value={formData.due_date}
                onChange={handleChange('due_date')}
                fullWidth
                required
                type="date"
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            {error && (
              <Grid item xs={12}>
                <Typography color="error">{error}</Typography>
              </Grid>
            )}

            <Grid item xs={12}>
              <Box display="flex" gap={2} justifyContent="flex-end">
                <Button
                  variant="outlined"
                  onClick={() => navigate('/library/borrowings')}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={<SaveIcon />}
                  disabled={saving}
                >
                  {saving ? 'Issuing...' : 'Issue Book'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  );
};

export default IssueBookPage;
