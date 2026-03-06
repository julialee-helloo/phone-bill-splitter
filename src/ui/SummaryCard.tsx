import type { ReactNode } from 'react';
import { Box, Card, CardContent, Typography } from '@mui/material';

interface SummaryCardProps {
  /** Primary figure — large, prominent */
  primary: string | number;
  /** Label for primary */
  primaryLabel?: string;
  /** Supporting content below */
  children?: ReactNode;
  /** Visual variant — success for reassuring states (e.g. "All caught up") */
  variant?: 'default' | 'success';
}

export function SummaryCard({ primary, primaryLabel, children, variant = 'default' }: SummaryCardProps) {
  const isSuccess = variant === 'success';
  return (
    <Card
      variant="outlined"
      sx={{
        borderRadius: 3,
        border: 'none',
        bgcolor: '#f6f7f8',
        ...(isSuccess && {
          bgcolor: 'success.light',
          border: '1px solid',
          borderColor: 'success.main',
        }),
      }}
    >
      <CardContent sx={{ py: 3, px: 3, '&:last-child': { pb: 3 } }}>
        <Typography
          sx={{
            fontFamily: "'Bricolage Grotesque', sans-serif",
            fontSize: 32,
            fontWeight: 800,
            letterSpacing: 0,
            lineHeight: 1.2,
            color: isSuccess ? 'success.main' : 'text.primary',
          }}
        >
          {primary}
        </Typography>
        {primaryLabel && (
          <Typography
            sx={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: 14,
              fontWeight: 400,
              mt: 1,
              color: 'text.secondary',
              lineHeight: 1.5,
            }}
          >
            {primaryLabel}
          </Typography>
        )}
        {children && <Box sx={{ mt: 3 }}>{children}</Box>}
      </CardContent>
    </Card>
  );
}
