import React, { useState } from 'react';
import {
  Box,
  Stepper,
  Step,
  StepLabel,
  Button,
  Typography,
  TextField,
  Card,
  CardContent,
  Grid,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Alert,
  CircularProgress,
  Divider,
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { APP_NAME, GRADING_SYSTEMS } from '../../utils/constants';
import installationService from '../../services/installation.service';
import type { InstallationData } from '../../types';

const steps = ['School Information', 'Academic Configuration', 'Administrator Accounts', 'Review & Install'];

const ADMIN_ROLES = [
  { key: 'director', label: 'Director' },
  { key: 'headteacher', label: 'Headteacher' },
  { key: 'dos', label: 'Director of Studies' },
  { key: 'bursar', label: 'Bursar' },
];

const generatePassword = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#$!';
  let password = '';
  for (let i = 0; i < 12; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
};

const InstallationWizard: React.FC = () => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [installing, setInstalling] = useState(false);

  const { control, handleSubmit, watch, setValue, getValues, formState: { errors } } = useForm<{
    schoolName: string;
    motto: string;
    address: string;
    email: string;
    phone: string;
    registrationNumber: string;
    academicYearStart: string;
    academicYearEnd: string;
    numberOfTerms: number;
    gradingSystem: string;
    admins: Array<{
      role: string;
      firstName: string;
      lastName: string;
      email: string;
      phone: string;
      password: string;
    }>;
  }>({
    defaultValues: {
      schoolName: '',
      motto: '',
      address: '',
      email: '',
      phone: '',
      registrationNumber: '',
      academicYearStart: '',
      academicYearEnd: '',
      numberOfTerms: 3,
      gradingSystem: 'percentage',
      admins: ADMIN_ROLES.map((r) => ({
        role: r.key,
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        password: generatePassword(),
      })),
    },
  });

  const admins = watch('admins');

  const handleNext = () => {
    setActiveStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleInstall = async () => {
    setError(null);
    setInstalling(true);
    const values = getValues();
    const installData: InstallationData = {
      schoolInfo: {
        name: values.schoolName,
        motto: values.motto,
        address: values.address,
        email: values.email,
        phone: values.phone,
        registrationNumber: values.registrationNumber,
      },
      academicConfig: {
        academicYearStart: values.academicYearStart,
        academicYearEnd: values.academicYearEnd,
        numberOfTerms: values.numberOfTerms,
        gradingSystem: values.gradingSystem,
      },
      adminAccounts: values.admins,
    };

    try {
      await installationService.runInstallation(installData);
      navigate('/login', { state: { message: 'Installation complete! Please login with your admin credentials.' } });
    } catch (err: unknown) {
      const errorObj = err as { response?: { data?: { detail?: string } } };
      setError(errorObj?.response?.data?.detail || 'Installation failed. Please try again.');
    } finally {
      setInstalling(false);
    }
  };

  const renderStep1 = () => (
    <Grid container spacing={2}>
      <Grid item xs={12}>
        <Controller
          name="schoolName"
          control={control}
          rules={{ required: 'School name is required' }}
          render={({ field }) => (
            <TextField {...field} fullWidth label="School Name" error={!!errors.schoolName} helperText={errors.schoolName?.message} />
          )}
        />
      </Grid>
      <Grid item xs={12}>
        <Controller
          name="motto"
          control={control}
          render={({ field }) => <TextField {...field} fullWidth label="School Motto" />}
        />
      </Grid>
      <Grid item xs={12}>
        <Controller
          name="address"
          control={control}
          rules={{ required: 'Address is required' }}
          render={({ field }) => (
            <TextField {...field} fullWidth label="Address" multiline rows={2} error={!!errors.address} helperText={errors.address?.message} />
          )}
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <Controller
          name="email"
          control={control}
          rules={{ required: 'Email is required' }}
          render={({ field }) => (
            <TextField {...field} fullWidth label="School Email" type="email" error={!!errors.email} helperText={errors.email?.message} />
          )}
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <Controller
          name="phone"
          control={control}
          rules={{ required: 'Phone is required' }}
          render={({ field }) => (
            <TextField {...field} fullWidth label="Phone Number" error={!!errors.phone} helperText={errors.phone?.message} />
          )}
        />
      </Grid>
      <Grid item xs={12}>
        <Controller
          name="registrationNumber"
          control={control}
          render={({ field }) => <TextField {...field} fullWidth label="Registration Number" />}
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
            Click or drag to upload school logo (optional)
          </Typography>
        </Box>
      </Grid>
    </Grid>
  );

  const renderStep2 = () => (
    <Grid container spacing={2}>
      <Grid item xs={12} sm={6}>
        <Controller
          name="academicYearStart"
          control={control}
          rules={{ required: 'Start date is required' }}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              label="Academic Year Start"
              type="date"
              InputLabelProps={{ shrink: true }}
              error={!!errors.academicYearStart}
              helperText={errors.academicYearStart?.message}
            />
          )}
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <Controller
          name="academicYearEnd"
          control={control}
          rules={{ required: 'End date is required' }}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              label="Academic Year End"
              type="date"
              InputLabelProps={{ shrink: true }}
              error={!!errors.academicYearEnd}
              helperText={errors.academicYearEnd?.message}
            />
          )}
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <Controller
          name="numberOfTerms"
          control={control}
          render={({ field }) => (
            <FormControl fullWidth>
              <InputLabel>Number of Terms</InputLabel>
              <Select {...field} label="Number of Terms">
                <MenuItem value={2}>2 Terms</MenuItem>
                <MenuItem value={3}>3 Terms</MenuItem>
                <MenuItem value={4}>4 Terms</MenuItem>
              </Select>
            </FormControl>
          )}
        />
      </Grid>
      <Grid item xs={12} sm={6}>
        <Controller
          name="gradingSystem"
          control={control}
          render={({ field }) => (
            <FormControl fullWidth>
              <InputLabel>Grading System</InputLabel>
              <Select {...field} label="Grading System">
                {GRADING_SYSTEMS.map((gs) => (
                  <MenuItem key={gs.value} value={gs.value}>
                    {gs.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
        />
      </Grid>
    </Grid>
  );

  const renderStep3 = () => (
    <Box>
      {ADMIN_ROLES.map((role, index) => (
        <Box key={role.key} sx={{ mb: 3 }}>
          <Typography variant="subtitle1" fontWeight={600} sx={{ mb: 1 }}>
            {role.label}
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Controller
                name={`admins.${index}.firstName`}
                control={control}
                rules={{ required: 'First name is required' }}
                render={({ field }) => (
                  <TextField {...field} fullWidth label="First Name" size="small" />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Controller
                name={`admins.${index}.lastName`}
                control={control}
                rules={{ required: 'Last name is required' }}
                render={({ field }) => (
                  <TextField {...field} fullWidth label="Last Name" size="small" />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Controller
                name={`admins.${index}.email`}
                control={control}
                rules={{ required: 'Email is required' }}
                render={({ field }) => (
                  <TextField {...field} fullWidth label="Email" type="email" size="small" />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Controller
                name={`admins.${index}.phone`}
                control={control}
                render={({ field }) => (
                  <TextField {...field} fullWidth label="Phone" size="small" />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Controller
                name={`admins.${index}.password`}
                control={control}
                render={({ field }) => (
                  <TextField {...field} fullWidth label="Password (auto-generated)" size="small" />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Button
                variant="outlined"
                size="small"
                onClick={() => setValue(`admins.${index}.password`, generatePassword())}
              >
                Regenerate Password
              </Button>
            </Grid>
          </Grid>
          {index < ADMIN_ROLES.length - 1 && <Divider sx={{ mt: 2 }} />}
        </Box>
      ))}
    </Box>
  );

  const renderStep4 = () => {
    const values = getValues();
    return (
      <Box>
        <Typography variant="h6" gutterBottom>
          Review Installation Details
        </Typography>

        <Card variant="outlined" sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="subtitle2" color="primary" gutterBottom>
              School Information
            </Typography>
            <Typography variant="body2">Name: {values.schoolName}</Typography>
            <Typography variant="body2">Motto: {values.motto}</Typography>
            <Typography variant="body2">Address: {values.address}</Typography>
            <Typography variant="body2">Email: {values.email}</Typography>
            <Typography variant="body2">Phone: {values.phone}</Typography>
          </CardContent>
        </Card>

        <Card variant="outlined" sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="subtitle2" color="primary" gutterBottom>
              Academic Configuration
            </Typography>
            <Typography variant="body2">Year: {values.academicYearStart} to {values.academicYearEnd}</Typography>
            <Typography variant="body2">Terms: {values.numberOfTerms}</Typography>
            <Typography variant="body2">Grading: {values.gradingSystem}</Typography>
          </CardContent>
        </Card>

        <Card variant="outlined" sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant="subtitle2" color="primary" gutterBottom>
              Administrator Accounts
            </Typography>
            {admins.map((admin, i) => (
              <Typography key={i} variant="body2">
                {ADMIN_ROLES[i].label}: {admin.firstName} {admin.lastName} ({admin.email})
              </Typography>
            ))}
          </CardContent>
        </Card>
      </Box>
    );
  };

  const getStepContent = (step: number) => {
    switch (step) {
      case 0: return renderStep1();
      case 1: return renderStep2();
      case 2: return renderStep3();
      case 3: return renderStep4();
      default: return null;
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #0D47A1 0%, #1565C0 50%, #1E88E5 100%)',
        p: 2,
      }}
    >
      <Card sx={{ width: '100%', maxWidth: 800, p: 2 }}>
        <CardContent>
          {/* Header */}
          <Box textAlign="center" sx={{ mb: 3 }}>
            <Typography variant="h5" fontWeight={700} color="primary">
              {APP_NAME}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              System Installation Wizard
            </Typography>
          </Box>

          {/* Stepper */}
          <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          {/* Step Content */}
          <Box component="form" onSubmit={handleSubmit(handleInstall)}>
            {getStepContent(activeStep)}

            {/* Navigation Buttons */}
            <Box display="flex" justifyContent="space-between" sx={{ mt: 4 }}>
              <Button disabled={activeStep === 0} onClick={handleBack}>
                Back
              </Button>
              {activeStep === steps.length - 1 ? (
                <Button
                  variant="contained"
                  onClick={handleInstall}
                  disabled={installing}
                  startIcon={installing ? <CircularProgress size={16} /> : undefined}
                >
                  {installing ? 'Installing...' : 'Install ScholarGrid'}
                </Button>
              ) : (
                <Button variant="contained" onClick={handleNext}>
                  Next
                </Button>
              )}
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default InstallationWizard;
