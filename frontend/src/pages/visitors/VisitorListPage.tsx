import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  TextField,
  Chip,
  IconButton,
  Tabs,
  Tab,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';
import VisibilityIcon from '@mui/icons-material/Visibility';
import PageHeader from '../../components/common/PageHeader';
import DataTable, { type Column } from '../../components/common/DataTable';
import visitorService from '../../services/visitorService';
import type { Visitor } from '../../types';

const VisitorListPage: React.FC = () => {
  const navigate = useNavigate();
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [total, setTotal] = useState(0);
  const [tab, setTab] = useState(0); // 0 = active, 1 = all

  const fetchVisitors = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        page_size: limit,
        status: tab === 0 ? 'active' : undefined,
      };
      const response = await visitorService.getVisitors(params);
      setVisitors(response.items);
      setTotal(response.total);
    } catch {
      // Handle error silently
    } finally {
      setLoading(false);
    }
  }, [page, limit, tab]);

  useEffect(() => {
    fetchVisitors();
  }, [fetchVisitors]);

  const handleCheckout = async (id: string) => {
    try {
      await visitorService.checkoutVisitor(id);
      fetchVisitors();
    } catch {
      // Handle error
    }
  };

  const columns: Column<Visitor>[] = [
    { accessor: 'name', header: 'Name' },
    { accessor: 'phone', header: 'Phone' },
    { accessor: 'purpose', header: 'Purpose' },
    { accessor: 'whomToSee', header: 'Whom to See' },
    { accessor: 'badgeNumber', header: 'Badge' },
    {
      accessor: 'checkIn',
      header: 'Check In',
      render: (row) => row.checkIn ? new Date(row.checkIn).toLocaleString() : '-',
    },
    {
      accessor: 'checkOut',
      header: 'Check Out',
      render: (row) =>
        row.checkOut ? (
          <Chip label={new Date(row.checkOut).toLocaleTimeString()} size="small" color="default" />
        ) : (
          <Chip label="Active" size="small" color="success" />
        ),
    },
    {
      accessor: 'id',
      header: 'Actions',
      render: (row) => (
        <Box>
          <IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate(`/visitors/${row.id}`); }}>
            <VisibilityIcon fontSize="small" />
          </IconButton>
          {!row.checkOut && (
            <IconButton size="small" color="warning" onClick={(e) => { e.stopPropagation(); handleCheckout(row.id); }} title="Check Out">
              <ExitToAppIcon fontSize="small" />
            </IconButton>
          )}
        </Box>
      ),
    },
  ];

  return (
    <Box>
      <PageHeader
        title="Visitors"
        subtitle={`${total} visitors`}
        breadcrumbs={[{ label: 'Dashboard', path: '/' }, { label: 'Visitors' }]}
        actions={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/visitors/new')}
          >
            Register Visitor
          </Button>
        }
      />

      <Tabs value={tab} onChange={(_, v) => { setTab(v); setPage(1); }} sx={{ mb: 3 }}>
        <Tab label="Active Visitors" />
        <Tab label="All Visitors" />
      </Tabs>

      <DataTable<Visitor>
        columns={columns}
        data={visitors}
        loading={loading}
        pagination={{ page, limit, total }}
        onPageChange={setPage}
        onRowsPerPageChange={(newLimit) => { setLimit(newLimit); setPage(1); }}
      />
    </Box>
  );
};

export default VisitorListPage;
