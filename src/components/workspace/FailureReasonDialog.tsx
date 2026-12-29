import { useState, type FormEvent } from 'react';
import {
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined';
import type { Shipment } from '../../types/shipment';

const QUICK_REASONS = [
  'Customer unavailable',
  'Gate locked / no access',
  'Incorrect address',
  'COD payment unavailable',
];

interface FailureReasonFormProps {
  shipment: Shipment;
  onClose: () => void;
  onConfirm: (shipmentId: string, reason: string) => void;
}

function FailureReasonForm({
  shipment,
  onClose,
  onConfirm,
}: FailureReasonFormProps) {
  const [reason, setReason] = useState(shipment.driverNote || '');
  const [error, setError] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = reason.trim();
    if (trimmed.length < 3) {
      setError('Please enter a brief delivery failure reason (min 3 characters).');
      return;
    }

    onConfirm(shipment.id, trimmed);
  };

  return (
    <form onSubmit={handleSubmit}>
      <DialogTitle id="failure-dialog-title">
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <ReportProblemOutlinedIcon color="error" />
          <Typography variant="h6" component="span">
            Report Failed Delivery ({shipment.trackingId})
          </Typography>
        </Stack>
      </DialogTitle>

      <DialogContent>
        <Stack spacing={2} sx={{ pt: 0.5 }}>
          <Typography variant="body2" color="text.secondary">
            Record why stop <strong>{shipment.recipient.fullName}</strong> could
            not be completed. This note syncs immediately to the Dispatch
            Console.
          </Typography>

          <Stack
            direction="row"
            spacing={0.75}
            useFlexGap
            sx={{ flexWrap: 'wrap' }}
          >
            {QUICK_REASONS.map((preset) => (
              <Chip
                key={preset}
                label={preset}
                size="small"
                variant={reason === preset ? 'filled' : 'outlined'}
                color={reason === preset ? 'error' : 'default'}
                onClick={() => {
                  setReason(preset);
                  setError('');
                }}
              />
            ))}
          </Stack>

          <TextField
            autoFocus
            fullWidth
            multiline
            minRows={2}
            label="Failure Reason / Driver Note"
            placeholder="e.g., Customer unavailable, gate locked..."
            value={reason}
            onChange={(e) => {
              setReason(e.target.value);
              if (error) {
                setError('');
              }
            }}
            error={Boolean(error)}
            helperText={error}
          />
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} color="inherit">
          Cancel
        </Button>
        <Button type="submit" variant="contained" color="error">
          Save Failure Note
        </Button>
      </DialogActions>
    </form>
  );
}

interface FailureReasonDialogProps {
  shipment: Shipment | null;
  onClose: () => void;
  onConfirm: (shipmentId: string, reason: string) => void;
}

export function FailureReasonDialog({
  shipment,
  onClose,
  onConfirm,
}: FailureReasonDialogProps) {
  return (
    <Dialog
      open={Boolean(shipment)}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      aria-labelledby="failure-dialog-title"
    >
      {shipment && (
        // Key by shipment.id so note/error state resets cleanly per selected stop.
        <FailureReasonForm
          key={shipment.id}
          shipment={shipment}
          onClose={onClose}
          onConfirm={onConfirm}
        />
      )}
    </Dialog>
  );
}
