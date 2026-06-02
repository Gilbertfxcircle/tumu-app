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
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import PageHeader from '../../components/common/PageHeader';
import financeService from '../../services/financeService';

const FeeStructureFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState({
    fee_type: '',
    class_id: '',
    term: '',
    year: '',
    amount: '',
    description: '',
    school_id: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit && id) {
      loadFeeStructure(id);
    }
  }, [id, isEdit]);

  const loadFeeStructure = async (feeStructureId: string) => {
    try {
      const data = await financeService.getFeeStructure(feeStructureId);
      setFormData({
        fee_type: data.feeType || '',
        class_id: data.classId || '',
        term: data.term || '',
        year: data.year ? String(data.year) : '',
        amount: data.amount ? String(data.amount) : '',
        description: data.description || '',
        school_id: data.schoolId || '',
      });
    } catch {
      // Handle error
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        fee_type: formData.fee_type,
        class_id: formData.class_id || undefined,
        term: formData.term || undefined,
        year: formData.year ? parseInt(formData.year) : undefined,
        amount: parseFloat(formData.amount),
        description: formData.description || undefined,
        school_id: formData.school_id || undefined,
      };

      if (isEdit && id) {
        await financeService.updateFeeStructure(id, payload);
      } else {
        await financeService.createFeeStructure(payload);
      }
      navigate('/finance/fee-structures');
    } catch {
      // Handle error
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <PageHeader
        title={isEdit ? 'Edit Fee Structure' : 'New Fee Structure'}
        subtitle={isEdit ? 'Update fee structure details' : 'Create a new fee structure'}
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Finance', path: '/finance' },
          { label: 'Fee Structures', path: '/finance/fee-structures' },
          { label: isEdit ? 'Edit' : 'New' },
        ]}
      />

      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Fee Type</InputLabel>
                <Select
                  value={formData.fee_type}
                  onChange={(e) => handleChange('fee_type', e.target.value)}
                  label="Fee Type"
                  required
                >
                  <MenuItem value="tuition">Tuition</MenuItem>
                  <MenuItem value="boarding">Boarding</MenuItem>
                  <MenuItem value="transport">Transport</MenuItem>
                  <MenuItem value="uniform">Uniform</MenuItem>
                  <MenuItem value="books">Books</MenuItem>
                  <MenuItem value="examination">Examination</MenuItem>
                  <MenuItem value="other">Other</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Class ID"
                value={formData.class_id}
                onChange={(e) => handleChange('class_id', e.target.value)}
                placeholder="Optional class filter"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Term</InputLabel>
                <Select
                  value={formData.term}
                  onChange={(e) => handleChange('term', e.target.value)}
                  label="Term"
                >
                  <MenuItem value="">None</MenuItem>
                  <MenuItem value="Term 1">Term 1</MenuItem>
                  <MenuItem value="Term 2">Term 2</MenuItem>
                  <MenuItem value="Term 3">Term 3</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Year"
                type="number"
                value={formData.year}
                onChange={(e) => handleChange('year', e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Amount"
                type="number"
                value={formData.amount}
                onChange={(e) => handleChange('amount', e.target.value)}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                multiline
                rows={3}
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
              />
            </Grid>
            <Grid item xs={12}>
              <Box display="flex" gap={2} justifyContent="flex-end">
                <Button variant="outlined" onClick={() => navigate('/finance/fee-structures')}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={<SaveIcon />}
                  disabled={loading}
                >
                  {isEdit ? 'Update' : 'Create'} Fee Structure
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  );
};

export default FeeStructureFormPage;
