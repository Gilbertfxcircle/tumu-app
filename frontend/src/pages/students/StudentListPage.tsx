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
import studentService from '../../services/student.service';
import type { Student } from '../../types';
import { STATUS_OPTIONS } from '../../utils/constants';

const StudentListPage: React.FC = () => {
  const navigate = useNavigate();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const response = await studentService.getStudents({
        page,
        page_size: limit,
        search: search || undefined,
        class_id: classFilter || undefined,
        status: statusFilter || undefined,
      });
      setStudents(response.items);
      setTotal(response.total);
    } catch {
      // Handle error silently
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, classFilter, statusFilter]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await studentService.deleteStudent(deleteTarget.id);
      setDeleteTarget(null);
      fetchStudents();
    } catch {
      // Handle error
    }
  };

  const columns: Column<Student>[] = [
    { accessor: 'admissionNumber', header: 'Adm No' },
    {
      accessor: 'firstName',
      header: 'Name',
      render: (row) => `${row.firstName} ${row.lastName}`,
    },
    { accessor: 'className', header: 'Class' },
    { accessor: 'streamName', header: 'Stream' },
    { accessor: 'gender', header: 'Gender' },
    {
      accessor: 'status',
      header: 'Status',
      render: (row) => (
        <Chip
          label={row.status}
          size="small"
          color={row.status === 'active' ? 'success' : 'default'}
          variant="outlined"
        />
      ),
    },
    {
      accessor: 'id',
      header: 'Actions',
      render: (row) => (
        <Box>
          <IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate(`/students/${row.id}`); }}>
            <VisibilityIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate(`/students/${row.id}/edit`); }}>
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
        title="Students"
        subtitle={`${total} students registered`}
        breadcrumbs={[{ label: 'Dashboard', path: '/' }, { label: 'Students' }]}
        actions={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/students/new')}
          >
            Add Student
          </Button>
        }
      />

      {/* Filters */}
      <Box display="flex" gap={2} sx={{ mb: 3 }} flexWrap="wrap">
        <TextField
          placeholder="Search students..."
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
          <InputLabel>Class</InputLabel>
          <Select value={classFilter} onChange={(e) => { setClassFilter(e.target.value); setPage(1); }} label="Class">
            <MenuItem value="">All Classes</MenuItem>
            <MenuItem value="s1">S.1</MenuItem>
            <MenuItem value="s2">S.2</MenuItem>
            <MenuItem value="s3">S.3</MenuItem>
            <MenuItem value="s4">S.4</MenuItem>
            <MenuItem value="s5">S.5</MenuItem>
            <MenuItem value="s6">S.6</MenuItem>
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
      <DataTable<Student>
        columns={columns}
        data={students}
        loading={loading}
        pagination={{ page, limit, total }}
        onPageChange={setPage}
        onRowsPerPageChange={(newLimit) => { setLimit(newLimit); setPage(1); }}
        onRowClick={(row) => navigate(`/students/${row.id}`)}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Student"
        message={`Are you sure you want to delete ${deleteTarget?.firstName} ${deleteTarget?.lastName}? This action cannot be undone.`}
        confirmLabel="Delete"
        confirmColor="error"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Box>
  );
};

export default StudentListPage;
