import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Chip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import PageHeader from '../../components/common/PageHeader';
import DataTable, { type Column } from '../../components/common/DataTable';
import libraryService from '../../services/libraryService';
import type { Borrowing } from '../../types';

const STATUS_OPTIONS = [
  { value: 'borrowed', label: 'Borrowed' },
  { value: 'returned', label: 'Returned' },
  { value: 'overdue', label: 'Overdue' },
];

const BORROWER_TYPE_OPTIONS = [
  { value: 'student', label: 'Student' },
  { value: 'staff', label: 'Staff' },
];

const BorrowingListPage: React.FC = () => {
  const navigate = useNavigate();
  const [borrowings, setBorrowings] = useState<Borrowing[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [borrowerTypeFilter, setBorrowerTypeFilter] = useState('');

  const fetchBorrowings = useCallback(async () => {
    setLoading(true);
    try {
      const response = await libraryService.getBorrowings({
        page,
        page_size: limit,
        status: statusFilter || undefined,
        borrower_type: borrowerTypeFilter || undefined,
      });
      setBorrowings(response.items);
      setTotal(response.total);
    } catch {
      // Handle error silently
    } finally {
      setLoading(false);
    }
  }, [page, limit, statusFilter, borrowerTypeFilter]);

  useEffect(() => {
    fetchBorrowings();
  }, [fetchBorrowings]);

  const handleReturn = async (borrowingId: string) => {
    try {
      await libraryService.returnBook(borrowingId);
      fetchBorrowings();
    } catch {
      // Handle error
    }
  };

  const isOverdue = (row: Borrowing): boolean => {
    if (row.status !== 'borrowed') return false;
    return new Date(row.dueDate) < new Date();
  };

  const columns: Column<Borrowing>[] = [
    { accessor: 'bookId', header: 'Book ID' },
    { accessor: 'borrowerId', header: 'Borrower ID' },
    {
      accessor: 'borrowerType',
      header: 'Type',
      render: (row) => (
        <Chip
          label={row.borrowerType}
          size="small"
          color={row.borrowerType === 'student' ? 'primary' : 'secondary'}
          variant="outlined"
        />
      ),
    },
    { accessor: 'borrowDate', header: 'Borrow Date' },
    { accessor: 'dueDate', header: 'Due Date' },
    {
      accessor: 'status',
      header: 'Status',
      render: (row) => {
        const overdue = isOverdue(row);
        return (
          <Chip
            label={overdue ? 'Overdue' : row.status}
            size="small"
            color={row.status === 'returned' ? 'success' : overdue ? 'error' : 'warning'}
            variant="outlined"
          />
        );
      },
    },
    {
      accessor: 'fineAmount',
      header: 'Fine',
      render: (row) => row.fineAmount ? `${row.fineAmount}` : '-',
    },
    {
      accessor: 'id',
      header: 'Actions',
      render: (row) => (
        <Box>
          {row.status === 'borrowed' && (
            <Button
              size="small"
              variant="outlined"
              color="primary"
              onClick={(e) => { e.stopPropagation(); handleReturn(row.id); }}
            >
              Return
            </Button>
          )}
        </Box>
      ),
    },
  ];

  return (
    <Box>
      <PageHeader
        title="Borrowings"
        subtitle={`${total} borrowing records`}
        breadcrumbs={[{ label: 'Dashboard', path: '/' }, { label: 'Library' }, { label: 'Borrowings' }]}
        actions={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/library/issue')}
          >
            Issue Book
          </Button>
        }
      />

      {/* Filters */}
      <Box display="flex" gap={2} sx={{ mb: 3 }} flexWrap="wrap">
        <FormControl sx={{ minWidth: 150 }} size="small">
          <InputLabel>Status</InputLabel>
          <Select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} label="Status">
            <MenuItem value="">All Status</MenuItem>
            {STATUS_OPTIONS.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth: 150 }} size="small">
          <InputLabel>Borrower Type</InputLabel>
          <Select value={borrowerTypeFilter} onChange={(e) => { setBorrowerTypeFilter(e.target.value); setPage(1); }} label="Borrower Type">
            <MenuItem value="">All Types</MenuItem>
            {BORROWER_TYPE_OPTIONS.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {/* Data Table */}
      <DataTable<Borrowing>
        columns={columns}
        data={borrowings}
        loading={loading}
        pagination={{ page, limit, total }}
        onPageChange={setPage}
        onRowsPerPageChange={(newLimit) => { setLimit(newLimit); setPage(1); }}
      />
    </Box>
  );
};

export default BorrowingListPage;
