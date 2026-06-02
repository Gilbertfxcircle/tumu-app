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
  InputAdornment,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import PageHeader from '../../components/common/PageHeader';
import DataTable, { type Column } from '../../components/common/DataTable';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import examinationService from '../../services/examinationService';
import type { Examination } from '../../types';

const TERM_OPTIONS = [
  { value: 'Term 1', label: 'Term 1' },
  { value: 'Term 2', label: 'Term 2' },
  { value: 'Term 3', label: 'Term 3' },
];

const EXAM_TYPE_OPTIONS = [
  { value: 'midterm', label: 'Mid-Term' },
  { value: 'endterm', label: 'End of Term' },
  { value: 'mock', label: 'Mock' },
  { value: 'national', label: 'National' },
];

const STATUS_OPTIONS = [
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'ongoing', label: 'Ongoing' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

const ExamListPage: React.FC = () => {
  const navigate = useNavigate();
  const [exams, setExams] = useState<Examination[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [total, setTotal] = useState(0);
  const [termFilter, setTermFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Examination | null>(null);

  const fetchExams = useCallback(async () => {
    setLoading(true);
    try {
      const response = await examinationService.getExams({
        page,
        page_size: limit,
        term: termFilter || undefined,
        year: yearFilter ? parseInt(yearFilter) : undefined,
        exam_type: typeFilter || undefined,
        status: statusFilter || undefined,
      });
      setExams(response.items);
      setTotal(response.total);
    } catch {
      // Handle error silently
    } finally {
      setLoading(false);
    }
  }, [page, limit, termFilter, yearFilter, typeFilter, statusFilter]);

  useEffect(() => {
    fetchExams();
  }, [fetchExams]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await examinationService.deleteExam(deleteTarget.id);
      setDeleteTarget(null);
      fetchExams();
    } catch {
      // Handle error
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'success';
      case 'ongoing': return 'info';
      case 'scheduled': return 'warning';
      case 'cancelled': return 'error';
      default: return 'default';
    }
  };

  const columns: Column<Examination>[] = [
    { accessor: 'name', header: 'Exam Name' },
    { accessor: 'examType', header: 'Type' },
    { accessor: 'term', header: 'Term' },
    { accessor: 'year', header: 'Year' },
    { accessor: 'startDate', header: 'Start Date' },
    { accessor: 'endDate', header: 'End Date' },
    {
      accessor: 'status',
      header: 'Status',
      render: (row) => (
        <Chip
          label={row.status}
          size="small"
          color={getStatusColor(row.status) as any}
          variant="outlined"
        />
      ),
    },
    {
      accessor: 'id',
      header: 'Actions',
      render: (row) => (
        <Box>
          <IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate(`/exams/${row.id}`); }}>
            <VisibilityIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate(`/exams/${row.id}/edit`); }}>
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
        title="Examinations"
        subtitle={`${total} examinations`}
        breadcrumbs={[{ label: 'Dashboard', path: '/' }, { label: 'Examinations' }]}
        actions={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/exams/new')}
          >
            Create Exam
          </Button>
        }
      />

      {/* Filters */}
      <Box display="flex" gap={2} sx={{ mb: 3 }} flexWrap="wrap">
        <FormControl sx={{ minWidth: 150 }} size="small">
          <InputLabel>Term</InputLabel>
          <Select value={termFilter} onChange={(e) => { setTermFilter(e.target.value); setPage(1); }} label="Term">
            <MenuItem value="">All Terms</MenuItem>
            {TERM_OPTIONS.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <TextField
          placeholder="Year"
          value={yearFilter}
          onChange={(e) => { setYearFilter(e.target.value); setPage(1); }}
          sx={{ minWidth: 120 }}
          size="small"
          type="number"
        />
        <FormControl sx={{ minWidth: 150 }} size="small">
          <InputLabel>Type</InputLabel>
          <Select value={typeFilter} onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }} label="Type">
            <MenuItem value="">All Types</MenuItem>
            {EXAM_TYPE_OPTIONS.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth: 150 }} size="small">
          <InputLabel>Status</InputLabel>
          <Select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} label="Status">
            <MenuItem value="">All Status</MenuItem>
            {STATUS_OPTIONS.map((opt) => (
              <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {/* Data Table */}
      <DataTable<Examination>
        columns={columns}
        data={exams}
        loading={loading}
        pagination={{ page, limit, total }}
        onPageChange={setPage}
        onRowsPerPageChange={(newLimit) => { setLimit(newLimit); setPage(1); }}
        onRowClick={(row) => navigate(`/exams/${row.id}`)}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Examination"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        confirmColor="error"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Box>
  );
};

export default ExamListPage;
