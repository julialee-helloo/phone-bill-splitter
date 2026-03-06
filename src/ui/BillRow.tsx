import { Box, Typography } from '@mui/material';
import type { BillRecord } from '../types/billing';
import { getBillStatus } from '../services/analytics';
import { formatCurrency, monthLabelFromKey } from '../services/formatters';
import { StatusBadge } from './StatusBadge';

export interface BillRowProps {
  bill: BillRecord;
  onOpen: (id: string) => void;
}

export function BillRow({ bill, onOpen }: BillRowProps) {
  const status = getBillStatus(bill);
  const outstanding = bill.splits.filter((s) => !s.paid).reduce((sum, s) => sum + s.totalAmount, 0);

  return (
    <Box
      component="button"
      onClick={() => onOpen(bill.id)}
      sx={{
        display: 'flex',
        width: '100%',
        alignItems: 'center',
        gap: 3,
        p: 2,
        border: 'none',
        borderRadius: '32px',
        bgcolor: '#FFFFFF',
        cursor: 'pointer',
        textAlign: 'left',
        transition: 'background-color 0.2s',
        '&:hover': { bgcolor: '#F9FAFB' },
      }}
    >
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          sx={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 15,
            fontWeight: 600,
            color: 'text.primary',
          }}
        >
          {monthLabelFromKey(bill.billingMonth)}
        </Typography>
        <Typography
          sx={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 13,
            fontWeight: 500,
            letterSpacing: 0,
            color: 'text.secondary',
            mt: 0.25,
          }}
        >
          {bill.billingPeriod}
        </Typography>
      </Box>
      <StatusBadge status={status} />
      {outstanding > 0 && (
        <Typography
          sx={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 15,
            fontWeight: 600,
            color: '#ff6b6b',
            flexShrink: 0,
          }}
        >
          {formatCurrency(outstanding)}
        </Typography>
      )}
    </Box>
  );
}
