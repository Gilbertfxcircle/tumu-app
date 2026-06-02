import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Chip,
  IconButton,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import VisibilityIcon from '@mui/icons-material/Visibility';
import PageHeader from '../../components/common/PageHeader';
import DataTable, { type Column } from '../../components/common/DataTable';
import financeService from '../../services/financeService';
import type { Payment } from '../../types';

const PaymentListPage: React.FC = () => {
  const navigate = useNavigate();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [total, setTotal] = useState(0);
  const [studentFilter, setStudentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [methodFilter, setMethodFilter] = useState('');

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      const response = await financeService.getPayments({
        page,
        limit,
        student_id: studentFilter || undefined,
        status: statusFilter || undefined,
        payment_method: methodFilter || undefined,
      });
      setPayments(response.data);
      setTotal(response.total);
    } catch {
      // Handle error silently
    } finally {
      setLoading(false);
    }
  }, [page, limit, studentFilter, statusFilter, methodFilter]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const columns: Column<Payment>[] = [
    { accessor: 'transactionRef', header: 'Reference' },
    { accessor: 'studentId', header: 'Student ID' },
    {
      accessor: 'amount',
      header: 'Amount',
      render: (row) => `${row.amount.toLocaleString()}`,
    },
    { accessor: 'paymentMethod', header: 'Method' },
    { accessor: 'paymentDate', header: 'Date' },
    {
      accessor: 'status',
      header: 'Status',
      render: (row) => (
        <Chip
          label={row.status}
          size="small"
          color={row.status === 'completed' ? 'success' : row.status === 'pending' ? 'warning' : 'default'}
          variant="outlined"
        />
      ),
    },
    {
      accessor: 'id',
      header: 'Actions',
      render: (row) => (
        <Box>
          <IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate(`/finance/payments/${row.id}`); }}>
            <VisibilityIcon fontSize="small" />
          </IconButton>
        </Box>
      ),
    },
  ];

  return (
    <Box>
      <PageHeader
        title="Payments"
        subtitle={`${total} payments recorded`}
        breadcrumbs={[{ label: 'Dashboard', path: '/' }, { label: 'Finance', path: '/finance' }, { label: 'Payments' }]}
        actions={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/finance/payments/new')}
          >
            Record Payment
          </Button>
        }
      />

      {/* Filters */}
      <Box display="flex" gap={2} sx={{ mb: 3 }} flexWrap="wrap">
        <TextField
          placeholder="Filter by Student ID..."
          value={studentFilter}
          onChange={(e) => { setStudentFilter(e.target.value); setPage(1); }}
          sx={{ minWidth: 250 }}
          size="small"
        />
        <FormControl sx={{ minWidth: 150 }} size="small">
          <InputLabel>Status</InputLabel>
          <Select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} label="Status">
            <MenuItem value="">All Status</MenuItem>
            <MenuItem value="completed">Completed</MenuItem>
            <MenuItem value="pending">Pending</MenuItem>
            <MenuItem value="failed">Failed</MenuItem>
            <MenuItem value="refunded">Refunded</MenuItem>
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth: 150 }} size="small">
          <InputLabel>Method</InputLabel>
          <Select value={methodFilter} onChange={(e) => { setMethodFilter(e.target.value); setPage(1); }} label="Method">
            <MenuItem value="">All Methods</MenuItem>
            <MenuItem value="cash">Cash</MenuItem>
            <MenuItem value="bank_transfer">Bank Transfer</MenuItem>
            <MenuItem value="mobile_money">Mobile Money</MenuItem>
            <MenuItem value="cheque">Cheque</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Data Table */}
      <DataTable<Payment>
        columns={columns}
        data={payments}
        loading={loading}
        pagination={{ page, limit, total }}
        onPageChange={setPage}
        onRowsPerPageChange={(newLimit) => { setLimit(newLimit); setPage(1); }}
        onRowClick={(row) => navigate(`/finance/payments/${row.id}`)}
      />
    </Box>
  );
};

export default PaymentListPage;
