import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  TextField,
  IconButton,
  InputAdornment,
  Chip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import PageHeader from '../../components/common/PageHeader';
import DataTable, { type Column } from '../../components/common/DataTable';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import academicService from '../../services/academicService';
import type { ClassInfo } from '../../types';

const ClassListPage: React.FC = () => {
  const navigate = useNavigate();
  const [classes, setClasses] = useState<ClassInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<ClassInfo | null>(null);

  const fetchClasses = useCallback(async () => {
    setLoading(true);
    try {
      const response = await academicService.getClasses({
        page,
        page_size: limit,
        search: search || undefined,
      });
      setClasses(response.items);
      setTotal(response.total);
    } catch {
      // Handle error silently
    } finally {
      setLoading(false);
    }
  }, [page, limit, search]);

  useEffect(() => {
    fetchClasses();
  }, [fetchClasses]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await academicService.deleteClass(deleteTarget.id);
      setDeleteTarget(null);
      fetchClasses();
    } catch {
      // Handle error
    }
  };

  const columns: Column<ClassInfo>[] = [
    { accessor: 'name', header: 'Class Name' },
    {
      accessor: 'level',
      header: 'Level',
      render: (row) => row.level ?? '-',
    },
    {
      accessor: 'capacity',
      header: 'Capacity',
      render: (row) => row.capacity ?? '-',
    },
    {
      accessor: 'streams',
      header: 'Streams',
      render: (row) => (
        <Box display="flex" gap={0.5} flexWrap="wrap">
          {row.streams.length > 0 ? (
            row.streams.map((s) => (
              <Chip key={s.id} label={s.name} size="small" variant="outlined" />
            ))
          ) : (
            <Chip label={`${row.streams.length} streams`} size="small" />
          )}
        </Box>
      ),
    },
    {
      accessor: 'id',
      header: 'Actions',
      render: (row) => (
        <Box>
          <IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate(`/academic/classes/${row.id}/edit`); }}>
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
        title="Classes"
        subtitle={`${total} classes registered`}
        breadcrumbs={[{ label: 'Dashboard', path: '/' }, { label: 'Academic' }, { label: 'Classes' }]}
        actions={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/academic/classes/new')}
          >
            Add Class
          </Button>
        }
      />

      <Box display="flex" gap={2} sx={{ mb: 3 }} flexWrap="wrap">
        <TextField
          placeholder="Search classes..."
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
      </Box>

      <DataTable<ClassInfo>
        columns={columns}
        data={classes}
        loading={loading}
        pagination={{ page, limit, total }}
        onPageChange={setPage}
        onRowsPerPageChange={(newLimit) => { setLimit(newLimit); setPage(1); }}
        onRowClick={(row) => navigate(`/academic/classes/${row.id}/edit`)}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Class"
        message={`Are you sure you want to delete ${deleteTarget?.name}? This action cannot be undone.`}
        confirmLabel="Delete"
        confirmColor="error"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Box>
  );
};

export default ClassListPage;
