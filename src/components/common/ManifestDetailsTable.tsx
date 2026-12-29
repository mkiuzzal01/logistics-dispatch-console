import {
  Avatar,
  Box,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import type { ManifestProduct } from '../../types/shipment';
import { formatCurrency } from '../../utils/formatters';

interface ManifestDetailsTableProps {
  products: ManifestProduct[];
  codAmount: number;
  driverNote?: string;
}

export function ManifestDetailsTable({
  products,
  codAmount,
  driverNote,
}: ManifestDetailsTableProps) {
  return (
    <Box
      sx={{
        bgcolor: '#F8FAFC',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2,
        overflow: 'hidden',
      }}
    >
      <Table size="small" aria-label="Parcel manifest items">
        <TableHead>
          <TableRow>
            <TableCell>Product Title</TableCell>
            <TableCell align="right" sx={{ width: 80 }}>
              Qty
            </TableCell>
            <TableCell align="right" sx={{ width: 110 }}>
              Unit Price
            </TableCell>
            <TableCell align="right" sx={{ width: 120 }}>
              Subtotal
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {products.map((product) => (
            <TableRow
              key={product.id}
              sx={{ '&:last-child td': { borderBottom: 0 } }}
            >
              <TableCell>
                <Stack
                  direction="row"
                  spacing={1.25}
                  sx={{ alignItems: 'center' }}
                >
                  <Avatar
                    src={product.thumbnail}
                    alt={product.title}
                    variant="rounded"
                    sx={{
                      width: 28,
                      height: 28,
                      bgcolor: '#E2E8F0',
                      color: 'text.secondary',
                      fontSize: '0.75rem',
                    }}
                  >
                    <Inventory2OutlinedIcon sx={{ fontSize: 16 }} />
                  </Avatar>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {product.title}
                  </Typography>
                </Stack>
              </TableCell>
              <TableCell
                align="right"
                sx={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {product.quantity}
              </TableCell>
              <TableCell
                align="right"
                sx={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {formatCurrency(product.price)}
              </TableCell>
              <TableCell
                align="right"
                sx={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}
              >
                {formatCurrency(product.discountedTotal)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1}
        sx={{
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          px: 2,
          py: 1.25,
          bgcolor: '#F1F5F9',
          borderTop: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Typography variant="caption" color="text.secondary">
          {driverNote
            ? `Driver Note: ${driverNote}`
            : 'COD payable upon verified customer handoff'}
        </Typography>
        <Typography
          variant="body2"
          sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}
        >
          COD Total: {formatCurrency(codAmount)}
        </Typography>
      </Stack>
    </Box>
  );
}
