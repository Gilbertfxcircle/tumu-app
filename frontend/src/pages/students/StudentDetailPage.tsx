import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  Tabs,
  Tab,
  Avatar,
  Chip,
  Button,
  Divider,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import PageHeader from '../../components/common/PageHeader';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import studentService from '../../services/student.service';
import type { Student } from '../../types';
import { getInitials, formatDate } from '../../utils/formatters';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => {
  if (value !== index) return null;
  return <Box sx={{ py: 3 }}>{children}</Box>;
};

const StudentDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);

  useEffect(() => {
    const fetchStudent = async () => {
      if (!id) return;
      try {
        const data = await studentService.getStudent(id);
        setStudent(data);
      } catch {
        navigate('/students');
      } finally {
        setLoading(false);
      }
    };
    fetchStudent();
  }, [id, navigate]);

  if (loading) return <LoadingSpinner message="Loading student profile..." />;
  if (!student) return null;

  return (
    <Box>
      <PageHeader
        title={`${student.firstName} ${student.lastName}`}
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Students', path: '/students' },
          { label: `${student.firstName} ${student.lastName}` },
        ]}
        actions={
          <Box display="flex" gap={1}>
            <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/students')}>
              Back
            </Button>
            <Button variant="contained" startIcon={<EditIcon />} onClick={() => navigate(`/students/${id}/edit`)}>
              Edit
            </Button>
          </Box>
        }
      />

      {/* Student Header Card */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box display="flex" alignItems="center" gap={3}>
            <Avatar
              src={student.photoUrl}
              sx={{ width: 80, height: 80, fontSize: '2rem', bgcolor: 'primary.main' }}
            >
              {getInitials(`${student.firstName} ${student.lastName}`)}
            </Avatar>
            <Box>
              <Typography variant="h5" fontWeight={600}>
                {student.firstName} {student.lastName}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Admission No: {student.admissionNumber}
              </Typography>
              <Box display="flex" gap={1} sx={{ mt: 1 }}>
                <Chip label={student.className} size="small" color="primary" variant="outlined" />
                <Chip label={student.streamName} size="small" variant="outlined" />
                <Chip
                  label={student.status}
                  size="small"
                  color={student.status === 'active' ? 'success' : 'default'}
                />
              </Box>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Card>
        <Tabs value={tabValue} onChange={(_, v) => setTabValue(v)} sx={{ px: 2, pt: 1 }}>
          <Tab label="Personal Info" />
          <Tab label="Academic" />
          <Tab label="Attendance" />
          <Tab label="Fees" />
          <Tab label="Discipline" />
          <Tab label="Medical" />
        </Tabs>
        <Divider />
        <CardContent>
          <TabPanel value={tabValue} index={0}>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6} md={4}>
                <Typography variant="caption" color="text.secondary">Date of Birth</Typography>
                <Typography variant="body1">{formatDate(student.dob)}</Typography>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Typography variant="caption" color="text.secondary">Gender</Typography>
                <Typography variant="body1">{student.gender}</Typography>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Typography variant="caption" color="text.secondary">Nationality</Typography>
                <Typography variant="body1">{student.nationality}</Typography>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Typography variant="caption" color="text.secondary">Religion</Typography>
                <Typography variant="body1">{student.religion}</Typography>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Typography variant="caption" color="text.secondary">Enrollment Date</Typography>
                <Typography variant="body1">{formatDate(student.enrollmentDate)}</Typography>
              </Grid>
            </Grid>
          </TabPanel>

          <TabPanel value={tabValue} index={1}>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <Typography variant="caption" color="text.secondary">Class</Typography>
                <Typography variant="body1">{student.className}</Typography>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="caption" color="text.secondary">Stream</Typography>
                <Typography variant="body1">{student.streamName}</Typography>
              </Grid>
              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                  Academic records, subjects, and grades will appear here.
                </Typography>
              </Grid>
            </Grid>
          </TabPanel>

          <TabPanel value={tabValue} index={2}>
            <Typography variant="body2" color="text.secondary">
              Attendance records and charts will appear here.
            </Typography>
          </TabPanel>

          <TabPanel value={tabValue} index={3}>
            <Typography variant="body2" color="text.secondary">
              Fee balance and payment history will appear here.
            </Typography>
          </TabPanel>

          <TabPanel value={tabValue} index={4}>
            <Typography variant="body2" color="text.secondary">
              Discipline cases will appear here.
            </Typography>
          </TabPanel>

          <TabPanel value={tabValue} index={5}>
            <Typography variant="body2" color="text.secondary">
              Medical records will appear here.
            </Typography>
          </TabPanel>
        </CardContent>
      </Card>
    </Box>
  );
};

export default StudentDetailPage;
