import type { ReactNode } from 'react';
import {
  Box,
  Card,
  CardContent,
  LinearProgress,
  Stack,
  Typography,
} from '@mui/material';

type KpiAccentTone = 'info' | 'success' | 'warning' | 'error' | 'primary';

const TONE_MAP: Record<
  KpiAccentTone,
  { bg: string; color: string; barColor: 'info' | 'success' | 'warning' | 'error' | 'primary' }
> = {
  info: { bg: '#E0F2FE', color: '#0369A1', barColor: 'info' },
  success: { bg: '#DCFCE7', color: '#15803D', barColor: 'success' },
  warning: { bg: '#FEF3C7', color: '#B45309', barColor: 'warning' },
  error: { bg: '#FEE2E2', color: '#B91C1C', barColor: 'error' },
  primary: { bg: '#E2E8F0', color: '#0F4C81', barColor: 'primary' },
};

interface KpiStatCardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  icon: ReactNode;
  tone?: KpiAccentTone;
  progress?: number;
}

export function KpiStatCard({
  label,
  value,
  subtitle,
  icon,
  tone = 'primary',
  progress,
}: KpiStatCardProps) {
  const palette = TONE_MAP[tone];

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
        <Stack spacing={1.25}>
          <Stack direction="row" spacing={1.75} sx={{ alignItems: 'center' }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 2.5,
                bgcolor: palette.bg,
                color: palette.color,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {icon}
            </Box>
            <Box sx={{ minWidth: 0, flexGrow: 1 }}>
              <Typography
                variant="overline"
                color="text.secondary"
                noWrap
                sx={{
                  display: 'block',
                  letterSpacing: '0.06em',
                  fontWeight: 700,
                  lineHeight: 1.4,
                }}
              >
                {label}
              </Typography>
              <Typography
                variant="h5"
                noWrap
                sx={{ fontVariantNumeric: 'tabular-nums', lineHeight: 1.25 }}
              >
                {value}
              </Typography>
              {subtitle && (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  noWrap
                  sx={{ display: 'block', mt: 0.25 }}
                >
                  {subtitle}
                </Typography>
              )}
            </Box>
          </Stack>

          {typeof progress === 'number' && (
            <LinearProgress
              variant="determinate"
              value={Math.min(100, Math.max(0, progress))}
              color={palette.barColor}
              sx={{ height: 6, borderRadius: 99, bgcolor: '#E2E8F0' }}
            />
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
