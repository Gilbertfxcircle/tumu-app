import React, { useState, useEffect } from 'react';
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
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PageHeader from '../../components/common/PageHeader';
import DataTable, { type Column } from '../../components/common/DataTable';
import financeService from '../../services/financeService';
import type { Invoice, Payment } from '../../types';

const InvoiceDetailPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadInvoiceData(id);
    }
  }, [id]);

  const loadInvoiceData = async (invoiceId: string) => {
    setLoading(true);
    try {
      const invoiceData = await financeService.getInvoice(invoiceId);
      setInvoice(invoiceData);

      // Load payments for this student
      const paymentResponse = await financeService.getPayments({
        student_id: invoiceData.studentId,
        limit: 50,
      });
      setPayments(paymentResponse.data);
    } catch {
      // Handle error
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return 'success';
      case 'partial': return 'warning';
      case 'unpaid': return 'error';
      case 'overdue': return 'error';
      default: return 'default';
    }
  };

  const paymentColumns: Column<Payment>[] = [
    { accessor: 'transactionRef', header: 'Reference' },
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
          color={row.status === 'completed' ? 'success' : 'warning'}
          variant="outlined"
        />
      ),
    },
  ];

  if (loading || !invoice) {
    return (
      <Box>
        <PageHeader
          title="Invoice Details"
          subtitle="Loading..."
          breadcrumbs={[
            { label: 'Dashboard', path: '/' },
            { label: 'Finance', path: '/finance' },
            { label: 'Invoices', path: '/finance/invoices' },
            { label: 'Details' },
          ]}
        />
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader
        title="Invoice Details"
        subtitle={`Invoice for student ${invoice.studentId}`}
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Finance', path: '/finance' },
          { label: 'Invoices', path: '/finance/invoices' },
          { label: 'Details' },
        ]}
        actions={
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/finance/invoices')}
          >
            Back to Invoices
          </Button>
        }
      />

      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="caption" color="text.secondary">Student ID</Typography>
            <Typography variant="body1">{invoice.studentId}</Typography>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="caption" color="text.secondary">Term</Typography>
            <Typography variant="body1">{invoice.term || 'N/A'}</Typography>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="caption" color="text.secondary">Year</Typography>
            <Typography variant="body1">{invoice.year || 'N/A'}</Typography>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Typography variant="caption" color="text.secondary">Status</Typography>
            <Box>
              <Chip
                label={invoice.status}
                size="small"
                color={getStatusColor(invoice.status) as 'success' | 'warning' | 'error' | 'default'}
              />
            </Box>
          </Grid>
          <Grid item xs={12}>
            <Divider />
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography variant="caption" color="text.secondary">Total Amount</Typography>
            <Typography variant="h6">{invoice.totalAmount.toLocaleString()}</Typography>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography variant="caption" color="text.secondary">Paid Amount</Typography>
            <Typography variant="h6" color="success.main">{invoice.paidAmount.toLocaleString()}</Typography>
          </Grid>
          <Grid item xs={12} sm={4}>
            <Typography variant="caption" color="text.secondary">Balance</Typography>
            <Typography variant="h6" color="error.main">{invoice.balance.toLocaleString()}</Typography>
          </Grid>
          <Grid item xs={12} sm={6}>
            <Typography variant="caption" color="text.secondary">Due Date</Typography>
            <Typography variant="body1">{invoice.dueDate || 'Not set'}</Typography>
          </Grid>
        </Grid>
      </Paper>

      <Typography variant="h6" sx={{ mb: 2 }}>Payment History</Typography>
      <DataTable<Payment>
        columns={paymentColumns}
        data={payments}
        loading={false}
        pagination={{ page: 1, limit: 50, total: payments.length }}
        onPageChange={() => {}}
        onRowsPerPageChange={() => {}}
      />
    </Box>
  );
};

export default InvoiceDetailPage;
