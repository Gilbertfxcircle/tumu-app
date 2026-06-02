import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  Avatar,
  Chip,
  Button,
  Divider,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import PageHeader from '../../components/common/PageHeader';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import staffService from '../../services/staff.service';
import type { Staff } from '../../types';
import { getInitials, formatDate } from '../../utils/formatters';

const StaffDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [staffMember, setStaffMember] = useState<Staff | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStaff = async () => {
      if (!id) return;
      try {
        const data = await staffService.getStaffMember(id);
        setStaffMember(data);
      } catch {
        navigate('/staff');
      } finally {
        setLoading(false);
      }
    };
    fetchStaff();
  }, [id, navigate]);

  if (loading) return <LoadingSpinner message="Loading staff profile..." />;
  if (!staffMember) return null;

  return (
    <Box>
      <PageHeader
        title={`${staffMember.firstName} ${staffMember.lastName}`}
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Staff', path: '/staff' },
          { label: `${staffMember.firstName} ${staffMember.lastName}` },
        ]}
        actions={
          <Box display="flex" gap={1}>
            <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/staff')}>
              Back
            </Button>
            <Button variant="contained" startIcon={<EditIcon />} onClick={() => navigate(`/staff/${id}/edit`)}>
              Edit
            </Button>
          </Box>
        }
      />

      {/* Staff Header Card */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box display="flex" alignItems="center" gap={3}>
            <Avatar
              sx={{ width: 80, height: 80, fontSize: '2rem', bgcolor: 'primary.main' }}
            >
              {getInitials(`${staffMember.firstName} ${staffMember.lastName}`)}
            </Avatar>
            <Box>
              <Typography variant="h5" fontWeight={600}>
                {staffMember.firstName} {staffMember.lastName}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Employee No: {staffMember.employeeNumber}
              </Typography>
              <Box display="flex" gap={1} sx={{ mt: 1 }}>
                <Chip label={staffMember.department} size="small" color="primary" variant="outlined" />
                <Chip label={staffMember.designation} size="small" variant="outlined" />
                <Chip
                  label={staffMember.status}
                  size="small"
                  color={staffMember.status === 'active' ? 'success' : 'default'}
                />
              </Box>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Details */}
      <Grid container spacing={3}>
        {/* Personal Info */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Personal Information
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Full Name</Typography>
                  <Typography variant="body2">{staffMember.firstName} {staffMember.lastName}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Department</Typography>
                  <Typography variant="body2">{staffMember.department}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Designation</Typography>
                  <Typography variant="body2">{staffMember.designation}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Qualification</Typography>
                  <Typography variant="body2">{staffMember.qualification}</Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Employment Details */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Employment Details
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Date Joined</Typography>
                  <Typography variant="body2">{formatDate(staffMember.dateJoined)}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Contract Type</Typography>
                  <Typography variant="body2">{staffMember.contractType}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Status</Typography>
                  <Typography variant="body2">{staffMember.status}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Employee No</Typography>
                  <Typography variant="body2">{staffMember.employeeNumber}</Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Subjects Teaching */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Subjects Teaching
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Typography variant="body2" color="text.secondary">
                Subject assignments will appear here.
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        {/* Schedule */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Schedule
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Typography variant="body2" color="text.secondary">
                Teaching schedule will appear here.
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default StaffDetailPage;
