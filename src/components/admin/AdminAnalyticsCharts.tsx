import { useState } from 'react';
import { BarChart, PieChart } from '@mui/x-charts';
import {
  Box,
  Button,
  Chip,
  Collapse,
  Grid,
  Stack,
  Typography,
} from '@mui/material';
import BarChartRoundedIcon from '@mui/icons-material/BarChartRounded';
import ExpandLessRoundedIcon from '@mui/icons-material/ExpandLessRounded';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import type {
  AdminChartData,
  ShipmentPriority,
  ShipmentStatus,
} from '../../types/shipment';
import { formatCurrency } from '../../utils/formatters';
import { ChartCard } from '../common/ChartCard';

interface AdminAnalyticsChartsProps {
  chartData: AdminChartData;
  activeStatus: ShipmentStatus | 'All';
  activePriority: ShipmentPriority | 'All';
  activeCity: string;
  onSelectStatus: (status: ShipmentStatus | 'All') => void;
  onSelectPriority: (priority: ShipmentPriority | 'All') => void;
  onSelectCity: (city: string) => void;
}

export function AdminAnalyticsCharts({
  chartData,
  activeStatus,
  activePriority,
  activeCity,
  onSelectStatus,
  onSelectPriority,
  onSelectCity,
}: AdminAnalyticsChartsProps) {
  const [expanded, setExpanded] = useState(true);

  const nonZeroSlices = chartData.statusSlices.filter((slice) => slice.value > 0);
  const priorityLabels = chartData.priorityBreakdown.map((p) => p.priority);
  const unassignedSeries = chartData.priorityBreakdown.map(
    (p) => p.unassignedCount,
  );
  const dispatchedSeries = chartData.priorityBreakdown.map(
    (p) => p.dispatchedCount,
  );

  const cityLabels = chartData.topCities.map((c) => c.city);
  const cityCodSeries = chartData.topCities.map((c) => c.codTotal);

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
          <BarChartRoundedIcon fontSize="small" color="primary" />
          <Typography variant="h6">MIS Operational Analytics</Typography>
          <Chip
            size="small"
            variant="outlined"
            label="Click chart bars/slices to filter table"
            sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
          />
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
          <Grid size={{ xs: 12, md: 4 }}>
            <ChartCard
              title="Shipment Lifecycle Split"
              subtitle="Allocation vs delivery outcomes"
              headerAction={
                activeStatus !== 'All' ? (
                  <Chip
                    size="small"
                    color="primary"
                    label={activeStatus}
                    onDelete={() => onSelectStatus('All')}
                  />
                ) : undefined
              }
            >
              <PieChart
                height={220}
                series={[
                  {
                    data: nonZeroSlices,
                    innerRadius: 46,
                    outerRadius: 78,
                    paddingAngle: 3,
                    cornerRadius: 4,
                    highlightScope: { fade: 'global', highlight: 'item' },
                  },
                ]}
                onItemClick={(_event, itemIdentifier) => {
                  const clicked = nonZeroSlices[itemIdentifier.dataIndex];
                  if (!clicked) {
                    return;
                  }
                  onSelectStatus(
                    activeStatus === clicked.id ? 'All' : clicked.id,
                  );
                }}
                slotProps={{
                  legend: {
                    direction: 'horizontal',
                    position: { vertical: 'bottom', horizontal: 'center' },
                  },
                }}
              />
            </ChartCard>
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
            <ChartCard
              title="Priority Queue Backlog"
              subtitle="Unassigned vs dispatched parcels by SLA tier"
              headerAction={
                activePriority !== 'All' ? (
                  <Chip
                    size="small"
                    color="primary"
                    label={activePriority}
                    onDelete={() => onSelectPriority('All')}
                  />
                ) : undefined
              }
            >
              <BarChart
                height={220}
                xAxis={[{ scaleType: 'band', data: priorityLabels }]}
                series={[
                  {
                    data: unassignedSeries,
                    label: 'Unassigned',
                    stack: 'priority',
                    color: '#94A3B8',
                  },
                  {
                    data: dispatchedSeries,
                    label: 'Dispatched',
                    stack: 'priority',
                    color: '#0F4C81',
                  },
                ]}
                borderRadius={5}
                grid={{ horizontal: true }}
                onItemClick={(_event, itemIdentifier) => {
                  const clicked = priorityLabels[itemIdentifier.dataIndex];
                  if (!clicked) {
                    return;
                  }
                  onSelectPriority(
                    activePriority === clicked ? 'All' : clicked,
                  );
                }}
              />
            </ChartCard>
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
            <ChartCard
              title="Top Cities by COD Exposure"
              subtitle="Highest cash-on-delivery concentration"
              headerAction={
                activeCity !== 'All' ? (
                  <Chip
                    size="small"
                    color="primary"
                    label={activeCity}
                    onDelete={() => onSelectCity('All')}
                  />
                ) : undefined
              }
            >
              <BarChart
                height={220}
                xAxis={[{ scaleType: 'band', data: cityLabels }]}
                yAxis={[
                  {
                    valueFormatter: (value: number | null) =>
                      value === null ? '' : `$${Math.round(value)}`,
                  },
                ]}
                series={[
                  {
                    data: cityCodSeries,
                    label: 'COD Total',
                    color: '#D97706',
                    valueFormatter: (value) =>
                      value === null ? '' : formatCurrency(value),
                  },
                ]}
                borderRadius={5}
                grid={{ horizontal: true }}
                onItemClick={(_event, itemIdentifier) => {
                  const clicked = cityLabels[itemIdentifier.dataIndex];
                  if (!clicked) {
                    return;
                  }
                  onSelectCity(activeCity === clicked ? 'All' : clicked);
                }}
              />
            </ChartCard>
          </Grid>
        </Grid>
      </Collapse>
    </Box>
  );
}
