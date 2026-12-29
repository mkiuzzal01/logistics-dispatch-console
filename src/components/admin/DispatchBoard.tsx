import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  pointerWithin,
  rectIntersection,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Box,
  Chip,
  Grid,
  IconButton,
  Paper,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import AddCircleOutlineRoundedIcon from '@mui/icons-material/AddCircleOutlineRounded';
import DragIndicatorRoundedIcon from '@mui/icons-material/DragIndicatorRounded';
import InboxOutlinedIcon from '@mui/icons-material/InboxOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import RemoveCircleOutlineRoundedIcon from '@mui/icons-material/RemoveCircleOutlineRounded';
import { DEMO_ACCOUNTS } from '../../config/env';
import type { Shipment } from '../../types/shipment';
import { formatCityPostal, formatCurrency } from '../../utils/formatters';
import { EmptyStatePanel } from '../common/EmptyStatePanel';
import { PriorityChip, StatusChip } from '../common/StatusChip';

const POOL_DROPPABLE_ID = 'unassigned-pool';
const QUEUE_DROPPABLE_ID = 'driver-queue';

interface DispatchBoardProps {
  unassignedShipments: Shipment[];
  assignedShipments: Shipment[];
  onAssign: (shipmentId: string, targetIndex?: number) => void;
  onUnassign: (shipmentId: string) => void;
  onReorderQueue: (activeId: string, overId: string) => void;
}

// Prefer pointer containment over rect overlap for scrollable drop containers.
const boardCollisionDetection: CollisionDetection = (args) => {
  const pointerCollisions = pointerWithin(args);
  if (pointerCollisions.length > 0) {
    return pointerCollisions;
  }
  return rectIntersection(args);
};

interface DraggablePoolCardProps {
  shipment: Shipment;
  onQuickAssign: (shipmentId: string) => void;
}

function DraggablePoolCard({
  shipment,
  onQuickAssign,
}: DraggablePoolCardProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: shipment.id,
    data: { container: 'pool', shipment },
  });

  const priorityAccent =
    shipment.priority === 'Express'
      ? '#D97706'
      : shipment.priority === 'Fragile'
        ? '#BE185D'
        : '#CBD5E1';

  return (
    <Paper
      ref={setNodeRef}
      variant="outlined"
      {...attributes}
      {...listeners}
      sx={{
        p: 1.25,
        cursor: isDragging ? 'grabbing' : 'grab',
        opacity: isDragging ? 0.35 : 1,
        bgcolor: 'background.paper',
        borderLeft: `3px solid ${priorityAccent}`,
        touchAction: 'none',
        transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
        '&:hover': {
          borderColor: 'primary.light',
          boxShadow: '0 2px 8px rgba(15, 23, 42, 0.06)',
        },
      }}
    >
      <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
        <DragIndicatorRoundedIcon
          fontSize="small"
          sx={{ color: 'text.disabled', flexShrink: 0 }}
        />

        <Box sx={{ minWidth: 0, flexGrow: 1 }}>
          <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
            <Typography
              variant="body2"
              noWrap
              sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}
            >
              {shipment.trackingId}
            </Typography>
            <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
              {shipment.recipient.fullName}
            </Typography>
          </Stack>
          <Typography
            variant="caption"
            color="text.secondary"
            noWrap
            sx={{ display: 'block' }}
          >
            {shipment.recipient.address.address},{' '}
            {formatCityPostal(shipment.recipient.address)} &bull;{' '}
            {formatCurrency(shipment.codAmount)}
          </Typography>
        </Box>

        <PriorityChip priority={shipment.priority} />

        <Tooltip title="Assign to active driver queue">
          <IconButton
            size="small"
            color="primary"
            aria-label={`Assign ${shipment.trackingId}`}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onQuickAssign(shipment.id);
            }}
          >
            <AddCircleOutlineRoundedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Stack>
    </Paper>
  );
}

interface SortableQueueCardProps {
  shipment: Shipment;
  index: number;
  onQuickUnassign: (shipmentId: string) => void;
}

