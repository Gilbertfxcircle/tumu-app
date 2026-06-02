import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Button,
  TextField,
  Paper,
  Typography,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Divider,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import PageHeader from '../../components/common/PageHeader';
import academicService from '../../services/academicService';
import type { ClassInfo, Stream } from '../../types';

const ClassFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = !!id && id !== 'new';

  const [formData, setFormData] = useState({
    name: '',
    level: '',
    capacity: '',
    class_teacher_id: '',
  });
  const [streams, setStreams] = useState<Stream[]>([]);
  const [newStreamName, setNewStreamName] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      loadClass();
    }
  }, [id]);

  const loadClass = async () => {
    if (!id) return;
    try {
      const cls = await academicService.getClass(id);
      setFormData({
        name: cls.name,
        level: cls.level?.toString() || '',
        capacity: cls.capacity?.toString() || '',
        class_teacher_id: cls.classTeacherId || '',
      });
      setStreams(cls.streams || []);
    } catch {
      // Handle error
    }
  };

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        name: formData.name,
        level: formData.level ? parseInt(formData.level) : null,
        capacity: formData.capacity ? parseInt(formData.capacity) : null,
        class_teacher_id: formData.class_teacher_id || null,
      };

      if (isEdit && id) {
        await academicService.updateClass(id, payload);
      } else {
        await academicService.createClass(payload);
      }
      navigate('/academic/classes');
    } catch {
      // Handle error
    } finally {
      setLoading(false);
    }
  };

  const handleAddStream = async () => {
    if (!newStreamName.trim() || !id) return;
    try {
      const stream = await academicService.createStream(id, { name: newStreamName.trim() });
      setStreams((prev) => [...prev, stream]);
      setNewStreamName('');
    } catch {
      // Handle error
    }
  };

  const handleDeleteStream = async (streamId: string) => {
    try {
      await academicService.deleteStream(streamId);
      setStreams((prev) => prev.filter((s) => s.id !== streamId));
    } catch {
      // Handle error
    }
  };

  return (
    <Box>
      <PageHeader
        title={isEdit ? 'Edit Class' : 'Add Class'}
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Classes', path: '/academic/classes' },
          { label: isEdit ? 'Edit' : 'New' },
        ]}
      />

      <Paper sx={{ p: 3, mb: 3 }}>
        <form onSubmit={handleSubmit}>
          <Box display="flex" flexDirection="column" gap={2}>
            <TextField
              label="Class Name"
              value={formData.name}
              onChange={handleChange('name')}
              required
              fullWidth
            />
            <Box display="flex" gap={2}>
              <TextField
                label="Level"
                type="number"
                value={formData.level}
                onChange={handleChange('level')}
                fullWidth
              />
              <TextField
                label="Capacity"
                type="number"
                value={formData.capacity}
                onChange={handleChange('capacity')}
                fullWidth
              />
            </Box>
            <TextField
              label="Class Teacher ID"
              value={formData.class_teacher_id}
              onChange={handleChange('class_teacher_id')}
              fullWidth
            />
            <Box display="flex" gap={2} justifyContent="flex-end">
              <Button onClick={() => navigate('/academic/classes')}>Cancel</Button>
              <Button
                type="submit"
                variant="contained"
                startIcon={<SaveIcon />}
                disabled={loading}
              >
                {isEdit ? 'Update' : 'Create'}
              </Button>
            </Box>
          </Box>
        </form>
      </Paper>

      {isEdit && (
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Streams
          </Typography>
          <Box display="flex" gap={1} sx={{ mb: 2 }}>
            <TextField
              size="small"
              placeholder="Stream name..."
              value={newStreamName}
              onChange={(e) => setNewStreamName(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddStream(); } }}
            />
            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={handleAddStream}
              disabled={!newStreamName.trim()}
            >
              Add
            </Button>
          </Box>
          <Divider />
          <List>
            {streams.map((stream) => (
              <ListItem key={stream.id}>
                <ListItemText primary={stream.name} />
                <ListItemSecondaryAction>
                  <IconButton
                    edge="end"
                    color="error"
                    onClick={() => handleDeleteStream(stream.id)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </ListItemSecondaryAction>
              </ListItem>
            ))}
            {streams.length === 0 && (
              <ListItem>
                <ListItemText primary="No streams added yet" secondary="Add a stream above" />
              </ListItem>
            )}
          </List>
        </Paper>
      )}
    </Box>
  );
};

export default ClassFormPage;
