import { Fragment, useState, type MouseEvent } from 'react';
import {
  Box,
  Button,
  Chip,
  Collapse,
  IconButton,
  MenuItem,
  Popover,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import KeyboardArrowRightRoundedIcon from '@mui/icons-material/KeyboardArrowRightRounded';
import PushPinRoundedIcon from '@mui/icons-material/PushPinRounded';
import SearchOffRoundedIcon from '@mui/icons-material/SearchOffRounded';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import type {
  Shipment,
  ShipmentPriority,
  ShipmentStatus,
} from '../../types/shipment';
import {
  formatCityPostal,
  formatCurrency,
  formatFullAddress,
  formatManifestSummary,
} from '../../utils/formatters';
import { getPriorityStyle, getStatusStyle } from '../../utils/shipmentStyles';
import { EmptyStatePanel } from '../common/EmptyStatePanel';
import { ManifestDetailsTable } from '../common/ManifestDetailsTable';

const PRIORITIES: ShipmentPriority[] = ['Standard', 'Express', 'Fragile'];
const STATUSES: ShipmentStatus[] = [
  'Unassigned',
  'Out for Delivery',
  'Delivered',
  'Failed',
];

interface MasterShipmentTableProps {
  shipments: Shipment[];
  onPriorityChange: (shipmentId: string, priority: ShipmentPriority) => void;
  onStatusChange: (shipmentId: string, status: ShipmentStatus) => void;
  onResetFilters: () => void;
}

export function MasterShipmentTable({
  shipments,
  onPriorityChange,
  onStatusChange,
  onResetFilters,
}: MasterShipmentTableProps) {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [popoverState, setPopoverState] = useState<{
    anchorEl: HTMLElement;
    shipment: Shipment;
  } | null>(null);

  const toggleRowExpanded = (shipmentId: string) => {
    setExpandedIds((prev) => ({
      ...prev,
      [shipmentId]: !prev[shipmentId],
    }));
  };

  const handleOpenManifestPopover = (
    event: MouseEvent<HTMLElement>,
    shipment: Shipment,
  ) => {
    setPopoverState({
      anchorEl: event.currentTarget,
      shipment,
    });
  };

  if (shipments.length === 0) {
    return (
      <Box sx={{ p: 3 }}>
        <EmptyStatePanel
          title="No shipments match the active filters"
          description="Try clearing search criteria or adjusting Status, Priority, or City filters."
          icon={<SearchOffRoundedIcon sx={{ fontSize: 38 }} />}
          action={
            <Button variant="outlined" size="small" onClick={onResetFilters}>
              Reset Filters
            </Button>
          }
        />
      </Box>
    );
  }

  return (
    <>
      <TableContainer
        sx={{
          width: '100%',
          overflowX: 'auto',
          maxHeight: 540,
        }}
      >
        <Table
          stickyHeader
          size="small"
          aria-label="Master shipment operations table"
          sx={{
            minWidth: 1525,
            tableLayout: 'fixed',
          }}
        >
          <TableHead>
            <TableRow>
              <TableCell
                sx={{
                  width: 175,
                  position: 'sticky',
                  left: 0,
                  zIndex: 4,
                  bgcolor: '#F8FAFC',
                  boxShadow: '2px 0 6px -2px rgba(15, 23, 42, 0.08)',
                }}
              >
                Tracking ID
              </TableCell>
              <TableCell sx={{ width: 200 }}>Recipient &amp; Company</TableCell>
              <TableCell sx={{ width: 145 }}>Phone</TableCell>
              <TableCell sx={{ width: 200 }}>Full Street Address</TableCell>
              <TableCell sx={{ width: 165 }}>City / Postal</TableCell>
              <TableCell sx={{ width: 235 }}>Parcel Manifest Summary</TableCell>
              <TableCell align="right" sx={{ width: 120 }}>
                COD Total
              </TableCell>
              <TableCell sx={{ width: 135 }}>Priority</TableCell>
              <TableCell sx={{ width: 195 }}>Status</TableCell>
              <TableCell
                align="center"
                sx={{
                  width: 120,
                  position: 'sticky',
                  right: 0,
                  zIndex: 4,
                  bgcolor: '#F8FAFC',
                  boxShadow: '-2px 0 6px -2px rgba(15, 23, 42, 0.08)',
                }}
              >
                Actions
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {shipments.map((shipment) => {
              const isExpanded = Boolean(expandedIds[shipment.id]);
              const isAssigned = shipment.assignedDriverId !== null;
              const fullAddress = formatFullAddress(shipment.recipient.address);
              const cityPostal = formatCityPostal(shipment.recipient.address);
              const manifestSummary = formatManifestSummary(shipment.products);
              const priorityColors = getPriorityStyle(shipment.priority);
              const statusColors = getStatusStyle(shipment.status);
              const rowBg = isExpanded ? '#F8FAFC' : '#FFFFFF';

              return (
                <Fragment key={shipment.id}>
                  <TableRow
                    hover
                    sx={{
                      height: 52,
                      bgcolor: rowBg,
                      '&:hover td': {
                        bgcolor: '#F1F5F9',
                      },
                    }}
                  >
                    <TableCell
                      sx={{
                        position: 'sticky',
                        left: 0,
                        zIndex: 2,
                        bgcolor: rowBg,
                        '.MuiTableRow-root:hover &': {
                          bgcolor: '#F1F5F9',
                        },
                        boxShadow: '2px 0 6px -2px rgba(15, 23, 42, 0.08)',
                        py: 0.75,
                      }}
                    >
                      <Stack
                        direction="row"
                        spacing={0.5}
                        sx={{ alignItems: 'center' }}
                      >
                        <IconButton
                          size="small"
                          aria-label={`Toggle details for ${shipment.trackingId}`}
                          onClick={() => toggleRowExpanded(shipment.id)}
                        >
                          {isExpanded ? (
                            <KeyboardArrowDownRoundedIcon fontSize="small" />
                          ) : (
                            <KeyboardArrowRightRoundedIcon fontSize="small" />
                          )}
                        </IconButton>

                        {isAssigned && (
                          <Tooltip title={`Route stop #${shipment.routeOrder}`}>
                            <PushPinRoundedIcon
                              sx={{
                                fontSize: 14,
                                color: 'primary.main',
                                flexShrink: 0,
                              }}
                            />
                          </Tooltip>
                        )}

                        <Typography
                          variant="body2"
                          color="primary.main"
                          noWrap
                          sx={{
                            fontWeight: 700,
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {shipment.trackingId}
                        </Typography>

                        {isAssigned && shipment.routeOrder > 0 && (
                          <Chip
                            size="small"
                            label={`#${shipment.routeOrder}`}
                            sx={{
                              height: 18,
                              fontSize: '0.68rem',
                              fontWeight: 700,
                              bgcolor: '#EFF6FF',
                              color: 'primary.main',
                              '& .MuiChip-label': { px: 0.75 },
                            }}
                          />
                        )}
                      </Stack>
                    </TableCell>

                    <TableCell sx={{ py: 0.75 }}>
                      <Tooltip
                        title={`${shipment.recipient.fullName} — ${shipment.recipient.companyName}`}
                        arrow
                      >
                        <Box sx={{ minWidth: 0 }}>
                          <Typography
                            variant="body2"
                            noWrap
                            sx={{ fontWeight: 600 }}
                          >
                            {shipment.recipient.fullName}
                          </Typography>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            noWrap
                            sx={{ display: 'block' }}
                          >
                            {shipment.recipient.companyName}
                          </Typography>
                        </Box>
                      </Tooltip>
                    </TableCell>

                    <TableCell sx={{ py: 0.75 }}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        noWrap
                        sx={{ fontVariantNumeric: 'tabular-nums' }}
                      >
                        {shipment.recipient.phone}
                      </Typography>
                    </TableCell>

                    <TableCell sx={{ py: 0.75 }}>
                      <Tooltip title={fullAddress} arrow>
                        <Typography variant="body2" noWrap>
                          {shipment.recipient.address.address}
                        </Typography>
                      </Tooltip>
                    </TableCell>

                    <TableCell sx={{ py: 0.75 }}>
                      <Tooltip title={cityPostal} arrow>
                        <Typography variant="body2" color="text.secondary" noWrap>
                          {cityPostal}
                        </Typography>
                      </Tooltip>
                    </TableCell>

                    <TableCell sx={{ py: 0.75 }}>
                      <Tooltip
                        title="Click to preview parcel items in popover"
                        arrow
                      >
                        <Typography
                          variant="body2"
                          noWrap
                          onClick={(e) => handleOpenManifestPopover(e, shipment)}
                          sx={{
                            cursor: 'pointer',
                            color: 'text.primary',
                            textDecoration: 'underline',
                            textDecorationColor: '#CBD5E1',
                            textUnderlineOffset: '3px',
                            '&:hover': {
                              color: 'primary.main',
                              textDecorationColor: 'primary.main',
                            },
                          }}
                        >
                          {manifestSummary}
                        </Typography>
                      </Tooltip>
                    </TableCell>

                    <TableCell align="right" sx={{ py: 0.75 }}>
                      <Box>
                        <Typography
                          variant="body2"
                          noWrap
                          sx={{
                            fontWeight: 700,
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {formatCurrency(shipment.codAmount)}
                        </Typography>
                        <Typography
                          variant="caption"
                          color={
                            shipment.status === 'Delivered'
                              ? 'success.main'
                              : shipment.status === 'Out for Delivery'
                                ? 'info.main'
                                : 'text.secondary'
                          }
                          noWrap
                          sx={{ display: 'block', fontSize: '0.68rem' }}
                        >
                          {shipment.status === 'Delivered'
                            ? 'Collected'
                            : shipment.status === 'Out for Delivery'
                              ? 'On Route'
                              : shipment.status === 'Failed'
                                ? 'Uncollected'
                                : 'In Pool'}
                        </Typography>
                      </Box>
                    </TableCell>

                    <TableCell sx={{ py: 0.75 }}>
                      <Select
                        size="small"
                        fullWidth
                        value={shipment.priority}
                        aria-label={`Priority for ${shipment.trackingId}`}
                        onChange={(e) =>
                          onPriorityChange(
                            shipment.id,
                            e.target.value as ShipmentPriority,
                          )
                        }
                        sx={{
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          height: 30,
                          bgcolor: priorityColors.bg,
                          color: priorityColors.color,
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderColor: priorityColors.border,
                          },
                        }}
                      >
                        {PRIORITIES.map((option) => (
                          <MenuItem key={option} value={option}>
                            {option}
                          </MenuItem>
                        ))}
                      </Select>
                    </TableCell>

                    <TableCell sx={{ py: 0.75 }}>
                      <Stack
                        direction="row"
                        spacing={0.5}
                        sx={{ alignItems: 'center' }}
                      >
                        <Select
                          size="small"
                          fullWidth
                          value={shipment.status}
                          aria-label={`Status for ${shipment.trackingId}`}
                          onChange={(e) =>
                            onStatusChange(
                              shipment.id,
                              e.target.value as ShipmentStatus,
                            )
                          }
                          sx={{
                            fontSize: '0.78rem',
                            fontWeight: 600,
                            height: 30,
                            bgcolor: statusColors.bg,
                            color: statusColors.color,
                            '& .MuiOutlinedInput-notchedOutline': {
                              borderColor: statusColors.border,
                            },
                          }}
                        >
                          {STATUSES.map((option) => (
                            <MenuItem key={option} value={option}>
                              {option}
                            </MenuItem>
                          ))}
                        </Select>

                        {shipment.status === 'Failed' && shipment.driverNote && (
                          <Tooltip title={`Driver Note: ${shipment.driverNote}`} arrow>
                            <InfoOutlinedIcon
                              fontSize="small"
                              color="error"
                              sx={{ flexShrink: 0 }}
                            />
                          </Tooltip>
                        )}
                      </Stack>
                    </TableCell>

                    <TableCell
                      align="center"
                      sx={{
                        position: 'sticky',
                        right: 0,
                        zIndex: 2,
                        bgcolor: rowBg,
                        '.MuiTableRow-root:hover &': {
                          bgcolor: '#F1F5F9',
                        },
                        boxShadow: '-2px 0 6px -2px rgba(15, 23, 42, 0.08)',
                        py: 0.75,
                      }}
                    >
                      <Button
                        size="small"
                        variant={isExpanded ? 'contained' : 'outlined'}
                        color="primary"
                        startIcon={<VisibilityOutlinedIcon fontSize="small" />}
                        onClick={() => toggleRowExpanded(shipment.id)}
                        sx={{
                          fontSize: '0.74rem',
                          py: 0.35,
                          px: 1,
                          minWidth: 0,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {isExpanded ? 'Hide' : 'View Cart'}
                      </Button>
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell
                      colSpan={10}
                      sx={{
                        p: 0,
                        borderBottom: isExpanded ? undefined : 0,
                        bgcolor: '#F8FAFC',
                      }}
                    >
                      <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                        {/* Pin expanded manifest to left viewport edge during horizontal table scroll. */}
                        <Box
                          sx={{
                            position: 'sticky',
                            left: 0,
                            maxWidth: {
                              xs: 'calc(100vw - 48px)',
                              md: 960,
                            },
                            p: 2,
                          }}
                        >
                          <Stack
                            direction={{ xs: 'column', sm: 'row' }}
                            spacing={1}
                            sx={{ justifyContent: 'space-between', mb: 1.5 }}
                          >
                            <Typography variant="subtitle2">
                              {shipment.trackingId} &mdash; Complete Delivery
                              Manifest ({shipment.totalQuantity} total units)
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {fullAddress} &bull; {shipment.recipient.phone}
                            </Typography>
                          </Stack>

                          <ManifestDetailsTable
                            products={shipment.products}
                            codAmount={shipment.codAmount}
                            driverNote={shipment.driverNote}
                          />
                        </Box>
                      </Collapse>
                    </TableCell>
                  </TableRow>
                </Fragment>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <Popover
        open={Boolean(popoverState)}
        anchorEl={popoverState?.anchorEl ?? null}
        onClose={() => setPopoverState(null)}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
        slotProps={{
          paper: {
            sx: { p: 2, maxWidth: 440, borderRadius: 2 },
          },
        }}
      >
        {popoverState && (
          <Stack spacing={1.25}>
            <Typography variant="subtitle2">
              {popoverState.shipment.trackingId} Parcel Contents (
              {popoverState.shipment.products.length} items)
            </Typography>
            {popoverState.shipment.products.map((item) => (
              <Stack
                key={item.id}
                direction="row"
                spacing={2}
                sx={{ justifyContent: 'space-between' }}
              >
                <Typography variant="body2" noWrap sx={{ maxWidth: 260 }}>
                  {item.quantity}x {item.title}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}
                >
                  {formatCurrency(item.discountedTotal)}
                </Typography>
              </Stack>
            ))}
            <Typography
              variant="caption"
              color="primary.main"
              sx={{
                fontWeight: 700,
                pt: 0.75,
                borderTop: '1px solid',
                borderColor: 'divider',
              }}
            >
              COD Total: {formatCurrency(popoverState.shipment.codAmount)}
            </Typography>
          </Stack>
        )}
      </Popover>
    </>
  );
}
