import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Button,
} from '@mui/material';
import PageHeader from '../../components/common/PageHeader';
import DataTable, { type Column } from '../../components/common/DataTable';
import payrollService from '../../services/payrollService';
import type { SalaryStructure } from '../../types';

const SalaryStructureListPage: React.FC = () => {
  const [structures, setStructures] = useState<SalaryStructure[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [total, setTotal] = useState(0);

  const fetchStructures = useCallback(async () => {
    setLoading(true);
    try {
      const response = await payrollService.getSalaryStructures({
        page,
        page_size: limit,
      });
      setStructures(response.items);
      setTotal(response.total);
    } catch {
      // Handle error silently
    } finally {
      setLoading(false);
    }
  }, [page, limit]);

  useEffect(() => {
    fetchStructures();
  }, [fetchStructures]);

  const columns: Column<SalaryStructure>[] = [
    { accessor: 'staffId', header: 'Staff ID' },
    {
      accessor: 'basicSalary',
      header: 'Basic Salary',
      render: (row) => `UGX ${row.basicSalary.toLocaleString()}`,
    },
    {
      accessor: 'netSalary',
      header: 'Net Salary',
      render: (row) => `UGX ${row.netSalary.toLocaleString()}`,
    },
  ];

  return (
    <Box>
      <PageHeader
        title="Salary Structures"
        subtitle={`${total} salary structures`}
        breadcrumbs={[{ label: 'Dashboard', path: '/' }, { label: 'Salary Structures' }]}
        actions={
          <Button variant="contained">
            Add Structure
          </Button>
        }
      />

      <DataTable<SalaryStructure>
        columns={columns}
        data={structures}
        loading={loading}
        pagination={{ page, limit, total }}
        onPageChange={setPage}
        onRowsPerPageChange={(newLimit) => { setLimit(newLimit); setPage(1); }}
      />
    </Box>
  );
};

export default SalaryStructureListPage;
