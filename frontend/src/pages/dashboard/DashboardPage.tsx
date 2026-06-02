import React, { useState, useEffect } from 'react';
import { Box, Grid, Typography } from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import LocalLibraryIcon from '@mui/icons-material/LocalLibrary';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import GavelIcon from '@mui/icons-material/Gavel';
import DirectionsBusIcon from '@mui/icons-material/DirectionsBus';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import SecurityIcon from '@mui/icons-material/Security';
import EventIcon from '@mui/icons-material/Event';
import PageHeader from '../../components/common/PageHeader';
import StatCard from './components/StatCard';
import AcademicStats from './components/AcademicStats';
import FinanceOverview from './components/FinanceOverview';
import QuickActions from './components/QuickActions';
import { useAuth } from '../../hooks/useAuth';
import dashboardService from '../../services/dashboard.service';
import type { DashboardStats } from '../../types';
import { formatDate } from '../../utils/formatters';

const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await dashboardService.getDashboardStats();
        setStats(data);
      } catch {
        // Silently fail, show empty state
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <Box>
      <PageHeader
        title="School Command Center"
        subtitle={`${greeting()}, ${user?.firstName || 'User'}! Today is ${formatDate(new Date().toISOString(), 'dddd, MMMM D, YYYY')}`}
      />

      {/* Quick Actions */}
      <Box sx={{ mb: 3 }}>
        <QuickActions />
      </Box>

      {/* Main Stats Grid */}
      <Grid container spacing={3}>
        {/* Academic Stats */}
        <Grid item xs={12} md={6}>
          <AcademicStats data={stats?.academicStats} />
        </Grid>

        {/* Finance Overview */}
        <Grid item xs={12} md={6}>
          <FinanceOverview data={stats?.financeOverview} />
        </Grid>

        {/* Stat Cards */}
        <Grid item xs={12} sm={6} md={4} lg={3}>
          <StatCard
            title="Staff Present"
            value={stats?.staffStatus?.presentToday ?? 0}
            subtitle={`${stats?.staffStatus?.totalStaff ?? 0} total staff`}
            icon={<PeopleIcon />}
            color="#1565C0"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={3}>
          <StatCard
            title="Library"
            value={stats?.libraryStats?.borrowedBooks ?? 0}
            subtitle="Books currently borrowed"
            icon={<LocalLibraryIcon />}
            color="#388E3C"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={3}>
          <StatCard
            title="Clinic Alerts"
            value={stats?.clinicAlerts ?? 0}
            subtitle="Active medical cases"
            icon={<LocalHospitalIcon />}
            color="#D32F2F"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={3}>
          <StatCard
            title="Discipline Cases"
            value={stats?.disciplineCases ?? 0}
            subtitle="Pending cases"
            icon={<GavelIcon />}
            color="#F57C00"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={3}>
          <StatCard
            title="Transport"
            value={stats?.transportStatus ?? 0}
            subtitle="Active routes"
            icon={<DirectionsBusIcon />}
            color="#7B1FA2"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={3}>
          <StatCard
            title="Visitors Today"
            value={stats?.visitorCount ?? 0}
            subtitle="Checked in"
            icon={<PersonAddIcon />}
            color="#00838F"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={3}>
          <StatCard
            title="Security Alerts"
            value={stats?.securityAlerts ?? 0}
            subtitle="Require attention"
            icon={<SecurityIcon />}
            color="#C62828"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={4} lg={3}>
          <StatCard
            title="Upcoming Events"
            value={stats?.upcomingEvents ?? 0}
            subtitle="This week"
            icon={<EventIcon />}
            color="#1565C0"
          />
        </Grid>
      </Grid>

      {loading && (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 2, textAlign: 'center' }}>
          Loading dashboard data...
        </Typography>
      )}
    </Box>
  );
};

export default DashboardPage;
