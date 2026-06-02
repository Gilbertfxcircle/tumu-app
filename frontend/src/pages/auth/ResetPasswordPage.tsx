import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Box,
  Alert,
  LinearProgress,
} from '@mui/material';
import { useForm } from 'react-hook-form';
import authService from '../../services/auth.service';

interface ResetPasswordFormData {
  password: string;
  confirmPassword: string;
}

const getPasswordStrength = (password: string): { score: number; label: string; color: string } => {
  let score = 0;
  if (password.length >= 8) score += 25;
  if (/[A-Z]/.test(password)) score += 25;
  if (/[0-9]/.test(password)) score += 25;
  if (/[^A-Za-z0-9]/.test(password)) score += 25;

  if (score <= 25) return { score, label: 'Weak', color: 'error' };
  if (score <= 50) return { score, label: 'Fair', color: 'warning' };
  if (score <= 75) return { score, label: 'Good', color: 'info' };
  return { score, label: 'Strong', color: 'success' };
};

const ResetPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const token = (location.state as { token?: string })?.token || '';

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, watch, formState: { errors } } = useForm<ResetPasswordFormData>();
  const password = watch('password', '');
  const strength = getPasswordStrength(password);

  const onSubmit = async (data: ResetPasswordFormData) => {
    setError(null);
    setLoading(true);
    try {
      await authService.resetPassword(token, data.password);
      navigate('/login', { state: { message: 'Password reset successful. Please login.' } });
    } catch (err: unknown) {
      const errorObj = err as { response?: { data?: { detail?: string } } };
      setError(errorObj?.response?.data?.detail || 'Failed to reset password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card elevation={8}>
      <CardContent sx={{ p: 4 }}>
        <Typography variant="h5" align="center" fontWeight={600} gutterBottom>
          Reset Password
        </Typography>
        <Typography variant="body2" align="center" color="text.secondary" sx={{ mb: 3 }}>
          Enter your new password
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <TextField
            fullWidth
            label="New Password"
            type="password"
            margin="normal"
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 8, message: 'Password must be at least 8 characters' },
            })}
            error={!!errors.password}
            helperText={errors.password?.message}
          />

          {password && (
            <Box sx={{ mt: 1, mb: 1 }}>
              <Box display="flex" justifyContent="space-between" sx={{ mb: 0.5 }}>
                <Typography variant="caption">Password Strength</Typography>
                <Typography variant="caption" color={`${strength.color}.main`}>
                  {strength.label}
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={strength.score}
                color={strength.color as 'error' | 'warning' | 'info' | 'success'}
              />
            </Box>
          )}

          <TextField
            fullWidth
            label="Confirm Password"
            type="password"
            margin="normal"
            {...register('confirmPassword', {
              required: 'Please confirm your password',
              validate: (value) => value === password || 'Passwords do not match',
            })}
            error={!!errors.confirmPassword}
            helperText={errors.confirmPassword?.message}
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={loading}
            sx={{ mt: 3 }}
          >
            {loading ? 'Resetting...' : 'Reset Password'}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default ResetPasswordPage;
