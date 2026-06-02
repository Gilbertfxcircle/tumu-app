import React from 'react';
import { Card, CardContent, Typography, Grid, Box } from '@mui/material';
import SchoolIcon from '@mui/icons-material/School';
import FactCheckIcon from '@mui/icons-material/FactCheck';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import ClassIcon from '@mui/icons-material/Class';
import type { AcademicStatsData } from '../../../types';

interface AcademicStatsProps {
  data?: AcademicStatsData;
}

const AcademicStats: React.FC<AcademicStatsProps> = ({ data }) => {
  const stats = [
    { label: 'Total Students', value: data?.totalStudents ?? 0, icon: <SchoolIcon />, color: '#1565C0' },
    { label: "Today's Attendance", value: `${data?.todayAttendance ?? 0}%`, icon: <FactCheckIcon />, color: '#388E3C' },
    { label: 'Average Pass Rate', value: `${data?.averagePassRate ?? 0}%`, icon: <TrendingUpIcon />, color: '#F57C00' },
    { label: 'Active Classes', value: data?.activeClasses ?? 0, icon: <ClassIcon />, color: '#7B1FA2' },
  ];

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" fontWeight={600} gutterBottom>
          Academic Overview
        </Typography>
        <Grid container spacing={2}>
          {stats.map((stat) => (
            <Grid item xs={6} key={stat.label}>
              <Box display="flex" alignItems="center" gap={1.5}>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    bgcolor: `${stat.color}15`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: stat.color,
                  }}
                >
                  {stat.icon}
                </Box>
                <Box>
                  <Typography variant="h6" fontWeight={700} lineHeight={1.2}>
                    {stat.value}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {stat.label}
                  </Typography>
                </Box>
              </Box>
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  );
};

export default AcademicStats;
