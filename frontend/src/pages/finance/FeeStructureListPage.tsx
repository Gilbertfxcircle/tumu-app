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
  IconButton,
  InputAdornment,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import PageHeader from '../../components/common/PageHeader';
import DataTable, { type Column } from '../../components/common/DataTable';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import financeService from '../../services/financeService';
import type { FeeStructure } from '../../types';

const FeeStructureListPage: React.FC = () => {
  const navigate = useNavigate();
  const [feeStructures, setFeeStructures] = useState<FeeStructure[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [termFilter, setTermFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<FeeStructure | null>(null);

  const fetchFeeStructures = useCallback(async () => {
    setLoading(true);
    try {
      const response = await financeService.getFeeStructures({
        page,
        limit,
        search: search || undefined,
        term: termFilter || undefined,
        year: yearFilter ? parseInt(yearFilter) : undefined,
      });
      setFeeStructures(response.data);
      setTotal(response.total);
    } catch {
      // Handle error silently
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, termFilter, yearFilter]);

  useEffect(() => {
    fetchFeeStructures();
  }, [fetchFeeStructures]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await financeService.deleteFeeStructure(deleteTarget.id);
      setDeleteTarget(null);
      fetchFeeStructures();
    } catch {
      // Handle error
    }
  };

  const columns: Column<FeeStructure>[] = [
    { accessor: 'feeType', header: 'Fee Type' },
    { accessor: 'description', header: 'Description' },
    { accessor: 'term', header: 'Term' },
    { accessor: 'year', header: 'Year' },
    {
      accessor: 'amount',
      header: 'Amount',
      render: (row) => `${row.amount.toLocaleString()}`,
    },
    {
      accessor: 'id',
      header: 'Actions',
      render: (row) => (
        <Box>
          <IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate(`/finance/fee-structures/${row.id}/edit`); }}>
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" color="error" onClick={(e) => { e.stopPropagation(); setDeleteTarget(row); }}>
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Box>
      ),
    },
  ];

  return (
    <Box>
      <PageHeader
        title="Fee Structures"
        subtitle={`${total} fee structures configured`}
        breadcrumbs={[{ label: 'Dashboard', path: '/' }, { label: 'Finance', path: '/finance' }, { label: 'Fee Structures' }]}
        actions={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/finance/fee-structures/new')}
          >
            Add Fee Structure
          </Button>
        }
      />

      {/* Filters */}
      <Box display="flex" gap={2} sx={{ mb: 3 }} flexWrap="wrap">
        <TextField
          placeholder="Search fee structures..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          sx={{ minWidth: 250 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
        <FormControl sx={{ minWidth: 150 }} size="small">
          <InputLabel>Term</InputLabel>
          <Select value={termFilter} onChange={(e) => { setTermFilter(e.target.value); setPage(1); }} label="Term">
            <MenuItem value="">All Terms</MenuItem>
            <MenuItem value="Term 1">Term 1</MenuItem>
            <MenuItem value="Term 2">Term 2</MenuItem>
            <MenuItem value="Term 3">Term 3</MenuItem>
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth: 150 }} size="small">
          <InputLabel>Year</InputLabel>
          <Select value={yearFilter} onChange={(e) => { setYearFilter(e.target.value); setPage(1); }} label="Year">
            <MenuItem value="">All Years</MenuItem>
            <MenuItem value="2024">2024</MenuItem>
            <MenuItem value="2025">2025</MenuItem>
            <MenuItem value="2026">2026</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {/* Data Table */}
      <DataTable<FeeStructure>
        columns={columns}
        data={feeStructures}
        loading={loading}
        pagination={{ page, limit, total }}
        onPageChange={setPage}
        onRowsPerPageChange={(newLimit) => { setLimit(newLimit); setPage(1); }}
        onRowClick={(row) => navigate(`/finance/fee-structures/${row.id}/edit`)}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Fee Structure"
        message={`Are you sure you want to delete this fee structure? This action cannot be undone.`}
        confirmLabel="Delete"
        confirmColor="error"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Box>
  );
};

export default FeeStructureListPage;
