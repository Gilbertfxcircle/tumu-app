import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Chip,
  IconButton,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import PageHeader from '../../components/common/PageHeader';
import DataTable, { type Column } from '../../components/common/DataTable';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import transportService from '../../services/transportService';
import type { TransportRoute } from '../../types';

const RouteListPage: React.FC = () => {
  const navigate = useNavigate();
  const [routes, setRoutes] = useState<TransportRoute[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [total, setTotal] = useState(0);
  const [deleteTarget, setDeleteTarget] = useState<TransportRoute | null>(null);

  const fetchRoutes = useCallback(async () => {
    setLoading(true);
    try {
      const response = await transportService.getRoutes({
        page,
        page_size: limit,
      });
      setRoutes(response.items);
      setTotal(response.total);
    } catch {
      // Handle error silently
    } finally {
      setLoading(false);
    }
  }, [page, limit]);

  useEffect(() => {
    fetchRoutes();
  }, [fetchRoutes]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await transportService.deleteRoute(deleteTarget.id);
      setDeleteTarget(null);
      fetchRoutes();
    } catch {
      // Handle error
    }
  };

  const columns: Column<TransportRoute>[] = [
    { accessor: 'name', header: 'Route Name' },
    { accessor: 'description', header: 'Description' },
    { accessor: 'departureTime', header: 'Departure' },
    { accessor: 'returnTime', header: 'Return' },
    {
      accessor: 'feePerTerm',
      header: 'Fee/Term',
      render: (row) => row.feePerTerm ? `KES ${row.feePerTerm.toLocaleString()}` : '-',
    },
    {
      accessor: 'stops',
      header: 'Stops',
      render: (row) => <Chip label={`${row.stops?.length || 0} stops`} size="small" />,
    },
    {
      accessor: 'id',
      header: 'Actions',
      render: (row) => (
        <Box>
          <IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate(`/transport/routes/${row.id}`); }}>
            <VisibilityIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate(`/transport/routes/${row.id}/edit`); }}>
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
        title="Transport Routes"
        subtitle={`${total} routes configured`}
        breadcrumbs={[{ label: 'Dashboard', path: '/' }, { label: 'Transport' }, { label: 'Routes' }]}
        actions={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/transport/routes/new')}
          >
            Add Route
          </Button>
        }
      />

      <DataTable<TransportRoute>
        columns={columns}
        data={routes}
        loading={loading}
        pagination={{ page, limit, total }}
        onPageChange={setPage}
        onRowsPerPageChange={(newLimit) => { setLimit(newLimit); setPage(1); }}
        onRowClick={(row) => navigate(`/transport/routes/${row.id}`)}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Route"
        message={`Are you sure you want to delete route "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
        confirmColor="error"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Box>
  );
};

export default RouteListPage;
