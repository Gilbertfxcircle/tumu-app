import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Tabs,
  Tab,
  Chip,
  IconButton,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import MarkEmailReadIcon from '@mui/icons-material/MarkEmailRead';
import PageHeader from '../../components/common/PageHeader';
import DataTable, { type Column } from '../../components/common/DataTable';
import communicationService from '../../services/communicationService';
import type { Message } from '../../types';

const MessageListPage: React.FC = () => {
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(25);
  const [total, setTotal] = useState(0);
  const [tab, setTab] = useState(0); // 0 = inbox, 1 = sent

  const fetchMessages = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, page_size: limit };
      const response = tab === 0
        ? await communicationService.getInboxMessages(params)
        : await communicationService.getSentMessages(params);
      setMessages(response.items);
      setTotal(response.total);
    } catch {
      // Handle error silently
    } finally {
      setLoading(false);
    }
  }, [page, limit, tab]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const handleMarkRead = async (id: string) => {
    try {
      await communicationService.markAsRead(id);
      fetchMessages();
    } catch {
      // Handle error
    }
  };

  const columns: Column<Message>[] = [
    { accessor: 'subject', header: 'Subject' },
    {
      accessor: 'senderId',
      header: tab === 0 ? 'From' : 'To',
      render: (row) => tab === 0 ? row.senderId : row.recipientId,
    },
    {
      accessor: 'isRead',
      header: 'Status',
      render: (row) => (
        <Chip
          label={row.isRead ? 'Read' : 'Unread'}
          size="small"
          color={row.isRead ? 'default' : 'primary'}
          variant="outlined"
        />
      ),
    },
    { accessor: 'sentAt', header: 'Date' },
    {
      accessor: 'id',
      header: 'Actions',
      render: (row) => (
        <Box>
          {tab === 0 && !row.isRead && (
            <IconButton size="small" onClick={(e) => { e.stopPropagation(); handleMarkRead(row.id); }}>
              <MarkEmailReadIcon fontSize="small" />
            </IconButton>
          )}
        </Box>
      ),
    },
  ];

  return (
    <Box>
      <PageHeader
        title="Messages"
        subtitle={`${total} messages`}
        breadcrumbs={[{ label: 'Dashboard', path: '/' }, { label: 'Messages' }]}
        actions={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate('/communication/messages/compose')}
          >
            Compose
          </Button>
        }
      />

      <Tabs value={tab} onChange={(_, v) => { setTab(v); setPage(1); }} sx={{ mb: 2 }}>
        <Tab label="Inbox" />
        <Tab label="Sent" />
      </Tabs>

      <DataTable<Message>
        columns={columns}
        data={messages}
        loading={loading}
        pagination={{ page, limit, total }}
        onPageChange={setPage}
        onRowsPerPageChange={(newLimit) => { setLimit(newLimit); setPage(1); }}
      />
    </Box>
  );
};

export default MessageListPage;
