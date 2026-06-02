import React from 'react';
import { Card, CardContent, Typography, Grid, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import FactCheckIcon from '@mui/icons-material/FactCheck';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import PaymentIcon from '@mui/icons-material/Payment';
import CampaignIcon from '@mui/icons-material/Campaign';
import AssessmentIcon from '@mui/icons-material/Assessment';
import { useAuth } from '../../../hooks/useAuth';
import { PERMISSIONS } from '../../../utils/constants';

const QuickActions: React.FC = () => {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();

  const actions = [
    {
      label: 'Record Attendance',
      icon: <FactCheckIcon />,
      path: '/attendance/record',
      permission: PERMISSIONS.ATTENDANCE_RECORD,
      color: '#1565C0',
    },
    {
      label: 'Add Student',
      icon: <PersonAddIcon />,
      path: '/students/new',
      permission: PERMISSIONS.STUDENTS_CREATE,
      color: '#388E3C',
    },
    {
      label: 'Record Payment',
      icon: <PaymentIcon />,
      path: '/payments/new',
      permission: PERMISSIONS.PAYMENTS_RECORD,
      color: '#F57C00',
    },
    {
      label: 'Create Announcement',
      icon: <CampaignIcon />,
      path: '/communication/new',
      permission: PERMISSIONS.COMMUNICATION_MANAGE,
      color: '#7B1FA2',
    },
    {
      label: 'View Reports',
      icon: <AssessmentIcon />,
      path: '/report-cards',
      permission: PERMISSIONS.REPORT_CARDS_VIEW,
      color: '#00838F',
    },
  ];

  const visibleActions = actions.filter((a) => hasPermission(a.permission));

  if (visibleActions.length === 0) return null;

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" fontWeight={600} gutterBottom>
          Quick Actions
        </Typography>
        <Grid container spacing={1}>
          {visibleActions.map((action) => (
            <Grid item xs={6} sm={4} md={2.4} key={action.label}>
              <Button
                variant="outlined"
                fullWidth
                startIcon={action.icon}
                onClick={() => navigate(action.path)}
                sx={{
                  py: 1.5,
                  flexDirection: 'column',
                  gap: 0.5,
                  borderColor: `${action.color}40`,
                  color: action.color,
                  '&:hover': {
                    borderColor: action.color,
                    bgcolor: `${action.color}08`,
                  },
                  '& .MuiButton-startIcon': {
                    margin: 0,
                  },
                }}
              >
                <Typography variant="caption" sx={{ mt: 0.5 }}>
                  {action.label}
                </Typography>
              </Button>
            </Grid>
          ))}
        </Grid>
      </CardContent>
    </Card>
  );
};

export default QuickActions;
