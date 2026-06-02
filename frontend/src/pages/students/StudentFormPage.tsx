import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Grid,
  TextField,
  Button,
  Typography,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Alert,
  Divider,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import { useForm, Controller } from 'react-hook-form';
import PageHeader from '../../components/common/PageHeader';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import studentService from '../../services/student.service';
import type { Student } from '../../types';
import { GENDER_OPTIONS, BLOOD_TYPES } from '../../utils/constants';

interface StudentFormData {
  admissionNumber: string;
  firstName: string;
  lastName: string;
  dob: string;
  gender: string;
  nationality: string;
  religion: string;
  classId: string;
  streamId: string;
  parentName: string;
  parentPhone: string;
  parentEmail: string;
  parentRelationship: string;
  bloodType: string;
  allergies: string;
  medicalConditions: string;
}

const StudentFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [loading, setLoading] = useState(isEditing);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { control, handleSubmit, reset, formState: { errors } } = useForm<StudentFormData>({
    defaultValues: {
      admissionNumber: '',
      firstName: '',
      lastName: '',
      dob: '',
      gender: '',
      nationality: 'Ugandan',
      religion: '',
      classId: '',
      streamId: '',
      parentName: '',
      parentPhone: '',
      parentEmail: '',
      parentRelationship: '',
      bloodType: '',
      allergies: '',
      medicalConditions: '',
    },
  });

  useEffect(() => {
    if (isEditing && id) {
      const fetchStudent = async () => {
        try {
          const student = await studentService.getStudent(id);
          reset({
            admissionNumber: student.admissionNumber,
            firstName: student.firstName,
            lastName: student.lastName,
            dob: student.dob,
            gender: student.gender,
            nationality: student.nationality,
            religion: student.religion,
            classId: student.classId,
            streamId: student.streamId,
            parentName: '',
            parentPhone: '',
            parentEmail: '',
            parentRelationship: '',
            bloodType: '',
            allergies: '',
            medicalConditions: '',
          });
        } catch {
          navigate('/students');
        } finally {
          setLoading(false);
        }
      };
      fetchStudent();
    }
  }, [id, isEditing, navigate, reset]);

  const onSubmit = async (data: StudentFormData) => {
    setError(null);
    setSubmitting(true);
    try {
      const studentData: Partial<Student> = {
        admissionNumber: data.admissionNumber,
        firstName: data.firstName,
        lastName: data.lastName,
        dob: data.dob,
        gender: data.gender,
        nationality: data.nationality,
        religion: data.religion,
        classId: data.classId,
        streamId: data.streamId,
      };

      if (isEditing && id) {
        await studentService.updateStudent(id, studentData);
      } else {
        await studentService.createStudent(studentData);
      }
      navigate('/students');
    } catch (err: unknown) {
      const errorObj = err as { response?: { data?: { detail?: string } } };
      setError(errorObj?.response?.data?.detail || 'Failed to save student. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading student data..." />;

  return (
    <Box>
      <PageHeader
        title={isEditing ? 'Edit Student' : 'Add New Student'}
        breadcrumbs={[
          { label: 'Dashboard', path: '/' },
          { label: 'Students', path: '/students' },
          { label: isEditing ? 'Edit' : 'New Student' },
        ]}
      />

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Box component="form" onSubmit={handleSubmit(onSubmit)}>
        {/* Personal Details */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Personal Details
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={4}>
                <Controller
                  name="admissionNumber"
                  control={control}
                  rules={{ required: 'Admission number is required' }}
                  render={({ field }) => (
                    <TextField {...field} fullWidth label="Admission Number" error={!!errors.admissionNumber} helperText={errors.admissionNumber?.message} />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Controller
                  name="firstName"
                  control={control}
                  rules={{ required: 'First name is required' }}
                  render={({ field }) => (
                    <TextField {...field} fullWidth label="First Name" error={!!errors.firstName} helperText={errors.firstName?.message} />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Controller
                  name="lastName"
                  control={control}
                  rules={{ required: 'Last name is required' }}
                  render={({ field }) => (
                    <TextField {...field} fullWidth label="Last Name" error={!!errors.lastName} helperText={errors.lastName?.message} />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Controller
                  name="dob"
                  control={control}
                  rules={{ required: 'Date of birth is required' }}
                  render={({ field }) => (
                    <TextField {...field} fullWidth label="Date of Birth" type="date" InputLabelProps={{ shrink: true }} error={!!errors.dob} helperText={errors.dob?.message} />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Controller
                  name="gender"
                  control={control}
                  rules={{ required: 'Gender is required' }}
                  render={({ field }) => (
                    <FormControl fullWidth error={!!errors.gender}>
                      <InputLabel>Gender</InputLabel>
                      <Select {...field} label="Gender">
                        {GENDER_OPTIONS.map((opt) => (
                          <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Controller
                  name="nationality"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} fullWidth label="Nationality" />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Controller
                  name="religion"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} fullWidth label="Religion" />
                  )}
                />
              </Grid>
              <Grid item xs={12}>
                <Box
                  sx={{
                    border: '2px dashed',
                    borderColor: 'divider',
                    borderRadius: 2,
                    p: 3,
                    textAlign: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Click to upload student photo (optional)
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Academic */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Academic Details
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="classId"
                  control={control}
                  rules={{ required: 'Class is required' }}
                  render={({ field }) => (
                    <FormControl fullWidth error={!!errors.classId}>
                      <InputLabel>Class</InputLabel>
                      <Select {...field} label="Class">
                        <MenuItem value="s1">Senior 1</MenuItem>
                        <MenuItem value="s2">Senior 2</MenuItem>
                        <MenuItem value="s3">Senior 3</MenuItem>
                        <MenuItem value="s4">Senior 4</MenuItem>
                        <MenuItem value="s5">Senior 5</MenuItem>
                        <MenuItem value="s6">Senior 6</MenuItem>
                      </Select>
                    </FormControl>
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="streamId"
                  control={control}
                  render={({ field }) => (
                    <FormControl fullWidth>
                      <InputLabel>Stream</InputLabel>
                      <Select {...field} label="Stream">
                        <MenuItem value="a">Stream A</MenuItem>
                        <MenuItem value="b">Stream B</MenuItem>
                        <MenuItem value="c">Stream C</MenuItem>
                      </Select>
                    </FormControl>
                  )}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Parent/Guardian */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Parent / Guardian
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="parentName"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} fullWidth label="Parent/Guardian Name" />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="parentPhone"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} fullWidth label="Phone Number" />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="parentEmail"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} fullWidth label="Email" type="email" />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="parentRelationship"
                  control={control}
                  render={({ field }) => (
                    <FormControl fullWidth>
                      <InputLabel>Relationship</InputLabel>
                      <Select {...field} label="Relationship">
                        <MenuItem value="father">Father</MenuItem>
                        <MenuItem value="mother">Mother</MenuItem>
                        <MenuItem value="guardian">Guardian</MenuItem>
                        <MenuItem value="uncle">Uncle</MenuItem>
                        <MenuItem value="aunt">Aunt</MenuItem>
                        <MenuItem value="sibling">Sibling</MenuItem>
                      </Select>
                    </FormControl>
                  )}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Medical */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Medical Information
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={4}>
                <Controller
                  name="bloodType"
                  control={control}
                  render={({ field }) => (
                    <FormControl fullWidth>
                      <InputLabel>Blood Type</InputLabel>
                      <Select {...field} label="Blood Type">
                        {BLOOD_TYPES.map((bt) => (
                          <MenuItem key={bt} value={bt}>{bt}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Controller
                  name="allergies"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} fullWidth label="Allergies" />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Controller
                  name="medicalConditions"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} fullWidth label="Medical Conditions" />
                  )}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <Divider sx={{ mb: 3 }} />

        {/* Actions */}
        <Box display="flex" justifyContent="flex-end" gap={2}>
          <Button
            variant="outlined"
            startIcon={<CancelIcon />}
            onClick={() => navigate('/students')}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            startIcon={<SaveIcon />}
            disabled={submitting}
          >
            {submitting ? 'Saving...' : isEditing ? 'Update Student' : 'Create Student'}
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default StudentFormPage;
