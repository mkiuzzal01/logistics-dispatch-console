import { Grid } from '@mui/material';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import type { DriverKpis } from '../../types/shipment';
import { formatCurrency } from '../../utils/formatters';
import { KpiStatCard } from '../common/KpiStatCard';

interface DriverKpiCardsProps {
  kpis: DriverKpis;
}

export function DriverKpiCards({ kpis }: DriverKpiCardsProps) {
  const pendingCount = Math.max(
    0,
    kpis.assignedCount - kpis.completedCount - kpis.failedCount,
  );

  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, sm: 4 }}>
        <KpiStatCard
          label="Assigned Stops"
          value={kpis.assignedCount}
          subtitle={`${pendingCount} active${kpis.failedCount > 0 ? ` • ${kpis.failedCount} failed` : ''}`}
          icon={<LocalShippingOutlinedIcon />}
          tone="info"
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 4 }}>
        <KpiStatCard
          label="Completed Deliveries"
          value={`${kpis.completedCount} / ${kpis.assignedCount}`}
          subtitle={`${kpis.progressPercent}% route completion`}
          icon={<CheckCircleOutlineRoundedIcon />}
          tone="success"
          progress={kpis.progressPercent}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 4 }}>
        <KpiStatCard
          label="Remaining COD Cash"
          value={formatCurrency(kpis.remainingCod)}
          subtitle={`${formatCurrency(kpis.collectedCod)} collected so far`}
          icon={<PaymentsOutlinedIcon />}
          tone="warning"
        />
      </Grid>
    </Grid>
  );
}
