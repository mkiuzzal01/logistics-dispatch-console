import { useState, type ReactNode } from 'react';
import {
  AppBar,
  Box,
  Button,
  Chip,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material';
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import RouteRoundedIcon from '@mui/icons-material/RouteRounded';
import SyncRoundedIcon from '@mui/icons-material/SyncRounded';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { selectShipmentsMeta } from '../../store/selectors/shipmentSelectors';
import { logoutUser } from '../../store/slices/authSlice';
import {
  resetAllShipmentsState,
  seedShipments,
} from '../../store/slices/shipmentsSlice';

interface AppLayoutProps {
  title: string;
  roleLabel: string;
  bannerText: string;
  children: ReactNode;
}

export function AppLayout({
  title,
  roleLabel,
  bannerText,
  children,
}: AppLayoutProps) {
  const dispatch = useAppDispatch();
  const { user, role, loading: authLoading } = useAppSelector(
    (state) => state.auth,
  );
  const { loading: seeding, seeded, lastSyncedAt } = useAppSelector(
    selectShipmentsMeta,
  );
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const isAdmin = role === 'admin';
  const formattedSyncTime = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  const handleLogout = () => {
    void dispatch(logoutUser());
  };

  const handleResetDemoData = () => {
    setConfirmResetOpen(false);
    dispatch(resetAllShipmentsState());
    void dispatch(seedShipments(true));
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          bgcolor: isAdmin ? 'primary.main' : 'secondary.dark',
          borderBottom: '1px solid rgba(255, 255, 255, 0.14)',
        }}
      >
        <Toolbar sx={{ gap: 1.5, minHeight: { xs: 60, sm: 64 } }}>
          <Stack
            direction="row"
            spacing={1.25}
            sx={{ alignItems: 'center', flexGrow: 1, minWidth: 0 }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 36,
                height: 36,
                borderRadius: 2,
                bgcolor: 'rgba(255, 255, 255, 0.16)',
                flexShrink: 0,
              }}
            >
              {isAdmin ? (
                <LocalShippingRoundedIcon fontSize="small" />
              ) : (
                <RouteRoundedIcon fontSize="small" />
              )}
            </Box>

            <Typography
              variant="h6"
              noWrap
              sx={{ fontSize: { xs: '1rem', sm: '1.125rem' } }}
            >
              {title}
            </Typography>

            <Chip
              size="small"
              label={roleLabel}
              sx={{
                display: { xs: 'none', md: 'inline-flex' },
                bgcolor: 'rgba(255, 255, 255, 0.18)',
                color: '#FFFFFF',
                fontWeight: 600,
                border: '1px solid rgba(255, 255, 255, 0.22)',
              }}
            />
          </Stack>

          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <Tooltip
              title={
                seeding
                  ? 'Syncing initial dataset from DummyJSON'
                  : seeded
                    ? `Redux state synced with localStorage${formattedSyncTime ? ` (${formattedSyncTime})` : ''}`
                    : 'Waiting for dataset'
              }
            >
              <Chip
                size="small"
                icon={
                  <SyncRoundedIcon
                    sx={{
                      color: '#FFFFFF !important',
                      fontSize: '0.95rem !important',
                    }}
                  />
                }
                label={
                  seeding
                    ? 'Syncing...'
                    : formattedSyncTime
                      ? `Synced ${formattedSyncTime}`
                      : 'Redux Live'
                }
                sx={{
                  display: { xs: 'none', sm: 'inline-flex' },
                  bgcolor: 'rgba(255, 255, 255, 0.12)',
                  color: '#FFFFFF',
                  fontWeight: 500,
                }}
              />
            </Tooltip>

            {isAdmin && (
              <Tooltip title="Reset shipments and re-seed from DummyJSON">
                <IconButton
                  color="inherit"
                  size="small"
                  aria-label="Reset demo data"
                  onClick={() => setConfirmResetOpen(true)}
                  disabled={seeding}
                  sx={{
                    bgcolor: 'rgba(255, 255, 255, 0.1)',
                    '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.2)' },
                  }}
                >
                  <RestartAltRoundedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}

            {user?.email && (
              <Typography
                variant="body2"
                noWrap
                sx={{
                  display: { xs: 'none', sm: 'block' },
                  color: 'rgba(255, 255, 255, 0.9)',
                  maxWidth: 200,
                  px: 0.75,
                }}
              >
                {user.email}
              </Typography>
            )}

            <Button
              color="inherit"
              variant="outlined"
              size="small"
              startIcon={<LogoutRoundedIcon fontSize="small" />}
              onClick={handleLogout}
              disabled={authLoading}
              sx={{
                borderColor: 'rgba(255, 255, 255, 0.36)',
                bgcolor: 'rgba(255, 255, 255, 0.08)',
                '&:hover': {
                  borderColor: '#FFFFFF',
                  bgcolor: 'rgba(255, 255, 255, 0.18)',
                },
              }}
            >
              Logout
            </Button>
          </Stack>
        </Toolbar>
      </AppBar>

      <Container
        maxWidth="xl"
        sx={{
          flexGrow: 1,
          py: { xs: 2, sm: 3 },
          px: { xs: 1.5, sm: 3 },
        }}
      >
        <Box
          sx={{
            mb: 2.5,
            px: 2,
            py: 1.1,
            borderRadius: 2,
            bgcolor: isAdmin ? '#EFF6FF' : '#F0FDFA',
            border: '1px solid',
            borderColor: isAdmin ? '#BFDBFE' : '#CCFBF1',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1,
          }}
        >
          <Typography
            variant="body2"
            sx={{
              color: isAdmin ? '#1E3A8A' : '#115E59',
              fontWeight: 500,
            }}
          >
            {bannerText}
          </Typography>
          <Typography
            variant="caption"
            sx={{
              color: 'text.secondary',
              display: { xs: 'inline', md: 'none' },
            }}
          >
            {roleLabel}
          </Typography>
        </Box>

        {children}
      </Container>

      <Dialog
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Reset Dispatch Dataset?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This clears local edits in Redux and localStorage, then fetches a
            fresh batch of recipients and carts from DummyJSON.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setConfirmResetOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            color="primary"
            onClick={handleResetDemoData}
          >
            Reset &amp; Re-seed
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
