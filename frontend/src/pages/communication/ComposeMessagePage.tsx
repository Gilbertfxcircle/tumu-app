import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  TextField,
  Paper,
  Typography,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import PageHeader from '../../components/common/PageHeader';
import communicationService from '../../services/communicationService';

const ComposeMessagePage: React.FC = () => {
  const navigate = useNavigate();
  const [recipientId, setRecipientId] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!recipientId) return;
    setLoading(true);
    try {
      await communicationService.sendMessage({
        recipient_id: recipientId,
        subject: subject || undefined,
        body: body || undefined,
      });
      navigate('/communication/messages');
    } catch {
      // Handle error
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <PageHeader
        title="Compose Message"
        subtitle="Send a new message"
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Messages', path: '/communication/messages' },
          { label: 'Compose' },
        ]}
      />

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          New Message
        </Typography>

        <Box display="flex" flexDirection="column" gap={2}>
          <TextField
            label="Recipient ID"
            value={recipientId}
            onChange={(e) => setRecipientId(e.target.value)}
            fullWidth
            required
          />
          <TextField
            label="Subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            fullWidth
          />
          <TextField
            label="Message Body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            fullWidth
            multiline
            rows={6}
          />
          <Box display="flex" gap={2}>
            <Button
              variant="contained"
              startIcon={<SendIcon />}
              onClick={handleSend}
              disabled={loading || !recipientId}
            >
              Send Message
            </Button>
            <Button
              variant="outlined"
              onClick={() => navigate('/communication/messages')}
            >
              Cancel
            </Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default ComposeMessagePage;
