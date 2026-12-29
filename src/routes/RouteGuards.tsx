import { Box, CircularProgress, Stack, Typography } from '@mui/material';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAppSelector } from '../store/hooks';
import type { UserRole } from '../types/shipment';

function AuthLoadingScreen() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
      }}
    >
      <Stack spacing={2} sx={{ alignItems: 'center' }}>
        <CircularProgress size={36} />
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ fontWeight: 500 }}
        >
          Verifying authentication session...
        </Typography>
      </Stack>
    </Box>
  );
}

function getHomeRouteForRole(role: UserRole): string {
  return role === 'admin' ? '/admin' : '/workspace';
}

interface RequireRoleProps {
  allowedRole: UserRole;
}

export function RequireRole({ allowedRole }: RequireRoleProps) {
  const location = useLocation();
  const { user, role, initializing } = useAppSelector((state) => state.auth);

  // Hold rendering until Firebase resolves the persisted session to prevent /login flicker.
  if (initializing) {
    return <AuthLoadingScreen />;
  }

  if (!user || !role) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (role !== allowedRole) {
    return <Navigate to={getHomeRouteForRole(role)} replace />;
  }

  return <Outlet />;
}

export function RedirectIfAuthenticated() {
  const { user, role, initializing } = useAppSelector((state) => state.auth);

  if (initializing) {
    return <AuthLoadingScreen />;
  }

  if (user && role) {
    return <Navigate to={getHomeRouteForRole(role)} replace />;
  }

  return <Outlet />;
}

export function DefaultRouteRedirect() {
  const { user, role, initializing } = useAppSelector((state) => state.auth);

  if (initializing) {
    return <AuthLoadingScreen />;
  }

  if (user && role) {
    return <Navigate to={getHomeRouteForRole(role)} replace />;
  }

  return <Navigate to="/login" replace />;
}
