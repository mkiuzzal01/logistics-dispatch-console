import { useState, type FormEvent } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Divider,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import AdminPanelSettingsRoundedIcon from '@mui/icons-material/AdminPanelSettingsRounded';
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { DEMO_ACCOUNTS, isFirebaseConfigured } from '../config/env';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { clearAuthError, loginUser } from '../store/slices/authSlice';

interface FieldErrors {
  email?: string;
  password?: string;
}

function validateCredentials(email: string, password: string): FieldErrors {
  const errors: FieldErrors = {};
  const trimmedEmail = email.trim();

  if (!trimmedEmail) {
    errors.email = 'Email address is required.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  return errors;
}

export function LoginPage() {
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((state) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const handleEmailChange = (value: string) => {
    setEmail(value);
    if (fieldErrors.email) {
      setFieldErrors((prev) => ({ ...prev, email: undefined }));
    }
    if (error) {
      dispatch(clearAuthError());
    }
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    if (fieldErrors.password) {
      setFieldErrors((prev) => ({ ...prev, password: undefined }));
    }
    if (error) {
      dispatch(clearAuthError());
    }
  };

  const handleFillDemo = (role: 'admin' | 'user') => {
    const account = DEMO_ACCOUNTS[role];
    setEmail(account.email);
    setPassword(account.password);
    setFieldErrors({});
    if (error) {
      dispatch(clearAuthError());
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateCredentials(email, password);
    if (validation.email || validation.password) {
      setFieldErrors(validation);
      return;
    }

    setFieldErrors({});
    void dispatch(loginUser({ email, password }));
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: 2,
        py: 4,
        background:
          'radial-gradient(circle at top right, #E0F2FE 0%, #F4F6FA 42%, #EEF2FF 100%)',
      }}
    >
      <Card
        sx={{
          width: '100%',
          maxWidth: 460,
          boxShadow: '0 12px 32px rgba(15, 23, 42, 0.08)',
        }}
      >
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Stack spacing={3}>
            <Stack
              spacing={1}
              sx={{ alignItems: 'center', textAlign: 'center' }}
            >
              <Box
                sx={{
                  width: 52,
                  height: 52,
                  borderRadius: 3,
                  bgcolor: 'primary.main',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 6px 16px rgba(15, 76, 129, 0.25)',
                }}
              >
                <LocalShippingRoundedIcon fontSize="medium" />
              </Box>
              <Typography variant="h5" color="text.primary">
                DispatchFlow Console
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Sign in with your Dispatch Manager or Delivery Driver account
              </Typography>
            </Stack>

            {!isFirebaseConfigured && (
              <Alert severity="warning" variant="outlined">
                Firebase environment variables are currently set to placeholders.
                Update <code>VITE_FIREBASE_*</code> in <code>.env</code> (or
                Vercel project settings) to sign in.
              </Alert>
            )}

            {error && (
              <Alert
                severity="error"
                onClose={() => dispatch(clearAuthError())}
              >
                {error}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit} noValidate>
              <Stack spacing={2.25}>
                <TextField
                  label="Email Address"
                  type="email"
                  fullWidth
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => handleEmailChange(e.target.value)}
                  error={Boolean(fieldErrors.email)}
                  helperText={fieldErrors.email}
                  disabled={loading}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonOutlineRoundedIcon
                            fontSize="small"
                            color="action"
                          />
                        </InputAdornment>
                      ),
                    },
                  }}
                />

                <TextField
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  fullWidth
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => handlePasswordChange(e.target.value)}
                  error={Boolean(fieldErrors.password)}
                  helperText={fieldErrors.password}
                  disabled={loading}
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockOutlinedIcon fontSize="small" color="action" />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            aria-label={
                              showPassword ? 'Hide password' : 'Show password'
                            }
                            onClick={() => setShowPassword((prev) => !prev)}
                            edge="end"
                            size="small"
                          >
                            {showPassword ? (
                              <VisibilityOffOutlinedIcon fontSize="small" />
                            ) : (
                              <VisibilityOutlinedIcon fontSize="small" />
                            )}
                          </IconButton>
                        </InputAdornment>
                      ),
                    },
                  }}
                />

                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  fullWidth
                  disabled={loading}
                  sx={{ py: 1.25 }}
                >
                  {loading ? (
                    <Stack
                      direction="row"
                      spacing={1}
                      sx={{ alignItems: 'center' }}
                    >
                      <CircularProgress size={18} color="inherit" />
                      <span>Signing in...</span>
                    </Stack>
                  ) : (
                    'Sign In to Console'
                  )}
                </Button>
              </Stack>
            </Box>

            <Divider>
              <Typography variant="caption" color="text.secondary">
                QUICK DEMO CREDENTIALS
              </Typography>
            </Divider>

            <Stack spacing={1.25}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25}>
                <Button
                  variant="outlined"
                  color="primary"
                  fullWidth
                  size="small"
                  startIcon={<AdminPanelSettingsRoundedIcon />}
                  onClick={() => handleFillDemo('admin')}
                  disabled={loading}
                >
                  Fill Admin Demo
                </Button>
                <Button
                  variant="outlined"
                  color="secondary"
                  fullWidth
                  size="small"
                  startIcon={<LocalShippingRoundedIcon />}
                  onClick={() => handleFillDemo('user')}
                  disabled={loading}
                >
                  Fill Driver Demo
                </Button>
              </Stack>

              <Box
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  bgcolor: '#F8FAFC',
                  border: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: 'block' }}
                >
                  <strong>Admin (/admin):</strong> {DEMO_ACCOUNTS.admin.email}
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: 'block' }}
                >
                  <strong>Driver (/workspace):</strong>{' '}
                  {DEMO_ACCOUNTS.user.email}
                </Typography>
              </Box>
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}
