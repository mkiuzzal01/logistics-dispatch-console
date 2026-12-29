import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Collapse,
  IconButton,
  Link,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import CallOutlinedIcon from '@mui/icons-material/CallOutlined';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import DragIndicatorRoundedIcon from '@mui/icons-material/DragIndicatorRounded';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import ExpandLessRoundedIcon from '@mui/icons-material/ExpandLessRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import ReplayRoundedIcon from '@mui/icons-material/ReplayRounded';
import type { Shipment } from '../../types/shipment';
import {
  formatCityPostal,
  formatCurrency,
  formatFullAddress,
} from '../../utils/formatters';
import { ManifestDetailsTable } from '../common/ManifestDetailsTable';
import { PriorityChip, StatusChip } from '../common/StatusChip';

interface SortableStopCardProps {
  shipment: Shipment;
  sequenceNumber: number;
  onDeliver: (shipmentId: string) => void;
  onReportFail: (shipment: Shipment) => void;
  onReopenStop: (shipmentId: string) => void;
}

export function SortableStopCard({
  shipment,
  sequenceNumber,
  onDeliver,
  onReportFail,
  onReopenStop,
}: SortableStopCardProps) {
  const [expanded, setExpanded] = useState(sequenceNumber === 1);

  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: shipment.id });

  const isDelivered = shipment.status === 'Delivered';
  const isFailed = shipment.status === 'Failed';
  const fullAddress = formatFullAddress(shipment.recipient.address);
  const cityPostal = formatCityPostal(shipment.recipient.address);

  const accentBorderColor = isDelivered
    ? '#16A34A'
    : isFailed
      ? '#DC2626'
      : shipment.priority === 'Express'
        ? '#D97706'
        : shipment.priority === 'Fragile'
          ? '#BE185D'
          : '#0F766E';

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <Card
      ref={setNodeRef}
      style={style}
      sx={{
        opacity: isDragging ? 0.65 : isDelivered ? 0.92 : 1,
        borderColor: isDragging ? 'secondary.main' : 'divider',
        borderLeft: `4px solid ${accentBorderColor}`,
        boxShadow: isDragging
          ? '0 10px 25px rgba(15, 23, 42, 0.14)'
          : '0 1px 3px rgba(15, 23, 42, 0.05)',
        bgcolor: isDelivered ? '#FAFDFB' : 'background.paper',
        transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
      }}
    >
      <CardContent
        sx={{ p: { xs: 1.75, sm: 2.25 }, '&:last-child': { pb: 2 } }}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={1.5}
          sx={{
            alignItems: { xs: 'stretch', md: 'center' },
            justifyContent: 'space-between',
          }}
        >
          <Stack
            direction="row"
            spacing={1.5}
            sx={{ alignItems: 'flex-start', minWidth: 0, flexGrow: 1 }}
          >
            <Tooltip title="Drag to reorder delivery stop">
              <IconButton
                ref={setActivatorNodeRef}
                size="small"
                aria-label={`Reorder stop ${shipment.trackingId}`}
                sx={{
                  mt: 0.25,
                  cursor: isDragging ? 'grabbing' : 'grab',
                  color: 'text.secondary',
                  touchAction: 'none',
                }}
                {...attributes}
                {...listeners}
              >
                <DragIndicatorRoundedIcon fontSize="small" />
              </IconButton>
            </Tooltip>

            <Box
              sx={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                bgcolor: accentBorderColor,
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.8rem',
                flexShrink: 0,
                mt: 0.35,
              }}
            >
              {sequenceNumber}
            </Box>

            <Box sx={{ minWidth: 0, flexGrow: 1 }}>
              <Stack
                direction="row"
                spacing={1}
                useFlexGap
                sx={{ alignItems: 'center', flexWrap: 'wrap' }}
              >
                <Typography
                  variant="subtitle1"
                  sx={{ fontVariantNumeric: 'tabular-nums' }}
                >
                  {shipment.trackingId} &bull; {shipment.recipient.fullName}
                </Typography>
                <PriorityChip priority={shipment.priority} />
                <StatusChip status={shipment.status} />
                <Typography
                  variant="body2"
                  color="primary.dark"
                  sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}
                >
                  COD: {formatCurrency(shipment.codAmount)}
                </Typography>
              </Stack>

              <Tooltip title={fullAddress} arrow>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  noWrap
                  sx={{ mt: 0.4, maxWidth: { xs: '100%', md: 620 } }}
                >
                  {shipment.recipient.address.address}, {cityPostal}
                </Typography>
              </Tooltip>

              <Stack
                direction="row"
                spacing={1.5}
                useFlexGap
                sx={{
                  mt: 0.5,
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  color: 'text.secondary',
                }}
              >
                <Stack
                  direction="row"
                  spacing={0.5}
                  sx={{ alignItems: 'center' }}
                >
                  <BusinessOutlinedIcon sx={{ fontSize: 14 }} />
                  <Typography variant="caption">
                    {shipment.recipient.companyName}
                  </Typography>
                </Stack>

                <Stack
                  direction="row"
                  spacing={0.5}
                  sx={{ alignItems: 'center' }}
                >
                  <CallOutlinedIcon sx={{ fontSize: 14 }} />
                  <Link
                    href={`tel:${shipment.recipient.phone}`}
                    underline="hover"
                    variant="caption"
                    color="text.secondary"
                    sx={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {shipment.recipient.phone}
                  </Link>
                </Stack>

                <Typography variant="caption" color="text.secondary">
                  {shipment.totalQuantity} units
                </Typography>
              </Stack>

              {isFailed && shipment.driverNote && (
                <Typography
                  variant="caption"
                  color="error.main"
                  sx={{ display: 'block', mt: 0.6, fontWeight: 600 }}
                >
                  Failure Note: {shipment.driverNote}
                </Typography>
              )}

              {isDelivered && (
                <Typography
                  variant="caption"
                  color="success.main"
                  sx={{ display: 'block', mt: 0.6, fontWeight: 600 }}
                >
                  Delivered &bull; COD Collected (
                  {formatCurrency(shipment.codAmount)})
                </Typography>
              )}
            </Box>
          </Stack>

          <Stack
            direction="row"
            spacing={1}
            useFlexGap
            sx={{
              alignItems: 'center',
              justifyContent: 'flex-end',
              flexWrap: 'wrap',
              flexShrink: 0,
            }}
          >
            <Button
              size="small"
              variant="outlined"
              color="inherit"
              onClick={() => setExpanded((prev) => !prev)}
              endIcon={
                expanded ? (
                  <ExpandLessRoundedIcon fontSize="small" />
                ) : (
                  <ExpandMoreRoundedIcon fontSize="small" />
                )
              }
              sx={{ borderColor: 'divider', color: 'text.primary' }}
            >
              Manifest ({shipment.products.length})
            </Button>

            {shipment.status === 'Out for Delivery' ? (
              <>
                <Chip
                  clickable
                  icon={<CheckCircleRoundedIcon />}
                  label="Deliver"
                  color="success"
                  onClick={() => onDeliver(shipment.id)}
                  sx={{ fontWeight: 600 }}
                />
                <Chip
                  clickable
                  variant="outlined"
                  icon={<ErrorOutlineRoundedIcon />}
                  label="Fail"
                  color="error"
                  onClick={() => onReportFail(shipment)}
                  sx={{ fontWeight: 600 }}
                />
              </>
            ) : (
              <>
                {isFailed && (
                  <Chip
                    clickable
                    icon={<CheckCircleRoundedIcon />}
                    label="Mark Delivered"
                    color="success"
                    variant="outlined"
                    onClick={() => onDeliver(shipment.id)}
                  />
                )}
                <Tooltip title="Revert stop back to Out for Delivery">
                  <Chip
                    clickable
                    size="small"
                    variant="outlined"
                    icon={<ReplayRoundedIcon />}
                    label="Reopen"
                    onClick={() => onReopenStop(shipment.id)}
                  />
                </Tooltip>
              </>
            )}
          </Stack>
        </Stack>

        <Collapse in={expanded} timeout="auto" unmountOnExit>
          <Box sx={{ mt: 2 }}>
            <ManifestDetailsTable
              products={shipment.products}
              codAmount={shipment.codAmount}
              driverNote={shipment.driverNote}
            />
          </Box>
        </Collapse>
      </CardContent>
    </Card>
  );
}
