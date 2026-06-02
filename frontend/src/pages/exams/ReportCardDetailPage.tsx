import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Button,
  Paper,
  Grid,
  Typography,
  Divider,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PrintIcon from '@mui/icons-material/Print';
import PageHeader from '../../components/common/PageHeader';
import examinationService from '../../services/examinationService';
import type { ReportCard, ExamResult } from '../../types';

const ReportCardDetailPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [reportCard, setReportCard] = useState<ReportCard | null>(null);
  const [results, setResults] = useState<ExamResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchReportCard(id);
    }
  }, [id]);

  const fetchReportCard = async (cardId: string) => {
    setLoading(true);
    try {
      const card = await examinationService.getReportCard(cardId);
      setReportCard(card);
    } catch {
      // Handle error
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (!reportCard) {
    return (
      <Box>
        <Typography variant="h6">Report card not found</Typography>
        <Button onClick={() => navigate('/report-cards')}>Back to Report Cards</Button>
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader
        title="Report Card"
        subtitle={`${reportCard.term} ${reportCard.year}`}
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Report Cards', path: '/report-cards' },
          { label: 'Details' },
        ]}
        actions={
          <Box display="flex" gap={1}>
            <Button
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              onClick={() => navigate('/report-cards')}
            >
              Back
            </Button>
            <Button
              variant="outlined"
              startIcon={<PrintIcon />}
              onClick={() => window.print()}
            >
              Print
            </Button>
          </Box>
        }
      />

      {/* Report Card Summary */}
      <Paper sx={{ p: 3, mt: 2 }}>
        <Typography variant="h6" gutterBottom>Student Information</Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" color="text.secondary">Student ID</Typography>
            <Typography variant="body1">{reportCard.studentId}</Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" color="text.secondary">Term</Typography>
            <Typography variant="body1">{reportCard.term}</Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" color="text.secondary">Year</Typography>
            <Typography variant="body1">{reportCard.year}</Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" color="text.secondary">Class</Typography>
            <Typography variant="body1">{reportCard.classId || '-'}</Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" color="text.secondary">Generated</Typography>
            <Typography variant="body1">{reportCard.generatedAt || '-'}</Typography>
          </Grid>
        </Grid>
      </Paper>

      {/* Performance Summary */}
      <Paper sx={{ p: 3, mt: 2 }}>
        <Typography variant="h6" gutterBottom>Performance Summary</Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <Paper variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h4" color="primary">{reportCard.totalMarks ?? '-'}</Typography>
              <Typography variant="subtitle2" color="text.secondary">Total Marks</Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h4" color="primary">{reportCard.average ?? '-'}</Typography>
              <Typography variant="subtitle2" color="text.secondary">Average</Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
              <Typography variant="h4" color="primary">{reportCard.rank ?? '-'}</Typography>
              <Typography variant="subtitle2" color="text.secondary">Rank</Typography>
            </Paper>
          </Grid>
        </Grid>
      </Paper>

      {/* Subject Breakdown */}
      <Paper sx={{ p: 3, mt: 2 }}>
        <Typography variant="h6" gutterBottom>Subject-wise Breakdown</Typography>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Subject</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Marks</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Grade</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Remarks</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {results.length > 0 ? (
                results.map((result) => (
                  <TableRow key={result.id}>
                    <TableCell>{result.subjectId}</TableCell>
                    <TableCell>{result.marks}</TableCell>
                    <TableCell>{result.grade || '-'}</TableCell>
                    <TableCell>{result.remarks || '-'}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} align="center">
                    <Typography variant="body2" color="text.secondary">
                      No subject results available. View exam results for detailed breakdown.
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Remarks Section */}
      <Paper sx={{ p: 3, mt: 2 }}>
        <Typography variant="h6" gutterBottom>Remarks</Typography>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">Teacher Remarks</Typography>
            <Typography variant="body1">{reportCard.teacherRemarks || 'No remarks provided'}</Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">Head Teacher Remarks</Typography>
            <Typography variant="body1">{reportCard.headRemarks || 'No remarks provided'}</Typography>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
};

export default ReportCardDetailPage;
