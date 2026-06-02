import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Card,
  CardContent,
  Typography,
  Button,
  Box,
  Alert,
  TextField,
} from '@mui/material';
import authService from '../../services/auth.service';

const OTPVerificationPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const email = (location.state as { email?: string })?.email || '';

  const [otp, setOtp] = useState<string[]>(Array(6).fill(''));
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(60);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer((prev) => prev - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  const handleChange = (index: number, value: string) => {
    if (value.length > 1) {
      value = value.slice(-1);
    }
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const code = otp.join('');
    if (code.length !== 6) {
      setError('Please enter all 6 digits');
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const response = await authService.verifyOTP(email, code);
      navigate('/reset-password', { state: { token: response.token } });
    } catch (err: unknown) {
      const errorObj = err as { response?: { data?: { detail?: string } } };
      setError(errorObj?.response?.data?.detail || 'Invalid code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      await authService.forgotPassword(email);
      setResendTimer(60);
      setOtp(Array(6).fill(''));
    } catch {
      setError('Failed to resend code.');
    }
  };

  return (
    <Card elevation={8}>
      <CardContent sx={{ p: 4 }}>
        <Typography variant="h5" align="center" fontWeight={600} gutterBottom>
          Verify OTP
        </Typography>
        <Typography variant="body2" align="center" color="text.secondary" sx={{ mb: 3 }}>
          Enter the 6-digit code sent to {email || 'your email'}
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box display="flex" justifyContent="center" gap={1} sx={{ mb: 3 }}>
          {otp.map((digit, index) => (
            <TextField
              key={index}
              value={digit}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              inputRef={(el) => { inputRefs.current[index] = el; }}
              inputProps={{
                maxLength: 1,
                style: { textAlign: 'center', fontSize: '1.5rem', padding: '12px' },
              }}
              sx={{ width: 48 }}
              variant="outlined"
            />
          ))}
        </Box>

        <Button
          fullWidth
          variant="contained"
          size="large"
          onClick={handleVerify}
          disabled={loading || otp.join('').length !== 6}
          sx={{ mb: 2 }}
        >
          {loading ? 'Verifying...' : 'Verify Code'}
        </Button>

        <Box textAlign="center">
          {resendTimer > 0 ? (
            <Typography variant="body2" color="text.secondary">
              Resend code in {resendTimer}s
            </Typography>
          ) : (
            <Button variant="text" onClick={handleResend} size="small">
              Resend Code
            </Button>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default OTPVerificationPage;
