import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Button,
  Paper,
  Grid,
  Typography,
  Chip,
  Divider,
  CircularProgress,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import GradeIcon from '@mui/icons-material/Grade';
import LeaderboardIcon from '@mui/icons-material/Leaderboard';
import PageHeader from '../../components/common/PageHeader';
import examinationService from '../../services/examinationService';
import type { Examination } from '../../types';

const ExamDetailPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [exam, setExam] = useState<Examination | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      fetchExam(id);
    }
  }, [id]);

  const fetchExam = async (examId: string) => {
    setLoading(true);
    try {
      const data = await examinationService.getExam(examId);
      setExam(data);
    } catch {
      // Handle error
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'success';
      case 'ongoing': return 'info';
      case 'scheduled': return 'warning';
      case 'cancelled': return 'error';
      default: return 'default';
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (!exam) {
    return (
      <Box>
        <Typography variant="h6">Examination not found</Typography>
        <Button onClick={() => navigate('/exams')}>Back to Exams</Button>
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader
        title={exam.name}
        subtitle={`${exam.examType || 'Exam'} - ${exam.term} ${exam.year}`}
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Examinations', path: '/exams' },
          { label: exam.name },
        ]}
        actions={
          <Box display="flex" gap={1}>
            <Button
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              onClick={() => navigate('/exams')}
            >
              Back
            </Button>
            <Button
              variant="outlined"
              startIcon={<EditIcon />}
              onClick={() => navigate(`/exams/${id}/edit`)}
            >
              Edit
            </Button>
          </Box>
        }
      />

      <Paper sx={{ p: 3, mt: 2 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">Exam Name</Typography>
            <Typography variant="body1">{exam.name}</Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">Status</Typography>
            <Chip
              label={exam.status}
              size="small"
              color={getStatusColor(exam.status) as any}
              variant="outlined"
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" color="text.secondary">Exam Type</Typography>
            <Typography variant="body1">{exam.examType || '-'}</Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" color="text.secondary">Term</Typography>
            <Typography variant="body1">{exam.term || '-'}</Typography>
          </Grid>
          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" color="text.secondary">Year</Typography>
            <Typography variant="body1">{exam.year || '-'}</Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">Start Date</Typography>
            <Typography variant="body1">{exam.startDate || '-'}</Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">End Date</Typography>
            <Typography variant="body1">{exam.endDate || '-'}</Typography>
          </Grid>
        </Grid>
      </Paper>

      <Divider sx={{ my: 3 }} />

      {/* Actions Section */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>Quick Actions</Typography>
        <Box display="flex" gap={2} flexWrap="wrap">
          <Button
            variant="contained"
            startIcon={<GradeIcon />}
            onClick={() => navigate(`/exams/${id}/marks-entry`)}
          >
            Enter Marks
          </Button>
          <Button
            variant="outlined"
            startIcon={<LeaderboardIcon />}
            onClick={() => navigate(`/exams/${id}/rankings`)}
          >
            View Rankings
          </Button>
        </Box>
      </Paper>
    </Box>
  );
};

export default ExamDetailPage;
