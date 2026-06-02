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
  IconButton,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import PageHeader from '../../components/common/PageHeader';
import DataTable, { type Column } from '../../components/common/DataTable';
import examinationService from '../../services/examinationService';
import type { ReportCard } from '../../types';

const TERM_OPTIONS = [
  { value: 'Term 1', label: 'Term 1' },
  { value: 'Term 2', label: 'Term 2' },
  { value: 'Term 3', label: 'Term 3' },
];

const ReportCardListPage: React.FC = () => {
  const navigate = useNavigate();
  const [reportCards, setReportCards] = useState<ReportCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [total, setTotal] = useState(0);
  const [studentFilter, setStudentFilter] = useState('');
  const [termFilter, setTermFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');

  const fetchReportCards = useCallback(async () => {
    setLoading(true);
    try {
      const response = await examinationService.getReportCards({
        page,
        page_size: limit,
        student_id: studentFilter || undefined,
        term: termFilter || undefined,
        year: yearFilter ? parseInt(yearFilter) : undefined,
      });
      setReportCards(response.items);
      setTotal(response.total);
    } catch {
      // Handle error silently
    } finally {
      setLoading(false);
    }
  }, [page, limit, studentFilter, termFilter, yearFilter]);

  useEffect(() => {
    fetchReportCards();
  }, [fetchReportCards]);

  const columns: Column<ReportCard>[] = [
    { accessor: 'studentId', header: 'Student ID' },
    { accessor: 'term', header: 'Term' },
    { accessor: 'year', header: 'Year' },
    { accessor: 'totalMarks', header: 'Total Marks' },
    { accessor: 'average', header: 'Average' },
    { accessor: 'rank', header: 'Rank' },
    { accessor: 'generatedAt', header: 'Generated' },
    {
      accessor: 'id',
      header: 'Actions',
      render: (row) => (
        <Box>
          <IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate(`/report-cards/${row.id}`); }}>
            <VisibilityIcon fontSize="small" />
          </IconButton>
        </Box>
      ),
    },
  ];

  return (
    <Box>
      <PageHeader
        title="Report Cards"
        subtitle={`${total} report cards`}
        breadcrumbs={[{ label: 'Dashboard', path: '/' }, { label: 'Report Cards' }]}
      />

      {/* Filters */}
      <Box display="flex" gap={2} sx={{ mb: 3 }} flexWrap="wrap">
        <TextField
          placeholder="Student ID"
          value={studentFilter}
          onChange={(e) => { setStudentFilter(e.target.value); setPage(1); }}
          sx={{ minWidth: 200 }}
          size="small"
        />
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
      </Box>

      {/* Data Table */}
      <DataTable<ReportCard>
        columns={columns}
        data={reportCards}
        loading={loading}
        pagination={{ page, limit, total }}
        onPageChange={setPage}
        onRowsPerPageChange={(newLimit) => { setLimit(newLimit); setPage(1); }}
        onRowClick={(row) => navigate(`/report-cards/${row.id}`)}
      />
    </Box>
  );
};

export default ReportCardListPage;
