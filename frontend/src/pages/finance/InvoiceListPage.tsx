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
import type { Invoice } from '../../types';

const InvoiceListPage: React.FC = () => {
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [total, setTotal] = useState(0);
  const [studentFilter, setStudentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [termFilter, setTermFilter] = useState('');

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    try {
      const response = await financeService.getInvoices({
        page,
        limit,
        student_id: studentFilter || undefined,
        status: statusFilter || undefined,
        term: termFilter || undefined,
      });
      setInvoices(response.data);
      setTotal(response.total);
    } catch {
      // Handle error silently
    } finally {
      setLoading(false);
    }
  }, [page, limit, studentFilter, statusFilter, termFilter]);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'success';
      case 'partial': return 'warning';
      case 'unpaid': return 'error';
      case 'overdue': return 'error';
      default: return 'default';
    }
  };

  const columns: Column<Invoice>[] = [
    { accessor: 'studentId', header: 'Student ID' },
    { accessor: 'term', header: 'Term' },
    { accessor: 'year', header: 'Year' },
    {
      accessor: 'totalAmount',
      header: 'Total',
      render: (row) => `${row.totalAmount.toLocaleString()}`,
    },
    {
      accessor: 'paidAmount',
      header: 'Paid',
      render: (row) => `${row.paidAmount.toLocaleString()}`,
    },
    {
      accessor: 'balance',
      header: 'Balance',
      render: (row) => `${row.balance.toLocaleString()}`,
    },
    { accessor: 'dueDate', header: 'Due Date' },
    {
      accessor: 'status',
      header: 'Status',
      render: (row) => (
        <Chip
          label={row.status}
          size="small"
          color={getStatusColor(row.status) as 'success' | 'warning' | 'error' | 'default'}
          variant="outlined"
        />
      ),
    },
    {
      accessor: 'id',
      header: 'Actions',
      render: (row) => (
        <Box>
          <IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate(`/finance/invoices/${row.id}`); }}>
            <VisibilityIcon fontSize="small" />
          </IconButton>
        </Box>
      ),
    },
  ];

  return (
    <Box>
      <PageHeader
        title="Invoices"
        subtitle={`${total} invoices`}
        breadcrumbs={[{ label: 'Dashboard', path: '/' }, { label: 'Finance', path: '/finance' }, { label: 'Invoices' }]}
        actions={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/finance/invoices/new')}
          >
            Create Invoice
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
            <MenuItem value="paid">Paid</MenuItem>
            <MenuItem value="unpaid">Unpaid</MenuItem>
            <MenuItem value="partial">Partial</MenuItem>
            <MenuItem value="overdue">Overdue</MenuItem>
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth: 150 }} size="small">
          <InputLabel>Term</InputLabel>
          <Select value={termFilter} onChange={(e) => { setTermFilter(e.target.value); setPage(1); }} label="Term">
            <MenuItem value="">All Terms</MenuItem>
            <MenuItem value="Term 1">Term 1</MenuItem>
            <MenuItem value="Term 2">Term 2</MenuItem>
            <MenuItem value="Term 3">Term 3</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Data Table */}
      <DataTable<Invoice>
        columns={columns}
        data={invoices}
        loading={loading}
        pagination={{ page, limit, total }}
        onPageChange={setPage}
        onRowsPerPageChange={(newLimit) => { setLimit(newLimit); setPage(1); }}
        onRowClick={(row) => navigate(`/finance/invoices/${row.id}`)}
      />
    </Box>
  );
};

export default InvoiceListPage;
