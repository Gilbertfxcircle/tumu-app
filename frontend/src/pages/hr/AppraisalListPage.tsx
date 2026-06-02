import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import PageHeader from '../../components/common/PageHeader';
import DataTable, { type Column } from '../../components/common/DataTable';
import hrService from '../../services/hrService';
import type { StaffAppraisal } from '../../types';

const AppraisalListPage: React.FC = () => {
  const [appraisals, setAppraisals] = useState<StaffAppraisal[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchAppraisals = useCallback(async () => {
    setLoading(true);
    try {
      const response = await hrService.getAppraisals({
        page,
        page_size: limit,
        status: statusFilter || undefined,
      });
      setAppraisals(response.items);
      setTotal(response.total);
    } catch {
      // Handle error silently
    } finally {
      setLoading(false);
    }
  }, [page, limit, statusFilter]);

  useEffect(() => {
    fetchAppraisals();
  }, [fetchAppraisals]);

  const columns: Column<StaffAppraisal>[] = [
    { accessor: 'staffId', header: 'Staff ID' },
    { accessor: 'period', header: 'Period' },
    {
      accessor: 'score',
      header: 'Score',
      render: (row) => row.score !== null ? `${row.score}` : '-',
    },
    {
      accessor: 'status',
      header: 'Status',
      render: (row) => (
        <Chip
          label={row.status}
          size="small"
          color={row.status === 'completed' ? 'success' : 'default'}
          variant="outlined"
        />
      ),
    },
    { accessor: 'createdAt', header: 'Date' },
  ];

  return (
    <Box>
      <PageHeader
        title="Staff Appraisals"
        subtitle={`${total} appraisals`}
        breadcrumbs={[{ label: 'Dashboard', path: '/' }, { label: 'Appraisals' }]}
      />

      <Box display="flex" gap={2} sx={{ mb: 3 }} flexWrap="wrap">
        <FormControl sx={{ minWidth: 150 }} size="small">
          <InputLabel>Status</InputLabel>
          <Select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            label="Status"
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value="draft">Draft</MenuItem>
            <MenuItem value="in_progress">In Progress</MenuItem>
            <MenuItem value="completed">Completed</MenuItem>
          </Select>
        </FormControl>
      </Box>

      <DataTable<StaffAppraisal>
        columns={columns}
        data={appraisals}
        loading={loading}
        pagination={{ page, limit, total }}
        onPageChange={setPage}
        onRowsPerPageChange={(newLimit) => { setLimit(newLimit); setPage(1); }}
      />
    </Box>
  );
};

export default AppraisalListPage;
