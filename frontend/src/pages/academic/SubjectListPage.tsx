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
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import PageHeader from '../../components/common/PageHeader';
import DataTable, { type Column } from '../../components/common/DataTable';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import academicService from '../../services/academicService';
import type { Subject } from '../../types';

const SubjectListPage: React.FC = () => {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Subject | null>(null);

  const fetchSubjects = useCallback(async () => {
    setLoading(true);
    try {
      const response = await academicService.getSubjects({
        page,
        page_size: limit,
        search: search || undefined,
        department: departmentFilter || undefined,
      });
      setSubjects(response.items);
      setTotal(response.total);
    } catch {
      // Handle error silently
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, departmentFilter]);

  useEffect(() => {
    fetchSubjects();
  }, [fetchSubjects]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await academicService.deleteSubject(deleteTarget.id);
      setDeleteTarget(null);
      fetchSubjects();
    } catch {
      // Handle error
    }
  };

  const columns: Column<Subject>[] = [
    { accessor: 'name', header: 'Subject Name' },
    {
      accessor: 'code',
      header: 'Code',
      render: (row) => row.code || '-',
    },
    {
      accessor: 'department',
      header: 'Department',
      render: (row) => row.department || '-',
    },
    {
      accessor: 'isElective',
      header: 'Type',
      render: (row) => (
        <Chip
          label={row.isElective ? 'Elective' : 'Core'}
          size="small"
          color={row.isElective ? 'warning' : 'primary'}
          variant="outlined"
        />
      ),
    },
    {
      accessor: 'id',
      header: 'Actions',
      render: (row) => (
        <Box>
          <IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate(`/academic/subjects/${row.id}/edit`); }}>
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
        title="Subjects"
        subtitle={`${total} subjects registered`}
        breadcrumbs={[{ label: 'Dashboard', path: '/' }, { label: 'Academic' }, { label: 'Subjects' }]}
        actions={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/academic/subjects/new')}
          >
            Add Subject
          </Button>
        }
      />

      <Box display="flex" gap={2} sx={{ mb: 3 }} flexWrap="wrap">
        <TextField
          placeholder="Search subjects..."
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
        <FormControl sx={{ minWidth: 180 }} size="small">
          <InputLabel>Department</InputLabel>
          <Select
            value={departmentFilter}
            onChange={(e) => { setDepartmentFilter(e.target.value); setPage(1); }}
            label="Department"
          >
            <MenuItem value="">All Departments</MenuItem>
            <MenuItem value="Sciences">Sciences</MenuItem>
            <MenuItem value="Arts">Arts</MenuItem>
            <MenuItem value="Languages">Languages</MenuItem>
            <MenuItem value="Mathematics">Mathematics</MenuItem>
            <MenuItem value="Humanities">Humanities</MenuItem>
            <MenuItem value="Technical">Technical</MenuItem>
          </Select>
        </FormControl>
      </Box>

      <DataTable<Subject>
        columns={columns}
        data={subjects}
        loading={loading}
        pagination={{ page, limit, total }}
        onPageChange={setPage}
        onRowsPerPageChange={(newLimit) => { setLimit(newLimit); setPage(1); }}
        onRowClick={(row) => navigate(`/academic/subjects/${row.id}/edit`)}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Subject"
        message={`Are you sure you want to delete ${deleteTarget?.name}? This action cannot be undone.`}
        confirmLabel="Delete"
        confirmColor="error"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Box>
  );
};

export default SubjectListPage;
