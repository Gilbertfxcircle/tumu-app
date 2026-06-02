import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Button,
  TextField,
  Paper,
  Typography,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import PageHeader from '../../components/common/PageHeader';
import communicationService from '../../services/communicationService';

const AnnouncementFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id;

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [targetAudience, setTargetAudience] = useState('all');
  const [priority, setPriority] = useState('normal');
  const [publishDate, setPublishDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      loadAnnouncement();
    }
  }, [id]);

  const loadAnnouncement = async () => {
    if (!id) return;
    try {
      const announcement = await communicationService.getAnnouncement(id);
      setTitle(announcement.title);
      setContent(announcement.content || '');
      setTargetAudience(announcement.targetAudience || 'all');
      setPriority(announcement.priority);
      setPublishDate(announcement.publishDate || '');
      setExpiryDate(announcement.expiryDate || '');
    } catch {
      // Handle error
    }
  };

  const handleSubmit = async () => {
    if (!title) return;
    setLoading(true);
    try {
      const data = {
        title,
        content: content || undefined,
        target_audience: targetAudience,
        priority,
        publish_date: publishDate || undefined,
        expiry_date: expiryDate || undefined,
      };

      if (isEdit && id) {
        await communicationService.updateAnnouncement(id, data);
      } else {
        await communicationService.createAnnouncement(data);
      }
      navigate('/communication/announcements');
    } catch {
      // Handle error
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <PageHeader
        title={isEdit ? 'Edit Announcement' : 'New Announcement'}
        subtitle={isEdit ? 'Update announcement details' : 'Create a new announcement'}
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Announcements', path: '/communication/announcements' },
          { label: isEdit ? 'Edit' : 'New' },
        ]}
      />

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Announcement Details
        </Typography>

        <Box display="flex" flexDirection="column" gap={2}>
          <TextField
            label="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            fullWidth
            required
          />
          <TextField
            label="Content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            fullWidth
            multiline
            rows={4}
          />
          <Box display="flex" gap={2}>
            <FormControl fullWidth>
              <InputLabel>Target Audience</InputLabel>
              <Select value={targetAudience} onChange={(e) => setTargetAudience(e.target.value)} label="Target Audience">
                <MenuItem value="all">Everyone</MenuItem>
                <MenuItem value="students">Students</MenuItem>
                <MenuItem value="staff">Staff</MenuItem>
                <MenuItem value="parents">Parents</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Priority</InputLabel>
              <Select value={priority} onChange={(e) => setPriority(e.target.value)} label="Priority">
                <MenuItem value="low">Low</MenuItem>
                <MenuItem value="normal">Normal</MenuItem>
                <MenuItem value="high">High</MenuItem>
              </Select>
            </FormControl>
          </Box>
          <Box display="flex" gap={2}>
            <TextField
              label="Publish Date"
              type="datetime-local"
              value={publishDate}
              onChange={(e) => setPublishDate(e.target.value)}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              label="Expiry Date"
              type="datetime-local"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
          </Box>
          <Box display="flex" gap={2}>
            <Button
              variant="contained"
              startIcon={<SaveIcon />}
              onClick={handleSubmit}
              disabled={loading || !title}
            >
              {isEdit ? 'Update' : 'Create'} Announcement
            </Button>
            <Button
              variant="outlined"
              onClick={() => navigate('/communication/announcements')}
            >
              Cancel
            </Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default AnnouncementFormPage;