function SortableQueueCard({
  shipment,
  index,
  onQuickUnassign,
}: SortableQueueCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: shipment.id,
    data: { container: 'queue', shipment },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <Paper
      ref={setNodeRef}
      style={style}
      variant="outlined"
      {...attributes}
      {...listeners}
      sx={{
        p: 1.25,
        cursor: isDragging ? 'grabbing' : 'grab',
        opacity: isDragging ? 0.35 : 1,
        bgcolor: '#FFFFFF',
        borderColor: '#BAE6FD',
        touchAction: 'none',
        '&:hover': {
          borderColor: 'primary.main',
          boxShadow: '0 2px 8px rgba(15, 76, 129, 0.08)',
        },
      }}
    >
      <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
        <DragIndicatorRoundedIcon
          fontSize="small"
          sx={{ color: 'text.disabled', flexShrink: 0 }}
        />

        <Box
          sx={{
            width: 22,
            height: 22,
            borderRadius: '50%',
            bgcolor: 'primary.main',
            color: '#FFFFFF',
            fontSize: '0.72rem',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          {index + 1}
        </Box>

        <Box sx={{ minWidth: 0, flexGrow: 1 }}>
          <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center' }}>
            <Typography
              variant="body2"
              noWrap
              sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}
            >
              {shipment.trackingId}
            </Typography>
            <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
              {shipment.recipient.fullName}
            </Typography>
          </Stack>
          <Typography
            variant="caption"
            color="text.secondary"
            noWrap
            sx={{ display: 'block' }}
          >
            {shipment.recipient.address.address},{' '}
            {formatCityPostal(shipment.recipient.address)} &bull;{' '}
            {formatCurrency(shipment.codAmount)}
          </Typography>
        </Box>

        <StatusChip status={shipment.status} />

        <Tooltip title="Return shipment to unassigned pool">
          <IconButton
            size="small"
            color="default"
            aria-label={`Unassign ${shipment.trackingId}`}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onQuickUnassign(shipment.id);
            }}
          >
            <RemoveCircleOutlineRoundedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Stack>
    </Paper>
  );
}

function DragOverlayCard({ shipment }: { shipment: Shipment }) {
  return (
    <Paper
      elevation={6}
      sx={{
        p: 1.35,
        borderRadius: 2,
        border: '1.5px solid',
        borderColor: 'primary.main',
        bgcolor: '#FFFFFF',
        width: 360,
        maxWidth: '85vw',
      }}
    >
      <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
        <DragIndicatorRoundedIcon fontSize="small" color="primary" />
        <Box sx={{ minWidth: 0, flexGrow: 1 }}>
          <Typography variant="body2" noWrap sx={{ fontWeight: 700 }}>
            {shipment.trackingId} &bull; {shipment.recipient.fullName}
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            noWrap
            sx={{ display: 'block' }}
          >
            {shipment.recipient.address.address} &bull;{' '}
            {formatCurrency(shipment.codAmount)}
          </Typography>
        </Box>
        <PriorityChip priority={shipment.priority} />
      </Stack>
    </Paper>
  );
}

