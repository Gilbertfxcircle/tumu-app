import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Button,
  TextField,
  MenuItem,
  Grid,
  Paper,
  Typography,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PageHeader from '../../components/common/PageHeader';
import libraryService from '../../services/libraryService';

const CATEGORY_OPTIONS = [
  'Fiction',
  'Non-Fiction',
  'Science',
  'Mathematics',
  'History',
  'Literature',
  'Reference',
  'Textbook',
  'Other',
];

interface BookFormData {
  title: string;
  author: string;
  isbn: string;
  category: string;
  publisher: string;
  year_published: string;
  total_copies: string;
}

const BookFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState<BookFormData>({
    title: '',
    author: '',
    isbn: '',
    category: '',
    publisher: '',
    year_published: '',
    total_copies: '1',
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isEdit && id) {
      setLoading(true);
      libraryService.getBook(id).then((book) => {
        setFormData({
          title: book.title || '',
          author: book.author || '',
          isbn: book.isbn || '',
          category: book.category || '',
          publisher: book.publisher || '',
          year_published: book.yearPublished ? String(book.yearPublished) : '',
          total_copies: String(book.totalCopies || 1),
        });
      }).catch(() => {
        // Handle error
      }).finally(() => {
        setLoading(false);
      });
    }
  }, [isEdit, id]);

  const handleChange = (field: keyof BookFormData) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const payload = {
        title: formData.title,
        author: formData.author || undefined,
        isbn: formData.isbn || undefined,
        category: formData.category || undefined,
        publisher: formData.publisher || undefined,
        year_published: formData.year_published ? parseInt(formData.year_published) : undefined,
        total_copies: parseInt(formData.total_copies) || 1,
      };

      if (isEdit && id) {
        await libraryService.updateBook(id, payload);
      } else {
        await libraryService.createBook(payload);
      }
      navigate('/library/books');
    } catch {
      // Handle error
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Typography>Loading...</Typography>;
  }

  return (
    <Box>
      <PageHeader
        title={isEdit ? 'Edit Book' : 'Add Book'}
        subtitle={isEdit ? 'Update book information' : 'Add a new book to the catalog'}
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Library', path: '/library/books' },
          { label: isEdit ? 'Edit Book' : 'New Book' },
        ]}
        actions={
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/library/books')}
          >
            Back
          </Button>
        }
      />

      <Paper sx={{ p: 3, mt: 2 }}>
        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                label="Title"
                value={formData.title}
                onChange={handleChange('title')}
                fullWidth
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                label="Author"
                value={formData.author}
                onChange={handleChange('author')}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                label="ISBN"
                value={formData.isbn}
                onChange={handleChange('isbn')}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                label="Category"
                value={formData.category}
                onChange={handleChange('category')}
                fullWidth
                select
              >
                {CATEGORY_OPTIONS.map((cat) => (
                  <MenuItem key={cat} value={cat}>{cat}</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                label="Publisher"
                value={formData.publisher}
                onChange={handleChange('publisher')}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                label="Year Published"
                value={formData.year_published}
                onChange={handleChange('year_published')}
                fullWidth
                type="number"
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                label="Total Copies"
                value={formData.total_copies}
                onChange={handleChange('total_copies')}
                fullWidth
                type="number"
                required
                inputProps={{ min: 1 }}
              />
            </Grid>
            <Grid item xs={12}>
              <Box display="flex" gap={2} justifyContent="flex-end">
                <Button
                  variant="outlined"
                  onClick={() => navigate('/library/books')}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  startIcon={<SaveIcon />}
                  disabled={saving}
                >
                  {saving ? 'Saving...' : isEdit ? 'Update Book' : 'Add Book'}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Box>
  );
};

export default BookFormPage;
