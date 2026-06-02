import React from 'react';
import { Card, CardContent, Typography, Grid, Box } from '@mui/material';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import MoneyOffIcon from '@mui/icons-material/MoneyOff';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { formatCurrency } from '../../../utils/formatters';
import type { FinanceOverviewData } from '../../../types';

interface FinanceOverviewProps {
  data?: FinanceOverviewData;
}

const FinanceOverview: React.FC<FinanceOverviewProps> = ({ data }) => {
  const stats = [
    { label: 'Total Revenue', value: formatCurrency(data?.totalRevenue ?? 0), icon: <AccountBalanceIcon />, color: '#388E3C' },
    { label: 'Outstanding Fees', value: formatCurrency(data?.outstandingFees ?? 0), icon: <MoneyOffIcon />, color: '#D32F2F' },
    { label: 'Monthly Expenses', value: formatCurrency(data?.monthlyExpenses ?? 0), icon: <ReceiptLongIcon />, color: '#F57C00' },
    { label: 'Collection Rate', value: `${data?.collectionRate ?? 0}%`, icon: <TrendingUpIcon />, color: '#1565C0' },
  ];

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" fontWeight={600} gutterBottom>
          Finance Overview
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
                  <Typography variant="subtitle2" fontWeight={700} lineHeight={1.2}>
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

export default FinanceOverview;
