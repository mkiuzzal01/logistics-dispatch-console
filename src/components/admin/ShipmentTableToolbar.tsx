import {
  Button,
  Chip,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import ClearRoundedIcon from '@mui/icons-material/ClearRounded';
import FilterListOffRoundedIcon from '@mui/icons-material/FilterListOffRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import type {
  AdminMisKpis,
  ShipmentFilters,
  ShipmentPriority,
  ShipmentStatus,
} from '../../types/shipment';

interface ShipmentTableToolbarProps {
  filters: ShipmentFilters;
  misKpis: AdminMisKpis;
  availableCities: string[];
  totalCount: number;
  filteredCount: number;
  onSearchChange: (value: string) => void;
  onStatusChange: (status: ShipmentStatus | 'All') => void;
  onPriorityChange: (priority: ShipmentPriority | 'All') => void;
  onCityChange: (city: string) => void;
  onResetFilters: () => void;
}

const STATUS_OPTIONS: Array<ShipmentStatus | 'All'> = [
  'All',
  'Unassigned',
  'Out for Delivery',
  'Delivered',
  'Failed',
];

const PRIORITY_OPTIONS: Array<ShipmentPriority | 'All'> = [
  'All',
  'Standard',
  'Express',
  'Fragile',
];

export function ShipmentTableToolbar({
  filters,
  misKpis,
  availableCities,
  totalCount,
  filteredCount,
  onSearchChange,
  onStatusChange,
  onPriorityChange,
  onCityChange,
  onResetFilters,
}: ShipmentTableToolbarProps) {
  const hasActiveFilter =
    Boolean(filters.search.trim()) ||
    filters.status !== 'All' ||
    filters.priority !== 'All' ||
    filters.city !== 'All';

  const statusCountMap: Record<ShipmentStatus | 'All', number> = {
    All: misKpis.totalShipments,
    Unassigned: misKpis.unassignedCount,
    'Out for Delivery': misKpis.outForDeliveryCount,
    Delivered: misKpis.deliveredCount,
    Failed: misKpis.failedCount,
  };

  return (
    <Stack
      spacing={1.5}
      sx={{
        p: 2,
        borderBottom: '1px solid',
        borderColor: 'divider',
        bgcolor: '#FFFFFF',
      }}
    >
      <Stack
        direction={{ xs: 'column', lg: 'row' }}
        spacing={1.5}
        sx={{
          alignItems: { xs: 'stretch', lg: 'center' },
          justifyContent: 'space-between',
        }}
      >
        <TextField
          size="small"
          placeholder="Search Tracking ID, Recipient, or Company..."
          value={filters.search}
          onChange={(e) => onSearchChange(e.target.value)}
          sx={{
            minWidth: { xs: '100%', lg: 300 },
            flexGrow: 1,
            maxWidth: 420,
          }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRoundedIcon fontSize="small" color="action" />
                </InputAdornment>
              ),
              endAdornment: filters.search ? (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    aria-label="Clear search"
                    onClick={() => onSearchChange('')}
                  >
                    <ClearRoundedIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ) : undefined,
            },
          }}
        />

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1.25}
          useFlexGap
          sx={{
            alignItems: { xs: 'stretch', sm: 'center' },
            flexWrap: 'wrap',
          }}
        >
          <FormControl size="small" sx={{ minWidth: 155 }}>
            <InputLabel id="filter-status-label">Status</InputLabel>
            <Select
              labelId="filter-status-label"
              label="Status"
              value={filters.status}
              onChange={(e) =>
                onStatusChange(e.target.value as ShipmentStatus | 'All')
              }
            >
              {STATUS_OPTIONS.map((option) => (
                <MenuItem key={option} value={option}>
                  {option === 'All' ? 'All Statuses' : option}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 145 }}>
            <InputLabel id="filter-priority-label">Priority</InputLabel>
            <Select
              labelId="filter-priority-label"
              label="Priority"
              value={filters.priority}
              onChange={(e) =>
                onPriorityChange(e.target.value as ShipmentPriority | 'All')
              }
            >
              {PRIORITY_OPTIONS.map((option) => (
                <MenuItem key={option} value={option}>
                  {option === 'All' ? 'All Priorities' : option}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl size="small" sx={{ minWidth: 155 }}>
            <InputLabel id="filter-city-label">City</InputLabel>
            <Select
              labelId="filter-city-label"
              label="City"
              value={filters.city}
              onChange={(e) => onCityChange(e.target.value)}
            >
              <MenuItem value="All">All Cities</MenuItem>
              {availableCities.map((city) => (
                <MenuItem key={city} value={city}>
                  {city}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {hasActiveFilter && (
            <Button
              size="small"
              variant="text"
              color="inherit"
              startIcon={<FilterListOffRoundedIcon fontSize="small" />}
              onClick={onResetFilters}
            >
              Clear
            </Button>
          )}
        </Stack>
      </Stack>

      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={1}
        sx={{
          alignItems: { xs: 'flex-start', md: 'center' },
          justifyContent: 'space-between',
        }}
      >
        <Stack
          direction="row"
          spacing={0.75}
          useFlexGap
          sx={{ flexWrap: 'wrap', alignItems: 'center' }}
        >
          {STATUS_OPTIONS.map((option) => {
            const active = filters.status === option;
            return (
              <Chip
                key={option}
                size="small"
                clickable
                label={`${option} (${statusCountMap[option]})`}
                color={active ? 'primary' : 'default'}
                variant={active ? 'filled' : 'outlined'}
                onClick={() => onStatusChange(option)}
                sx={{ fontVariantNumeric: 'tabular-nums' }}
              />
            );
          })}
        </Stack>

        <Typography variant="caption" color="text.secondary">
          Showing <strong>{filteredCount}</strong> of{' '}
          <strong>{totalCount}</strong> shipments &bull; Tracking ID and Actions
          pinned on scroll
        </Typography>
      </Stack>
    </Stack>
  );
}
