import { useEffect } from 'react';
import {
  Alert,
  Box,
  Button,
  Paper,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import { AdminAnalyticsCharts } from '../components/admin/AdminAnalyticsCharts';
import { AdminKpiCards } from '../components/admin/AdminKpiCards';
import { DispatchBoard } from '../components/admin/DispatchBoard';
import { MasterShipmentTable } from '../components/admin/MasterShipmentTable';
import { ShipmentTableToolbar } from '../components/admin/ShipmentTableToolbar';
import { AppLayout } from '../components/layout/AppLayout';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  selectAdminChartData,
  selectAdminMisKpis,
  selectAllShipments,
  selectAssignedDriverShipments,
  selectAvailableCities,
  selectFilteredShipments,
  selectShipmentFilters,
  selectShipmentsMeta,
  selectUnassignedShipments,
} from '../store/selectors/shipmentSelectors';
import {
  assignShipmentToDriver,
  reorderDriverRoute,
  resetFilters,
  seedShipments,
  setCityFilter,
  setPriorityFilter,
  setSearchFilter,
  setStatusFilter,
  unassignShipment,
  updateShipmentPriority,
  updateShipmentStatus,
} from '../store/slices/shipmentsSlice';
import type { ShipmentPriority, ShipmentStatus } from '../types/shipment';

export function AdminConsolePage() {
  const dispatch = useAppDispatch();
  const { loading, error, seeded } = useAppSelector(selectShipmentsMeta);
  const allShipments = useAppSelector(selectAllShipments);
  const misKpis = useAppSelector(selectAdminMisKpis);
  const chartData = useAppSelector(selectAdminChartData);
  const unassignedShipments = useAppSelector(selectUnassignedShipments);
  const assignedShipments = useAppSelector(selectAssignedDriverShipments);
  const filteredShipments = useAppSelector(selectFilteredShipments);
  const availableCities = useAppSelector(selectAvailableCities);
  const filters = useAppSelector(selectShipmentFilters);

  useEffect(() => {
    if (!seeded) {
      void dispatch(seedShipments());
    }
  }, [dispatch, seeded]);

  const handleAssign = (shipmentId: string, targetIndex?: number) => {
    dispatch(assignShipmentToDriver({ shipmentId, targetIndex }));
  };

  const handleUnassign = (shipmentId: string) => {
    dispatch(unassignShipment({ shipmentId }));
  };

  const handleReorderQueue = (activeId: string, overId: string) => {
    dispatch(reorderDriverRoute({ activeId, overId }));
  };

  const handlePriorityChange = (
    shipmentId: string,
    priority: ShipmentPriority,
  ) => {
    dispatch(updateShipmentPriority({ shipmentId, priority }));
  };

  const handleStatusChange = (shipmentId: string, status: ShipmentStatus) => {
    dispatch(
      updateShipmentStatus({
        shipmentId,
        status,
        driverNote:
          status === 'Failed' ? 'Marked failed by dispatcher' : undefined,
      }),
    );
  };

  return (
    <AppLayout
      title="DispatchFlow Console"
      roleLabel="Admin: Dispatch Manager"
      bannerText="Logistics MIS Control Center • Monitor fleet KPIs, assign routes to drivers, and manage parcel priorities live."
    >
      <Stack spacing={3}>
        {error && (
          <Alert
            severity="error"
            action={
              <Button
                color="inherit"
                size="small"
                onClick={() => void dispatch(seedShipments(true))}
              >
                Retry
              </Button>
            }
          >
            {error}
          </Alert>
        )}

        {loading && !seeded ? (
          <Stack spacing={2}>
            <Skeleton variant="rounded" height={110} />
            <Skeleton variant="rounded" height={240} />
            <Skeleton variant="rounded" height={360} />
          </Stack>
        ) : (
          <>
            <AdminKpiCards kpis={misKpis} />

            <AdminAnalyticsCharts
              chartData={chartData}
              activeStatus={filters.status}
              activePriority={filters.priority}
              activeCity={filters.city}
              onSelectStatus={(val) => dispatch(setStatusFilter(val))}
              onSelectPriority={(val) => dispatch(setPriorityFilter(val))}
              onSelectCity={(val) => dispatch(setCityFilter(val))}
            />

            <DispatchBoard
              unassignedShipments={unassignedShipments}
              assignedShipments={assignedShipments}
              onAssign={handleAssign}
              onUnassign={handleUnassign}
              onReorderQueue={handleReorderQueue}
            />

            <Box>
              <Typography variant="h6" sx={{ mb: 1.5 }}>
                Master Shipment Table
              </Typography>

              <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
                <ShipmentTableToolbar
                  filters={filters}
                  misKpis={misKpis}
                  availableCities={availableCities}
                  totalCount={allShipments.length}
                  filteredCount={filteredShipments.length}
                  onSearchChange={(val) => dispatch(setSearchFilter(val))}
                  onStatusChange={(val) => dispatch(setStatusFilter(val))}
                  onPriorityChange={(val) => dispatch(setPriorityFilter(val))}
                  onCityChange={(val) => dispatch(setCityFilter(val))}
                  onResetFilters={() => dispatch(resetFilters())}
                />

                <MasterShipmentTable
                  shipments={filteredShipments}
                  onPriorityChange={handlePriorityChange}
                  onStatusChange={handleStatusChange}
                  onResetFilters={() => dispatch(resetFilters())}
                />
              </Paper>
            </Box>
          </>
        )}
      </Stack>
    </AppLayout>
  );
}
