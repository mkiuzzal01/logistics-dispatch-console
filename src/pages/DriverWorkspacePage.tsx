import { useEffect, useState } from 'react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Alert, Box, Button, Skeleton, Stack, Typography } from '@mui/material';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import { EmptyStatePanel } from '../components/common/EmptyStatePanel';
import { AppLayout } from '../components/layout/AppLayout';
import { DriverKpiCards } from '../components/workspace/DriverKpiCards';
import { DriverRouteChart } from '../components/workspace/DriverRouteChart';
import { FailureReasonDialog } from '../components/workspace/FailureReasonDialog';
import { SortableStopCard } from '../components/workspace/SortableStopCard';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  selectAssignedDriverShipments,
  selectDriverKpis,
  selectShipmentsMeta,
} from '../store/selectors/shipmentSelectors';
import {
  markStopDelivered,
  markStopFailed,
  reconcileDriverOwnership,
  reorderDriverRoute,
  seedShipments,
  updateShipmentStatus,
} from '../store/slices/shipmentsSlice';
import type { Shipment } from '../types/shipment';

export function DriverWorkspacePage() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const { loading, error, seeded } = useAppSelector(selectShipmentsMeta);
  const assignedStops = useAppSelector(selectAssignedDriverShipments);
  const kpis = useAppSelector(selectDriverKpis);

  const [failingStop, setFailingStop] = useState<Shipment | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  useEffect(() => {
    if (user?.uid) {
      dispatch(reconcileDriverOwnership({ uid: user.uid }));
    }
  }, [dispatch, user?.uid]);

  useEffect(() => {
    if (!seeded) {
      void dispatch(seedShipments());
    }
  }, [dispatch, seeded]);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) {
      return;
    }

    dispatch(
      reorderDriverRoute({
        activeId: String(active.id),
        overId: String(over.id),
      }),
    );
  };

  const handleDeliver = (shipmentId: string) => {
    dispatch(markStopDelivered({ shipmentId }));
  };

  const handleConfirmFailure = (shipmentId: string, driverNote: string) => {
    dispatch(markStopFailed({ shipmentId, driverNote }));
    setFailingStop(null);
  };

  const handleReopenStop = (shipmentId: string) => {
    dispatch(
      updateShipmentStatus({
        shipmentId,
        status: 'Out for Delivery',
      }),
    );
  };

  return (
    <AppLayout
      title="Driver Route Workspace"
      roleLabel="Normal User: Delivery Driver"
      bannerText="Driver Workspace • Drag stops vertically to sequence your route, inspect manifests, and record delivery outcomes."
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

        <DriverKpiCards kpis={kpis} />

        <DriverRouteChart stops={assignedStops} kpis={kpis} />

        <Box>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={0.5}
            sx={{
              justifyContent: 'space-between',
              alignItems: { xs: 'flex-start', sm: 'center' },
              mb: 1.5,
            }}
          >
            <Box>
              <Typography variant="h6">
                My Assigned Route Sequence (Drag &amp; Drop to Reorder)
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Order changes save immediately to Redux and persist across reloads.
              </Typography>
            </Box>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontWeight: 600 }}
            >
              {assignedStops.length}{' '}
              {assignedStops.length === 1 ? 'stop' : 'stops'} assigned
            </Typography>
          </Stack>

          {loading && !seeded ? (
            <Stack spacing={1.5}>
              {[1, 2, 3].map((item) => (
                <Skeleton
                  key={item}
                  variant="rounded"
                  height={96}
                  sx={{ borderRadius: 2.5 }}
                />
              ))}
            </Stack>
          ) : assignedStops.length === 0 ? (
            <EmptyStatePanel
              title="No delivery stops assigned yet"
              description="Ask the Dispatch Manager to drag shipments from the Unassigned Pool into your Active Driver Queue on /admin."
              icon={<LocalShippingOutlinedIcon sx={{ fontSize: 40 }} />}
            />
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={assignedStops.map((stop) => stop.id)}
                strategy={verticalListSortingStrategy}
              >
                <Stack spacing={1.5}>
                  {assignedStops.map((shipment, index) => (
                    <SortableStopCard
                      key={shipment.id}
                      shipment={shipment}
                      sequenceNumber={index + 1}
                      onDeliver={handleDeliver}
                      onReportFail={setFailingStop}
                      onReopenStop={handleReopenStop}
                    />
                  ))}
                </Stack>
              </SortableContext>
            </DndContext>
          )}
        </Box>
      </Stack>

      <FailureReasonDialog
        shipment={failingStop}
        onClose={() => setFailingStop(null)}
        onConfirm={handleConfirmFailure}
      />
    </AppLayout>
  );
}
