import { Box, Typography } from '@mui/material';

type StatusVariant = 'paid' | 'needs_review' | 'ready' | 'neutral';

const variantStyles: Record<StatusVariant, { bg: string; color: string }> = {
  paid: { bg: 'success.light', color: 'success.main' },
  needs_review: { bg: 'warning.light', color: 'warning.main' },
  ready: { bg: 'primary.light', color: 'primary.main' },
  neutral: { bg: 'grey.200', color: 'text.secondary' },
};

interface StatusDotProps {
  label: string;
  variant: StatusVariant;
}

/** Subtle status indicator — text + small dot, not a loud chip. */
export function StatusDot({ label, variant }: StatusDotProps) {
  const { bg, color } = variantStyles[variant];
  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
      <Box
        sx={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          bgcolor: bg,
          border: '1px solid',
          borderColor: color,
        }}
      />
      <Typography variant="caption" sx={{ color, fontWeight: 500 }}>
        {label}
      </Typography>
    </Box>
  );
}
