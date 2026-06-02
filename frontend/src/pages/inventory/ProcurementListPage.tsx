import React, { useState, useEffect, useCallback } from 'react';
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
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import PageHeader from '../../components/common/PageHeader';
import DataTable, { type Column } from '../../components/common/DataTable';
import inventoryService from '../../services/inventoryService';
import type { ProcurementRecord } from '../../types';

const ProcurementListPage: React.FC = () => {
  const [procurements, setProcurements] = useState<ProcurementRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchProcurements = useCallback(async () => {
    setLoading(true);
    try {
      const response = await inventoryService.getProcurements({
        page,
        page_size: limit,
        status: statusFilter || undefined,
      });
      setProcurements(response.items);
      setTotal(response.total);
    } catch {
      // Handle error silently
    } finally {
      setLoading(false);
    }
  }, [page, limit, statusFilter]);

  useEffect(() => {
    fetchProcurements();
  }, [fetchProcurements]);

  const handleApprove = async (id: string) => {
    try {
      await inventoryService.approveProcurement(id);
      fetchProcurements();
    } catch {
      // Handle error
    }
  };

  const handleReject = async (id: string) => {
    try {
      await inventoryService.rejectProcurement(id);
      fetchProcurements();
    } catch {
      // Handle error
    }
  };

  const handleDeliver = async (id: string) => {
    try {
      await inventoryService.deliverProcurement(id);
      fetchProcurements();
    } catch {
      // Handle error
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'success';
      case 'rejected': return 'error';
      case 'delivered': return 'info';
      default: return 'warning';
    }
  };

  const columns: Column<ProcurementRecord>[] = [
    { accessor: 'itemId', header: 'Item ID' },
    { accessor: 'quantity', header: 'Quantity' },
    {
      accessor: 'unitCost',
      header: 'Unit Cost',
      render: (row) => `KES ${row.unitCost.toLocaleString()}`,
    },
    {
      accessor: 'totalCost',
      header: 'Total Cost',
      render: (row) => `KES ${row.totalCost.toLocaleString()}`,
    },
    {
      accessor: 'status',
      header: 'Status',
      render: (row) => (
        <Chip
          label={row.status}
          size="small"
          color={getStatusColor(row.status) as 'success' | 'error' | 'info' | 'warning'}
          variant="outlined"
        />
      ),
    },
    { accessor: 'deliveryDate', header: 'Delivery Date' },
    {
      accessor: 'id',
      header: 'Actions',
      render: (row) => (
        <Box>
          {row.status === 'pending' && (
            <>
              <IconButton size="small" color="success" onClick={(e) => { e.stopPropagation(); handleApprove(row.id); }} title="Approve">
                <CheckCircleIcon fontSize="small" />
              </IconButton>
              <IconButton size="small" color="error" onClick={(e) => { e.stopPropagation(); handleReject(row.id); }} title="Reject">
                <CancelIcon fontSize="small" />
              </IconButton>
            </>
          )}
          {row.status === 'approved' && (
            <IconButton size="small" color="primary" onClick={(e) => { e.stopPropagation(); handleDeliver(row.id); }} title="Mark Delivered">
              <LocalShippingIcon fontSize="small" />
            </IconButton>
          )}
        </Box>
      ),
    },
  ];

  return (
    <Box>
      <PageHeader
        title="Procurements"
        subtitle={`${total} procurement requests`}
        breadcrumbs={[{ label: 'Dashboard', path: '/' }, { label: 'Inventory' }, { label: 'Procurements' }]}
      />

      <Box display="flex" gap={2} sx={{ mb: 3 }}>
        <FormControl sx={{ minWidth: 150 }} size="small">
          <InputLabel>Status</InputLabel>
          <Select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} label="Status">
            <MenuItem value="">All</MenuItem>
            <MenuItem value="pending">Pending</MenuItem>
            <MenuItem value="approved">Approved</MenuItem>
            <MenuItem value="rejected">Rejected</MenuItem>
            <MenuItem value="delivered">Delivered</MenuItem>
          </Select>
        </FormControl>
      </Box>

      <DataTable<ProcurementRecord>
        columns={columns}
        data={procurements}
        loading={loading}
        pagination={{ page, limit, total }}
        onPageChange={setPage}
        onRowsPerPageChange={(newLimit) => { setLimit(newLimit); setPage(1); }}
      />
    </Box>
  );
};

export default ProcurementListPage;
