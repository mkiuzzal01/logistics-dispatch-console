import { Grid } from '@mui/material';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import type { AdminMisKpis } from '../../types/shipment';
import { formatCurrency } from '../../utils/formatters';
import { KpiStatCard } from '../common/KpiStatCard';

interface AdminKpiCardsProps {
  kpis: AdminMisKpis;
}

export function AdminKpiCards({ kpis }: AdminKpiCardsProps) {
  const dispatchedCount = kpis.totalShipments - kpis.unassignedCount;

  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <KpiStatCard
          label="Total Manifest Volume"
          value={kpis.totalShipments}
          subtitle={`${dispatchedCount} dispatched • ${kpis.unassignedCount} unassigned`}
          icon={<Inventory2OutlinedIcon />}
          tone="primary"
          progress={kpis.dispatchRatePercent}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <KpiStatCard
          label="Active Out for Delivery"
          value={kpis.outForDeliveryCount}
          subtitle={`${kpis.expressCount} Express • ${kpis.fragileCount} Fragile`}
          icon={<LocalShippingOutlinedIcon />}
          tone="info"
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <KpiStatCard
          label="Delivery SLA Completion"
          value={`${kpis.deliveredCount} Delivered`}
          subtitle={`${kpis.deliveryCompletionPercent}% success • ${kpis.failedCount} failed`}
          icon={<VerifiedOutlinedIcon />}
          tone={kpis.failedCount > 0 ? 'warning' : 'success'}
          progress={kpis.deliveryCompletionPercent}
        />
      </Grid>

      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <KpiStatCard
          label="Portfolio COD Value"
          value={formatCurrency(kpis.totalCodValue)}
          subtitle={`${formatCurrency(kpis.collectedCodValue)} collected • ${formatCurrency(kpis.pendingCodValue)} pending`}
          icon={<AccountBalanceWalletOutlinedIcon />}
          tone="warning"
        />
      </Grid>
    </Grid>
  );
}