export function DispatchBoard({
  unassignedShipments,
  assignedShipments,
  onAssign,
  onUnassign,
  onReorderQueue,
}: DispatchBoardProps) {
  const [activeShipment, setActiveShipment] = useState<Shipment | null>(null);

  const poolCodTotal = unassignedShipments.reduce(
    (sum, item) => sum + item.codAmount,
    0,
  );
  const queueCodTotal = assignedShipments.reduce(
    (sum, item) => sum + item.codAmount,
    0,
  );

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const { setNodeRef: setPoolRef, isOver: isOverPool } = useDroppable({
    id: POOL_DROPPABLE_ID,
    data: { container: 'pool' },
  });

  const { setNodeRef: setQueueRef, isOver: isOverQueue } = useDroppable({
    id: QUEUE_DROPPABLE_ID,
    data: { container: 'queue' },
  });

  const handleDragStart = (event: DragStartEvent) => {
    const shipment = event.active.data.current?.shipment as
      | Shipment
      | undefined;
    setActiveShipment(shipment ?? null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveShipment(null);
    const { active, over } = event;
    if (!over) {
      return;
    }

    const activeContainer = active.data.current?.container as
      | 'pool'
      | 'queue'
      | undefined;
    const overContainer = over.data.current?.container as
      | 'pool'
      | 'queue'
      | undefined;

    const activeId = String(active.id);
    const overId = String(over.id);

    const droppedIntoQueue =
      overId === QUEUE_DROPPABLE_ID || overContainer === 'queue';
    const droppedIntoPool =
      overId === POOL_DROPPABLE_ID || overContainer === 'pool';

    if (activeContainer === 'pool' && droppedIntoQueue) {
      const targetIndex = assignedShipments.findIndex(
        (item) => item.id === overId,
      );
      onAssign(activeId, targetIndex >= 0 ? targetIndex : undefined);
      return;
    }

    if (activeContainer === 'queue' && droppedIntoPool) {
      onUnassign(activeId);
      return;
    }

    if (
      activeContainer === 'queue' &&
      overContainer === 'queue' &&
      activeId !== overId
    ) {
      onReorderQueue(activeId, overId);
    }
  };

  return (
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
        <Typography variant="h6">
          Split-Screen Drag-and-Drop Dispatch Board
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Drag parcels into the Driver Queue to dispatch immediately to /workspace
        </Typography>
      </Stack>

      <DndContext
        sensors={sensors}
        collisionDetection={boardCollisionDetection}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={() => setActiveShipment(null)}
      >
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper
              ref={setPoolRef}
              variant="outlined"
              sx={{
                p: 2,
                height: '100%',
                bgcolor: isOverPool ? '#F1F5F9' : 'background.paper',
                borderColor: isOverPool ? 'primary.main' : 'divider',
                borderWidth: isOverPool ? 2 : 1,
                transition: 'border-color 0.15s ease, background-color 0.15s ease',
              }}
            >
              <Stack
                direction="row"
                spacing={1}
                sx={{
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  mb: 1.5,
                }}
              >
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{ alignItems: 'center' }}
                >
                  <InboxOutlinedIcon fontSize="small" color="action" />
                  <Typography variant="subtitle1">
                    Unassigned Shipments Pool (DummyJSON)
                  </Typography>
                </Stack>
                <Stack
                  direction="row"
                  spacing={0.75}
                  sx={{ alignItems: 'center' }}
                >
                  <Chip
                    size="small"
                    variant="outlined"
                    label={`COD ${formatCurrency(poolCodTotal)}`}
                    sx={{ fontVariantNumeric: 'tabular-nums' }}
                  />
                  <Chip
                    size="small"
                    label={unassignedShipments.length}
                    sx={{ fontVariantNumeric: 'tabular-nums' }}
                  />
                </Stack>
              </Stack>

              <Box
                sx={{
                  maxHeight: 310,
                  overflowY: 'auto',
                  pr: 0.5,
                }}
              >
                {unassignedShipments.length === 0 ? (
                  <EmptyStatePanel
                    compact
                    dashed
                    title="Pool is empty"
                    description="All parcels are currently dispatched. Drop a card here to return it to the pool."
                  />
                ) : (
                  <Stack spacing={1}>
                    {unassignedShipments.map((shipment) => (
                      <DraggablePoolCard
                        key={shipment.id}
                        shipment={shipment}
                        onQuickAssign={(id) => onAssign(id)}
                      />
                    ))}
                  </Stack>
                )}
              </Box>
            </Paper>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <Paper
              ref={setQueueRef}
              variant="outlined"
              sx={{
                p: 2,
                height: '100%',
                bgcolor: isOverQueue ? '#EFF6FF' : '#F8FAFC',
                borderColor: isOverQueue ? 'primary.main' : '#BFDBFE',
                borderWidth: isOverQueue ? 2 : 1,
                borderStyle: isOverQueue ? 'solid' : 'dashed',
                transition: 'border-color 0.15s ease, background-color 0.15s ease',
              }}
            >
              <Stack
                direction="row"
                spacing={1}
                sx={{
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  mb: 1.5,
                }}
              >
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{ alignItems: 'center', minWidth: 0 }}
                >
                  <LocalShippingOutlinedIcon fontSize="small" color="primary" />
                  <Typography variant="subtitle1" noWrap>
                    Active Driver Queue ({DEMO_ACCOUNTS.user.email})
                  </Typography>
                </Stack>
                <Stack
                  direction="row"
                  spacing={0.75}
                  sx={{ alignItems: 'center' }}
                >
                  <Chip
                    size="small"
                    variant="outlined"
                    color="primary"
                    label={`COD ${formatCurrency(queueCodTotal)}`}
                    sx={{ fontVariantNumeric: 'tabular-nums' }}
                  />
                  <Chip
                    size="small"
                    color="primary"
                    label={assignedShipments.length}
                    sx={{ fontVariantNumeric: 'tabular-nums' }}
                  />
                </Stack>
              </Stack>

              <Box
                sx={{
                  maxHeight: 310,
                  overflowY: 'auto',
                  pr: 0.5,
                }}
              >
                <SortableContext
                  items={assignedShipments.map((item) => item.id)}
                  strategy={verticalListSortingStrategy}
                >
                  {assignedShipments.length === 0 ? (
                    <EmptyStatePanel
                      compact
                      dashed
                      title="No stops queued"
                      description="Drag shipments from the Unassigned Pool here to assign Out for Delivery stops."
                    />
                  ) : (
                    <Stack spacing={1}>
                      {assignedShipments.map((shipment, index) => (
                        <SortableQueueCard
                          key={shipment.id}
                          shipment={shipment}
                          index={index}
                          onQuickUnassign={onUnassign}
                        />
                      ))}
                    </Stack>
                  )}
                </SortableContext>
              </Box>
            </Paper>
          </Grid>
        </Grid>

        <DragOverlay>
          {activeShipment ? <DragOverlayCard shipment={activeShipment} /> : null}
        </DragOverlay>
      </DndContext>
    </Box>
  );
}
