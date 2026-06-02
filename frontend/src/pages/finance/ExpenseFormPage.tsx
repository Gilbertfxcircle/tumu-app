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

const ExpenseFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState({
    category: '',
    description: '',
    amount: '',
    date: '',
    receipt_url: '',
    school_id: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit && id) {
      loadExpense(id);
    }
  }, [id, isEdit]);

  const loadExpense = async (expenseId: string) => {
    try {
      const data = await financeService.getExpense(expenseId);
      setFormData({
        category: data.category || '',
        description: data.description || '',
        amount: data.amount ? String(data.amount) : '',
        date: data.date || '',
        receipt_url: data.receiptUrl || '',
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
        category: formData.category || undefined,
        description: formData.description || undefined,
        amount: parseFloat(formData.amount),
        date: formData.date || undefined,
        receipt_url: formData.receipt_url || undefined,
        school_id: formData.school_id || undefined,
      };

      if (isEdit && id) {
        await financeService.updateExpense(id, payload);
      } else {
        await financeService.createExpense(payload);
      }
      navigate('/finance/expenses');
    } catch {
      // Handle error
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <PageHeader
        title={isEdit ? 'Edit Expense' : 'Record Expense'}
        subtitle={isEdit ? 'Update expense details' : 'Record a new expense'}
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Finance', path: '/finance' },
          { label: 'Expenses', path: '/finance/expenses' },
          { label: isEdit ? 'Edit' : 'New' },
        ]}
      />

      <Paper sx={{ p: 3 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select
                  value={formData.category}
                  onChange={(e) => handleChange('category', e.target.value)}
                  label="Category"
                  required
                >
                  <MenuItem value="salaries">Salaries</MenuItem>
                  <MenuItem value="utilities">Utilities</MenuItem>
                  <MenuItem value="maintenance">Maintenance</MenuItem>
                  <MenuItem value="supplies">Supplies</MenuItem>
                  <MenuItem value="transport">Transport</MenuItem>
                  <MenuItem value="food">Food</MenuItem>
                  <MenuItem value="other">Other</MenuItem>
                </Select>
              </FormControl>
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
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Date"
                type="date"
                value={formData.date}
                onChange={(e) => handleChange('date', e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Receipt URL"
                value={formData.receipt_url}
                onChange={(e) => handleChange('receipt_url', e.target.value)}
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
                <Button variant="outlined" onClick={() => navigate('/finance/expenses')}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={<SaveIcon />}
                  disabled={loading}
                >
                  {isEdit ? 'Update' : 'Record'} Expense
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  );
};

export default ExpenseFormPage;
