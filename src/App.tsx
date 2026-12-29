import { Suspense, lazy, useEffect } from 'react';
import { Box, CircularProgress } from '@mui/material';
import { Route, Routes } from 'react-router-dom';
import { resolveRoleFromEmail } from './config/env';
import {
  DefaultRouteRedirect,
  RedirectIfAuthenticated,
  RequireRole,
} from './routes/RouteGuards';
import { subscribeToAuthChanges } from './services/firebaseAuth';
import { useAppDispatch } from './store/hooks';
import { setAuthSession } from './store/slices/authSlice';
import {
  reconcileDriverOwnership,
  seedShipments,
} from './store/slices/shipmentsSlice';

const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((mod) => ({ default: mod.LoginPage })),
);
const DriverWorkspacePage = lazy(() =>
  import('./pages/DriverWorkspacePage').then((mod) => ({
    default: mod.DriverWorkspacePage,
  })),
);
const AdminConsolePage = lazy(() =>
  import('./pages/AdminConsolePage').then((mod) => ({
    default: mod.AdminConsolePage,
  })),
);

function RouteSuspenseFallback() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <CircularProgress size={32} />
    </Box>
  );
}

export function App() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    // Seed DummyJSON shipments once when Redux/localStorage is empty.
    void dispatch(seedShipments());

    const unsubscribe = subscribeToAuthChanges((authUser) => {
      dispatch(setAuthSession(authUser));
      // Bind pre-assigned stops to the signed-in driver's Firebase UID.
      if (authUser && resolveRoleFromEmail(authUser.email) === 'user') {
        dispatch(reconcileDriverOwnership({ uid: authUser.uid }));
      }
    });

    return () => {
      unsubscribe();
    };
  }, [dispatch]);

  return (
    <Suspense fallback={<RouteSuspenseFallback />}>
      <Routes>
        <Route element={<RedirectIfAuthenticated />}>
          <Route path="/login" element={<LoginPage />} />
        </Route>

        <Route element={<RequireRole allowedRole="user" />}>
          <Route path="/workspace" element={<DriverWorkspacePage />} />
        </Route>

        <Route element={<RequireRole allowedRole="admin" />}>
          <Route path="/admin" element={<AdminConsolePage />} />
        </Route>

        <Route path="/" element={<DefaultRouteRedirect />} />
        <Route path="*" element={<DefaultRouteRedirect />} />
      </Routes>
    </Suspense>
  );
}

export default App;
