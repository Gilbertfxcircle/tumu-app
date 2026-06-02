import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Button,
  Chip,
  IconButton,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import PageHeader from '../../components/common/PageHeader';
import DataTable, { type Column } from '../../components/common/DataTable';
import payrollService from '../../services/payrollService';
import type { PayrollRun } from '../../types';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const PayrollRunPage: React.FC = () => {
  const [runs, setRuns] = useState<PayrollRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [total, setTotal] = useState(0);

  const fetchRuns = useCallback(async () => {
    setLoading(true);
    try {
      const response = await payrollService.getPayrollRuns({
        page,
        page_size: limit,
      });
      setRuns(response.items);
      setTotal(response.total);
    } catch {
      // Handle error silently
    } finally {
      setLoading(false);
    }
  }, [page, limit]);

  useEffect(() => {
    fetchRuns();
  }, [fetchRuns]);

  const handleCreateRun = async () => {
    const now = new Date();
    try {
      await payrollService.createPayrollRun({
        month: now.getMonth() + 1,
        year: now.getFullYear(),
      });
      fetchRuns();
    } catch {
      // Handle error
    }
  };

  const handleProcess = async (id: string) => {
    try {
      await payrollService.processPayrollRun(id);
      fetchRuns();
    } catch {
      // Handle error
    }
  };

  const columns: Column<PayrollRun>[] = [
    {
      accessor: 'month',
      header: 'Month',
      render: (row) => MONTHS[row.month - 1] || String(row.month),
    },
    { accessor: 'year', header: 'Year' },
    {
      accessor: 'totalAmount',
      header: 'Total Amount',
      render: (row) => row.totalAmount ? `UGX ${row.totalAmount.toLocaleString()}` : '-',
    },
    {
      accessor: 'status',
      header: 'Status',
      render: (row) => (
        <Chip
          label={row.status}
          size="small"
          color={row.status === 'processed' ? 'success' : 'warning'}
          variant="outlined"
        />
      ),
    },
    {
      accessor: 'id',
      header: 'Actions',
      render: (row) => (
        <Box>
          {row.status === 'draft' && (
            <IconButton
              size="small"
              color="primary"
              onClick={(e) => { e.stopPropagation(); handleProcess(row.id); }}
              title="Process Payroll"
            >
              <PlayArrowIcon fontSize="small" />
            </IconButton>
          )}
        </Box>
      ),
    },
  ];

  return (
    <Box>
      <PageHeader
        title="Payroll Runs"
        subtitle={`${total} payroll runs`}
        breadcrumbs={[{ label: 'Dashboard', path: '/' }, { label: 'Payroll Runs' }]}
        actions={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreateRun}
          >
            New Payroll Run
          </Button>
        }
      />

      <DataTable<PayrollRun>
        columns={columns}
        data={runs}
        loading={loading}
        pagination={{ page, limit, total }}
        onPageChange={setPage}
        onRowsPerPageChange={(newLimit) => { setLimit(newLimit); setPage(1); }}
      />
    </Box>
  );
};

export default PayrollRunPage;
