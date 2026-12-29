import { useState } from 'react';
import { BarChart, PieChart } from '@mui/x-charts';
import {
  Box,
  Button,
  Collapse,
  Grid,
  Stack,
  Typography,
} from '@mui/material';
import BarChartRoundedIcon from '@mui/icons-material/BarChartRounded';
import ExpandLessRoundedIcon from '@mui/icons-material/ExpandLessRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import type { DriverKpis, Shipment } from '../../types/shipment';
import { formatCurrency } from '../../utils/formatters';
import { ChartCard } from '../common/ChartCard';

interface DriverRouteChartProps {
  stops: Shipment[];
  kpis: DriverKpis;
}

export function DriverRouteChart({ stops, kpis }: DriverRouteChartProps) {
  const [expanded, setExpanded] = useState(true);

  if (stops.length === 0) {
    return null;
  }

  const pendingCount = Math.max(
    0,
    kpis.assignedCount - kpis.completedCount - kpis.failedCount,
  );

  const statusData = [
    {
      id: 'Out for Delivery',
      label: 'Out for Delivery',
      value: pendingCount,
      color: '#0284C7',
    },
    {
      id: 'Delivered',
      label: 'Delivered',
      value: kpis.completedCount,
      color: '#16A34A',
    },
    {
      id: 'Failed',
      label: 'Failed',
      value: kpis.failedCount,
      color: '#DC2626',
    },
  ].filter((item) => item.value > 0);

  const stopLabels = stops.map(
    (stop, index) => `#${index + 1} ${stop.trackingId}`,
  );
  const stopCodValues = stops.map((stop) => stop.codAmount);

  return (
    <Box>
      <Stack
        direction="row"
        spacing={1}
        sx={{
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: expanded ? 1.5 : 0,
        }}
      >
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <BarChartRoundedIcon fontSize="small" color="secondary" />
          <Typography variant="h6">Route Progress &amp; COD Breakdown</Typography>
        </Stack>

        <Button
          size="small"
          variant="text"
          color="inherit"
          onClick={() => setExpanded((prev) => !prev)}
          endIcon={
            expanded ? (
              <ExpandLessRoundedIcon fontSize="small" />
            ) : (
              <ExpandMoreRoundedIcon fontSize="small" />
            )
          }
        >
          {expanded ? 'Hide Charts' : 'Show Charts'}
        </Button>
      </Stack>

      <Collapse in={expanded} timeout="auto" unmountOnExit>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 5 }}>
            <ChartCard
              title="Assigned Stop Outcomes"
              subtitle={`${kpis.completedCount} of ${kpis.assignedCount} stops completed`}
            >
              <PieChart
                height={200}
                series={[
                  {
                    data: statusData,
                    innerRadius: 42,
                    outerRadius: 72,
                    paddingAngle: 3,
                    cornerRadius: 4,
                  },
                ]}
                slotProps={{
                  legend: {
                    direction: 'horizontal',
                    position: { vertical: 'bottom', horizontal: 'center' },
                  },
                }}
              />
            </ChartCard>
          </Grid>

          <Grid size={{ xs: 12, md: 7 }}>
            <ChartCard
              title="COD Exposure by Route Stop"
              subtitle="Helps prioritize high-value cash collections along your sequence"
            >
              <BarChart
                height={200}
                xAxis={[{ scaleType: 'band', data: stopLabels }]}
                yAxis={[
                  {
                    valueFormatter: (value: number | null) =>
                      value === null ? '' : `$${Math.round(value)}`,
                  },
                ]}
                series={[
                  {
                    data: stopCodValues,
                    label: 'Stop COD ($)',
                    color: '#0D9488',
                    valueFormatter: (value) =>
                      value === null ? '' : formatCurrency(value),
                  },
                ]}
                borderRadius={5}
                grid={{ horizontal: true }}
              />
            </ChartCard>
          </Grid>
        </Grid>
      </Collapse>
    </Box>
  );
}
