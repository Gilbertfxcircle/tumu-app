import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  CardActions,
  Button,
  Typography,
  Grid,
  CircularProgress,
  Chip,
} from '@mui/material';
import SchoolIcon from '@mui/icons-material/School';
import PageHeader from '../../components/common/PageHeader';
import parentPortalService from '../../services/parentPortalService';
import type { ChildSummary } from '../../types';

const ParentDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [children, setChildren] = useState<ChildSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchChildren = async () => {
      setLoading(true);
      try {
        const data = await parentPortalService.getChildren();
        setChildren(data);
      } catch {
        // Handle error
      } finally {
        setLoading(false);
      }
    };
    fetchChildren();
  }, []);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" p={4}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader
        title="My Children"
        subtitle="Overview of your children's academic progress"
        breadcrumbs={[{ label: 'Dashboard', path: '/' }, { label: 'Parent Portal' }]}
      />

      <Grid container spacing={3}>
        {children.map((child) => (
          <Grid item xs={12} sm={6} md={4} key={child.studentId}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" gap={1} mb={1}>
                  <SchoolIcon color="primary" />
                  <Typography variant="h6">
                    {child.firstName} {child.lastName}
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Admission: {child.admissionNumber}
                </Typography>
                {child.className && (
                  <Typography variant="body2" color="text.secondary">
                    Class: {child.className}
                  </Typography>
                )}
                <Box mt={1}>
                  <Chip
                    label={child.status}
                    size="small"
                    color={child.status === 'active' ? 'success' : 'default'}
                    variant="outlined"
                  />
                </Box>
              </CardContent>
              <CardActions>
                <Button
                  size="small"
                  onClick={() => navigate(`/parent/child/${child.studentId}/performance`)}
                >
                  Performance
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}

        {children.length === 0 && (
          <Grid item xs={12}>
            <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
              No children linked to your account.
            </Typography>
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

export default ParentDashboardPage;
