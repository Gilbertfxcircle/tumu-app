import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Button,
  Paper,
  Typography,
  Grid,
  Chip,
  Divider,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PageHeader from '../../components/common/PageHeader';
import DataTable, { type Column } from '../../components/common/DataTable';
import libraryService from '../../services/libraryService';
import type { Book, Borrowing } from '../../types';

const BookDetailPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [book, setBook] = useState<Book | null>(null);
  const [borrowings, setBorrowings] = useState<Borrowing[]>([]);
  const [loading, setLoading] = useState(true);
  const [borrowingsLoading, setBorrowingsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    libraryService.getBook(id).then((data) => {
      setBook(data);
    }).catch(() => {
      // Handle error
    }).finally(() => {
      setLoading(false);
    });
  }, [id]);

  const fetchBorrowings = useCallback(async () => {
    if (!id) return;
    setBorrowingsLoading(true);
    try {
      const response = await libraryService.getBorrowings({
        page,
        page_size: limit,
        book_id: id,
      });
      setBorrowings(response.data);
      setTotal(response.total);
    } catch {
      // Handle error
    } finally {
      setBorrowingsLoading(false);
    }
  }, [id, page, limit]);

  useEffect(() => {
    fetchBorrowings();
  }, [fetchBorrowings]);

  if (loading || !book) {
    return <Typography>Loading...</Typography>;
  }

  const borrowingColumns: Column<Borrowing>[] = [
    { accessor: 'borrowerId', header: 'Borrower ID' },
    { accessor: 'borrowerType', header: 'Type' },
    { accessor: 'borrowDate', header: 'Borrow Date' },
    { accessor: 'dueDate', header: 'Due Date' },
    { accessor: 'returnDate', header: 'Return Date', render: (row) => row.returnDate || '-' },
    {
      accessor: 'status',
      header: 'Status',
      render: (row) => (
        <Chip
          label={row.status}
          size="small"
          color={row.status === 'returned' ? 'success' : row.status === 'borrowed' ? 'warning' : 'default'}
          variant="outlined"
        />
      ),
    },
    {
      accessor: 'fineAmount',
      header: 'Fine',
      render: (row) => row.fineAmount ? `${row.fineAmount}` : '-',
    },
  ];

  return (
    <Box>
      <PageHeader
        title={book.title}
        subtitle={`by ${book.author || 'Unknown Author'}`}
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Library', path: '/library/books' },
          { label: book.title },
        ]}
        actions={
          <Box display="flex" gap={1}>
            <Button
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              onClick={() => navigate('/library/books')}
            >
              Back
            </Button>
            <Button
              variant="contained"
              startIcon={<EditIcon />}
              onClick={() => navigate(`/library/books/${id}/edit`)}
            >
              Edit
            </Button>
          </Box>
        }
      />

      <Paper sx={{ p: 3, mt: 2 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">Title</Typography>
            <Typography variant="body1">{book.title}</Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">Author</Typography>
            <Typography variant="body1">{book.author || '-'}</Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" color="text.secondary">ISBN</Typography>
            <Typography variant="body1">{book.isbn || '-'}</Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" color="text.secondary">Category</Typography>
            <Typography variant="body1">{book.category || '-'}</Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" color="text.secondary">Publisher</Typography>
            <Typography variant="body1">{book.publisher || '-'}</Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" color="text.secondary">Year Published</Typography>
            <Typography variant="body1">{book.yearPublished || '-'}</Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" color="text.secondary">Total Copies</Typography>
            <Typography variant="body1">{book.totalCopies}</Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" color="text.secondary">Available Copies</Typography>
            <Chip
              label={`${book.availableCopies} available`}
              color={book.availableCopies > 0 ? 'success' : 'error'}
              size="small"
            />
          </Grid>
        </Grid>
      </Paper>

      <Divider sx={{ my: 3 }} />

      <Typography variant="h6" sx={{ mb: 2 }}>Borrowing History</Typography>

      <DataTable<Borrowing>
        columns={borrowingColumns}
        data={borrowings}
        loading={borrowingsLoading}
        pagination={{ page, limit, total }}
        onPageChange={setPage}
        onRowsPerPageChange={() => {}}
      />
    </Box>
  );
};

export default BookDetailPage;
