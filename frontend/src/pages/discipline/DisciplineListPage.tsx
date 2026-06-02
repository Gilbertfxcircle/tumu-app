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
  IconButton,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import PageHeader from '../../components/common/PageHeader';
import DataTable, { type Column } from '../../components/common/DataTable';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import disciplineService from '../../services/disciplineService';
import type { DisciplineCase } from '../../types';

const DisciplineListPage: React.FC = () => {
  const navigate = useNavigate();
  const [cases, setCases] = useState<DisciplineCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [total, setTotal] = useState(0);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<DisciplineCase | null>(null);

  const fetchCases = useCallback(async () => {
    setLoading(true);
    try {
      const response = await disciplineService.getCases({
        page,
        page_size: limit,
        category: categoryFilter || undefined,
        severity: severityFilter || undefined,
        status: statusFilter || undefined,
      });
      setCases(response.items);
      setTotal(response.total);
    } catch {
      // Handle error silently
    } finally {
      setLoading(false);
    }
  }, [page, limit, categoryFilter, severityFilter, statusFilter]);

  useEffect(() => {
    fetchCases();
  }, [fetchCases]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await disciplineService.deleteCase(deleteTarget.id);
      setDeleteTarget(null);
      fetchCases();
    } catch {
      // Handle error
    }
  };

  const columns: Column<DisciplineCase>[] = [
    { accessor: 'studentId', header: 'Student' },
    { accessor: 'category', header: 'Category' },
    {
      accessor: 'severity',
      header: 'Severity',
      render: (row) => (
        <Chip
          label={row.severity || 'N/A'}
          size="small"
          color={row.severity === 'high' ? 'error' : row.severity === 'medium' ? 'warning' : 'default'}
          variant="outlined"
        />
      ),
    },
    {
      accessor: 'status',
      header: 'Status',
      render: (row) => (
        <Chip
          label={row.status}
          size="small"
          color={row.status === 'resolved' ? 'success' : row.status === 'open' ? 'warning' : 'default'}
          variant="outlined"
        />
      ),
    },
    { accessor: 'incidentDate', header: 'Date' },
    {
      accessor: 'id',
      header: 'Actions',
      render: (row) => (
        <Box>
          <IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate(`/discipline/${row.id}`); }}>
            <VisibilityIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate(`/discipline/${row.id}/edit`); }}>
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
        title="Discipline Cases"
        subtitle={`${total} cases recorded`}
        breadcrumbs={[{ label: 'Dashboard', path: '/' }, { label: 'Discipline' }]}
        actions={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/discipline/new')}
          >
            Record Case
          </Button>
        }
      />

      <Box display="flex" gap={2} sx={{ mb: 3 }} flexWrap="wrap">
        <FormControl sx={{ minWidth: 150 }} size="small">
          <InputLabel>Category</InputLabel>
          <Select value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }} label="Category">
            <MenuItem value="">All</MenuItem>
            <MenuItem value="bullying">Bullying</MenuItem>
            <MenuItem value="cheating">Cheating</MenuItem>
            <MenuItem value="misconduct">Misconduct</MenuItem>
            <MenuItem value="truancy">Truancy</MenuItem>
            <MenuItem value="fighting">Fighting</MenuItem>
            <MenuItem value="other">Other</MenuItem>
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth: 150 }} size="small">
          <InputLabel>Severity</InputLabel>
          <Select value={severityFilter} onChange={(e) => { setSeverityFilter(e.target.value); setPage(1); }} label="Severity">
            <MenuItem value="">All</MenuItem>
            <MenuItem value="low">Low</MenuItem>
            <MenuItem value="medium">Medium</MenuItem>
            <MenuItem value="high">High</MenuItem>
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth: 150 }} size="small">
          <InputLabel>Status</InputLabel>
          <Select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} label="Status">
            <MenuItem value="">All</MenuItem>
            <MenuItem value="open">Open</MenuItem>
            <MenuItem value="resolved">Resolved</MenuItem>
            <MenuItem value="closed">Closed</MenuItem>
          </Select>
        </FormControl>
      </Box>

      <DataTable<DisciplineCase>
        columns={columns}
        data={cases}
        loading={loading}
        pagination={{ page, limit, total }}
        onPageChange={setPage}
        onRowsPerPageChange={(newLimit) => { setLimit(newLimit); setPage(1); }}
        onRowClick={(row) => navigate(`/discipline/${row.id}`)}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Discipline Case"
        message="Are you sure you want to delete this discipline case? This action cannot be undone."
        confirmLabel="Delete"
        confirmColor="error"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Box>
  );
};

export default DisciplineListPage;
