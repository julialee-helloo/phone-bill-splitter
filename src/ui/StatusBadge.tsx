import { Box, Typography } from '@mui/material';
import { colors } from '../theme/designTokens';
import type { BillStatus } from '../types/billing';

const LABELS: Record<BillStatus, string> = {
  unpaid: 'Unpaid',
  partially_paid: 'Partially paid',
  paid: 'Paid',
};

/** Pill badge style per mobile-1-minimalplayful — filled semantic backgrounds from theme */
const STYLES: Record<BillStatus, { bg: string; color: string }> = {
  unpaid: { bg: colors.badgeUnpaidBg, color: colors.badgeUnpaidText },
  partially_paid: { bg: colors.badgePartialBg, color: colors.badgePartialText },
  paid: { bg: colors.badgePaidBg, color: colors.badgePaidText },
};

interface StatusBadgeProps {
  status: BillStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const { bg, color } = STYLES[status];
  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        px: 1.5,
        py: 0.5,
        borderRadius: 1.5,
        bgcolor: bg,
      }}
    >
      <Typography
        sx={{
          fontFamily: "'DM Sans', sans-serif",
          fontSize: 12,
          fontWeight: 600,
          letterSpacing: 0,
          color,
        }}
      >
        {LABELS[status]}
      </Typography>
    </Box>
  );
}
