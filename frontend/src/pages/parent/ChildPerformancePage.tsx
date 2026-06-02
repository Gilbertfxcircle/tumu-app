import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Paper,
  Typography,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  CircularProgress,
} from '@mui/material';
import PageHeader from '../../components/common/PageHeader';
import parentPortalService from '../../services/parentPortalService';

interface PerformanceRecord {
  exam_id: string;
  exam_name: string | null;
  subject_id: string | null;
  subject_name: string | null;
  marks: number | null;
  grade: string | null;
  remarks: string | null;
}

const ChildPerformancePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [records, setRecords] = useState<PerformanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPerformance = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const data = await parentPortalService.getChildPerformance(id);
        setRecords(data);
      } catch {
        // Handle error
      } finally {
        setLoading(false);
      }
    };
    fetchPerformance();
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
        title="Academic Performance"
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Parent Portal', path: '/parent' },
          { label: 'Performance' },
        ]}
      />

      <Paper sx={{ p: 2 }}>
        {records.length > 0 ? (
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Exam</TableCell>
                <TableCell>Subject</TableCell>
                <TableCell align="right">Marks</TableCell>
                <TableCell>Grade</TableCell>
                <TableCell>Remarks</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {records.map((record, idx) => (
                <TableRow key={idx}>
                  <TableCell>{record.exam_name || record.exam_id}</TableCell>
                  <TableCell>{record.subject_name || record.subject_id || '-'}</TableCell>
                  <TableCell align="right">{record.marks ?? '-'}</TableCell>
                  <TableCell>{record.grade || '-'}</TableCell>
                  <TableCell>{record.remarks || '-'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
            No exam results found.
          </Typography>
        )}
      </Paper>
    </Box>
  );
};

export default ChildPerformancePage;
