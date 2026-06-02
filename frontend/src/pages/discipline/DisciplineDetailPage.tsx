import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Button,
  Paper,
  Typography,
  Chip,
  Grid,
  Divider,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import NotificationsIcon from '@mui/icons-material/Notifications';
import PageHeader from '../../components/common/PageHeader';
import disciplineService from '../../services/disciplineService';
import type { DisciplineCase } from '../../types';

const DisciplineDetailPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [caseData, setCaseData] = useState<DisciplineCase | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) loadCase();
  }, [id]);

  const loadCase = async () => {
    if (!id) return;
    try {
      const data = await disciplineService.getCase(id);
      setCaseData(data);
    } catch {
      // Handle error
    } finally {
      setLoading(false);
    }
  };

  const handleResolve = async () => {
    if (!id) return;
    try {
      const updated = await disciplineService.resolveCase(id);
      setCaseData(updated);
    } catch {
      // Handle error
    }
  };

  const handleNotifyParent = async () => {
    if (!id) return;
    try {
      const updated = await disciplineService.notifyParent(id);
      setCaseData(updated);
    } catch {
      // Handle error
    }
  };

  if (loading || !caseData) {
    return <Box>Loading...</Box>;
  }

  return (
    <Box>
      <PageHeader
        title="Discipline Case Details"
        subtitle={`Case ${caseData.id.slice(0, 8)}`}
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Discipline', path: '/discipline' },
          { label: 'Details' },
        ]}
        actions={
          <Box display="flex" gap={1}>
            <Button
              variant="outlined"
              startIcon={<EditIcon />}
              onClick={() => navigate(`/discipline/${id}/edit`)}
            >
              Edit
            </Button>
            {caseData.status !== 'resolved' && (
              <Button
                variant="contained"
                color="success"
                startIcon={<CheckCircleIcon />}
                onClick={handleResolve}
              >
                Resolve
              </Button>
            )}
            {!caseData.parentNotified && (
              <Button
                variant="contained"
                color="warning"
                startIcon={<NotificationsIcon />}
                onClick={handleNotifyParent}
              >
                Notify Parent
              </Button>
            )}
          </Box>
        }
      />

      <Paper sx={{ p: 3 }}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">Student ID</Typography>
            <Typography variant="body1">{caseData.studentId}</Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">Reported By</Typography>
            <Typography variant="body1">{caseData.reportedBy || 'N/A'}</Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">Category</Typography>
            <Typography variant="body1">{caseData.category || 'N/A'}</Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">Severity</Typography>
            <Chip
              label={caseData.severity || 'N/A'}
              size="small"
              color={caseData.severity === 'high' ? 'error' : caseData.severity === 'medium' ? 'warning' : 'default'}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">Status</Typography>
            <Chip
              label={caseData.status}
              size="small"
              color={caseData.status === 'resolved' ? 'success' : 'warning'}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">Incident Date</Typography>
            <Typography variant="body1">{caseData.incidentDate || 'N/A'}</Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">Resolved Date</Typography>
            <Typography variant="body1">{caseData.resolvedDate || 'N/A'}</Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">Parent Notified</Typography>
            <Chip
              label={caseData.parentNotified ? 'Yes' : 'No'}
              size="small"
              color={caseData.parentNotified ? 'success' : 'default'}
            />
          </Grid>
        </Grid>

        <Divider sx={{ my: 3 }} />

        <Typography variant="subtitle2" color="text.secondary">Description</Typography>
        <Typography variant="body1" sx={{ mt: 1 }}>
          {caseData.description || 'No description provided'}
        </Typography>

        <Box sx={{ mt: 2 }}>
          <Typography variant="subtitle2" color="text.secondary">Action Taken</Typography>
          <Typography variant="body1" sx={{ mt: 1 }}>
            {caseData.actionTaken || 'No action recorded'}
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
};

export default DisciplineDetailPage;
