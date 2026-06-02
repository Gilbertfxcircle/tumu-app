import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Divider,
  Table,
  TableBody,
  TableRow,
  TableCell,
  CircularProgress,
} from '@mui/material';
import PageHeader from '../../components/common/PageHeader';
import payrollService from '../../services/payrollService';
import type { Payslip } from '../../types';

const PayslipDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [payslips, setPayslips] = useState<Payslip[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPayslips = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const response = await payrollService.getPayslipsForRun(id);
        setPayslips(response.items);
      } catch {
        // Handle error
      } finally {
        setLoading(false);
      }
    };
    fetchPayslips();
  }, [id]);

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
        title="Payslip Details"
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Payroll Runs', path: '/payroll/runs' },
          { label: 'Payslips' },
        ]}
      />

      {payslips.map((payslip) => (
        <Paper key={payslip.id} sx={{ p: 3, mb: 2 }}>
          <Typography variant="h6" gutterBottom>
            Staff: {payslip.staffId}
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <Table size="small">
            <TableBody>
              <TableRow>
                <TableCell><strong>Basic Salary</strong></TableCell>
                <TableCell align="right">UGX {payslip.basicSalary.toLocaleString()}</TableCell>
              </TableRow>
              {payslip.allowances && Object.entries(payslip.allowances).map(([key, val]) => (
                <TableRow key={key}>
                  <TableCell sx={{ pl: 4 }}>+ {key}</TableCell>
                  <TableCell align="right">UGX {Number(val).toLocaleString()}</TableCell>
                </TableRow>
              ))}
              {payslip.deductions && Object.entries(payslip.deductions).map(([key, val]) => (
                <TableRow key={key}>
                  <TableCell sx={{ pl: 4 }}>- {key}</TableCell>
                  <TableCell align="right">UGX {Number(val).toLocaleString()}</TableCell>
                </TableRow>
              ))}
              <TableRow>
                <TableCell><strong>Net Salary</strong></TableCell>
                <TableCell align="right"><strong>UGX {payslip.netSalary.toLocaleString()}</strong></TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </Paper>
      ))}

      {payslips.length === 0 && (
        <Paper sx={{ p: 3 }}>
          <Typography color="text.secondary" align="center">
            No payslips found for this run.
          </Typography>
        </Paper>
      )}
    </Box>
  );
};

export default PayslipDetailPage;
