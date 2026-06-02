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
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import VisibilityIcon from '@mui/icons-material/Visibility';
import PageHeader from '../../components/common/PageHeader';
import DataTable, { type Column } from '../../components/common/DataTable';
import clinicService from '../../services/clinicService';
import type { ClinicVisit } from '../../types';

const ClinicVisitListPage: React.FC = () => {
  const navigate = useNavigate();
  const [visits, setVisits] = useState<ClinicVisit[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [total, setTotal] = useState(0);
  const [patientType, setPatientType] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const fetchVisits = useCallback(async () => {
    setLoading(true);
    try {
      const response = await clinicService.getVisits({
        page,
        page_size: limit,
        patient_type: patientType || undefined,
        status: statusFilter || undefined,
        date_from: dateFrom || undefined,
        date_to: dateTo || undefined,
      });
      setVisits(response.items);
      setTotal(response.total);
    } catch {
      // Handle error silently
    } finally {
      setLoading(false);
    }
  }, [page, limit, patientType, statusFilter, dateFrom, dateTo]);

  useEffect(() => {
    fetchVisits();
  }, [fetchVisits]);

  const columns: Column<ClinicVisit>[] = [
    { accessor: 'patientId', header: 'Patient ID' },
    {
      accessor: 'patientType',
      header: 'Type',
      render: (row) => <Chip label={row.patientType} size="small" variant="outlined" />,
    },
    { accessor: 'complaint', header: 'Complaint' },
    { accessor: 'diagnosis', header: 'Diagnosis' },
    {
      accessor: 'visitDate',
      header: 'Visit Date',
      render: (row) => new Date(row.visitDate).toLocaleDateString(),
    },
    {
      accessor: 'status',
      header: 'Status',
      render: (row) => (
        <Chip
          label={row.status}
          size="small"
          color={row.status === 'completed' ? 'success' : 'warning'}
          variant="outlined"
        />
      ),
    },
    {
      accessor: 'id',
      header: 'Actions',
      render: (row) => (
        <Box>
          <IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate(`/clinic/visits/${row.id}`); }}>
            <VisibilityIcon fontSize="small" />
          </IconButton>
          <IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate(`/clinic/visits/${row.id}/edit`); }}>
            <EditIcon fontSize="small" />
          </IconButton>
        </Box>
      ),
    },
  ];

  return (
    <Box>
      <PageHeader
        title="Clinic Visits"
        subtitle={`${total} visits recorded`}
        breadcrumbs={[{ label: 'Dashboard', path: '/' }, { label: 'Clinic' }, { label: 'Visits' }]}
        actions={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/clinic/visits/new')}
          >
            Record Visit
          </Button>
        }
      />

      <Box display="flex" gap={2} sx={{ mb: 3 }} flexWrap="wrap">
        <FormControl sx={{ minWidth: 150 }} size="small">
          <InputLabel>Patient Type</InputLabel>
          <Select value={patientType} onChange={(e) => { setPatientType(e.target.value); setPage(1); }} label="Patient Type">
            <MenuItem value="">All</MenuItem>
            <MenuItem value="student">Student</MenuItem>
            <MenuItem value="staff">Staff</MenuItem>
          </Select>
        </FormControl>
        <FormControl sx={{ minWidth: 150 }} size="small">
          <InputLabel>Status</InputLabel>
          <Select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} label="Status">
            <MenuItem value="">All</MenuItem>
            <MenuItem value="completed">Completed</MenuItem>
            <MenuItem value="pending">Pending</MenuItem>
            <MenuItem value="follow_up">Follow-up</MenuItem>
          </Select>
        </FormControl>
        <TextField
          size="small"
          type="date"
          label="From"
          value={dateFrom}
          onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
          InputLabelProps={{ shrink: true }}
        />
        <TextField
          size="small"
          type="date"
          label="To"
          value={dateTo}
          onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
          InputLabelProps={{ shrink: true }}
        />
      </Box>

      <DataTable<ClinicVisit>
        columns={columns}
        data={visits}
        loading={loading}
        pagination={{ page, limit, total }}
        onPageChange={setPage}
        onRowsPerPageChange={(newLimit) => { setLimit(newLimit); setPage(1); }}
        onRowClick={(row) => navigate(`/clinic/visits/${row.id}`)}
      />
    </Box>
  );
};

export default ClinicVisitListPage;
