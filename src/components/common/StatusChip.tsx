import { Chip, type ChipProps } from '@mui/material';
import type { ShipmentPriority, ShipmentStatus } from '../../types/shipment';
import { getPriorityStyle, getStatusStyle } from '../../utils/shipmentStyles';

interface StatusChipProps extends Omit<ChipProps, 'label' | 'color'> {
  status: ShipmentStatus;
}

export function StatusChip({ status, sx, ...rest }: StatusChipProps) {
  const palette = getStatusStyle(status);
  return (
    <Chip
      size="small"
      variant="outlined"
      label={status}
      sx={{
        bgcolor: palette.bg,
        color: palette.color,
        borderColor: palette.border,
        fontWeight: 600,
        fontSize: '0.75rem',
        ...sx,
      }}
      {...rest}
    />
  );
}

interface PriorityChipProps extends Omit<ChipProps, 'label' | 'color'> {
  priority: ShipmentPriority;
}

export function PriorityChip({ priority, sx, ...rest }: PriorityChipProps) {
  const palette = getPriorityStyle(priority);
  return (
    <Chip
      size="small"
      variant="outlined"
      label={priority}
      sx={{
        bgcolor: palette.bg,
        color: palette.color,
        borderColor: palette.border,
        fontWeight: 600,
        fontSize: '0.75rem',
        ...sx,
      }}
      {...rest}
    />
  );
}
