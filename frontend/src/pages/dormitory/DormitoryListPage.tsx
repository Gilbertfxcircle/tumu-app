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
import dormitoryService from '../../services/dormitoryService';
import type { DormitoryInfo } from '../../types';

const DormitoryListPage: React.FC = () => {
  const navigate = useNavigate();
  const [dormitories, setDormitories] = useState<DormitoryInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [total, setTotal] = useState(0);
  const [genderFilter, setGenderFilter] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<DormitoryInfo | null>(null);

  const fetchDormitories = useCallback(async () => {
    setLoading(true);
    try {
      const response = await dormitoryService.getDormitories({
        page,
        page_size: limit,
        gender: genderFilter || undefined,
      });
      setDormitories(response.data);
      setTotal(response.total);
    } catch {
      // Handle error silently
    } finally {
      setLoading(false);
    }
  }, [page, limit, genderFilter]);

  useEffect(() => {
    fetchDormitories();
  }, [fetchDormitories]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await dormitoryService.deleteDormitory(deleteTarget.id);
      setDeleteTarget(null);
      fetchDormitories();
    } catch {
      // Handle error
    }
  };

  const columns: Column<DormitoryInfo>[] = [
    { accessor: 'name', header: 'Name' },
    {
      accessor: 'gender',
      header: 'Gender',
      render: (row) => (
        <Chip
          label={row.gender || 'Mixed'}
          size="small"
          color={row.gender === 'male' ? 'info' : row.gender === 'female' ? 'secondary' : 'default'}
          variant="outlined"
        />
      ),
    },
    { accessor: 'capacity', header: 'Capacity' },
    {
      accessor: 'floorCount',
      header: 'Floors',
    },
    {
      accessor: 'rooms',
      header: 'Rooms',
      render: (row) => row.rooms?.length || 0,
    },
    {
      accessor: 'id',
      header: 'Actions',
      render: (row) => (
        <Box>
          <IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate(`/dormitory/${row.id}`); }}>
            <VisibilityIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate(`/dormitory/${row.id}/edit`); }}>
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
        title="Dormitories"
        subtitle={`${total} dormitories`}
        breadcrumbs={[{ label: 'Dashboard', path: '/' }, { label: 'Dormitories' }]}
        actions={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/dormitory/new')}
          >
            Add Dormitory
          </Button>
        }
      />

      <Box display="flex" gap={2} sx={{ mb: 3 }} flexWrap="wrap">
        <FormControl sx={{ minWidth: 150 }} size="small">
          <InputLabel>Gender</InputLabel>
          <Select value={genderFilter} onChange={(e) => { setGenderFilter(e.target.value); setPage(1); }} label="Gender">
            <MenuItem value="">All</MenuItem>
            <MenuItem value="male">Male</MenuItem>
            <MenuItem value="female">Female</MenuItem>
            <MenuItem value="mixed">Mixed</MenuItem>
          </Select>
        </FormControl>
      </Box>

      <DataTable<DormitoryInfo>
        columns={columns}
        data={dormitories}
        loading={loading}
        pagination={{ page, limit, total }}
        onPageChange={setPage}
        onRowsPerPageChange={(newLimit) => { setLimit(newLimit); setPage(1); }}
        onRowClick={(row) => navigate(`/dormitory/${row.id}`)}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Dormitory"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        confirmColor="error"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Box>
  );
};

export default DormitoryListPage;
