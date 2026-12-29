import type { ReactNode } from 'react';
import { Box, Stack, Typography } from '@mui/material';

interface EmptyStatePanelProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  dashed?: boolean;
  compact?: boolean;
}

export function EmptyStatePanel({
  title,
  description,
  icon,
  action,
  dashed = false,
  compact = false,
}: EmptyStatePanelProps) {
  return (
    <Box
      sx={{
        p: compact ? 3.5 : 5,
        textAlign: 'center',
        borderRadius: 2,
        bgcolor: 'background.paper',
        border: dashed ? '1px dashed' : '1px solid',
        borderColor: 'divider',
      }}
    >
      <Stack spacing={1} sx={{ alignItems: 'center' }}>
        {icon && (
          <Box sx={{ color: 'text.disabled', display: 'flex' }}>{icon}</Box>
        )}
        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
          {title}
        </Typography>
        {description && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ maxWidth: 440 }}
          >
            {description}
          </Typography>
        )}
        {action && <Box sx={{ pt: 1 }}>{action}</Box>}
      </Stack>
    </Box>
  );
}
