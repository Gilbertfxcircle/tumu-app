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
import communicationService from '../../services/communicationService';
import type { Announcement } from '../../types';

const AnnouncementListPage: React.FC = () => {
  const navigate = useNavigate();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [total, setTotal] = useState(0);
  const [priorityFilter, setPriorityFilter] = useState('');
  const [audienceFilter, setAudienceFilter] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Announcement | null>(null);

  const fetchAnnouncements = useCallback(async () => {
    setLoading(true);
    try {
      const response = await communicationService.getAnnouncements({
        page,
        page_size: limit,
        priority: priorityFilter || undefined,
        target_audience: audienceFilter || undefined,
        is_active: true,
      });
      setAnnouncements(response.items);
      setTotal(response.total);
    } catch {
      // Handle error silently
    } finally {
      setLoading(false);
    }
  }, [page, limit, priorityFilter, audienceFilter]);

  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await communicationService.deleteAnnouncement(deleteTarget.id);
      setDeleteTarget(null);
      fetchAnnouncements();
    } catch {
      // Handle error
    }
  };

  const columns: Column<Announcement>[] = [
    { accessor: 'title', header: 'Title' },
    { accessor: 'targetAudience', header: 'Audience' },
    {
      accessor: 'priority',
      header: 'Priority',
      render: (row) => (
        <Chip
          label={row.priority}
          size="small"
          color={row.priority === 'high' ? 'error' : row.priority === 'normal' ? 'primary' : 'default'}
          variant="outlined"
        />
      ),
    },
    { accessor: 'publishDate', header: 'Published' },
    {
      accessor: 'id',
      header: 'Actions',
      render: (row) => (
        <Box>
          <IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate(`/communication/announcements/${row.id}/edit`); }}>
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
        title="Announcements"
        subtitle={`${total} announcements`}
        breadcrumbs={[{ label: 'Dashboard', path: '/' }, { label: 'Announcements' }]}
        actions={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/communication/announcements/new')}
          >
            New Announcement
          </Button>
        }
      />

      <Box display="flex" gap={2} sx={{ mb: 3 }} flexWrap="wrap">
        <FormControl sx={{ minWidth: 150 }} size="small">
          <InputLabel>Priority</InputLabel>
          <Select value={priorityFilter} onChange={(e) => { setPriorityFilter(e.target.value); setPage(1); }} label="Priority">
            <MenuItem value="">All</MenuItem>
            <MenuItem value="low">Low</MenuItem>
            <MenuItem value="normal">Normal</MenuItem>
            <MenuItem value="high">High</MenuItem>
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth: 150 }} size="small">
          <InputLabel>Audience</InputLabel>
          <Select value={audienceFilter} onChange={(e) => { setAudienceFilter(e.target.value); setPage(1); }} label="Audience">
            <MenuItem value="">All</MenuItem>
            <MenuItem value="all">Everyone</MenuItem>
            <MenuItem value="students">Students</MenuItem>
            <MenuItem value="staff">Staff</MenuItem>
            <MenuItem value="parents">Parents</MenuItem>
          </Select>
        </FormControl>
      </Box>

      <DataTable<Announcement>
        columns={columns}
        data={announcements}
        loading={loading}
        pagination={{ page, limit, total }}
        onPageChange={setPage}
        onRowsPerPageChange={(newLimit) => { setLimit(newLimit); setPage(1); }}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Announcement"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        confirmLabel="Delete"
        confirmColor="error"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Box>
  );
};

export default AnnouncementListPage;
