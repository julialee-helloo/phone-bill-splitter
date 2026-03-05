import { Box, Typography } from '@mui/material';

interface DataRowProps {
  label: string;
  value: string | number;
  /** Primary = larger, bolder (for totals, key metrics) */
  primary?: boolean;
}

export function DataRow({ label, value, primary }: DataRowProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 0.25,
        minWidth: 0,
      }}
    >
      <Typography
        sx={{
          fontFamily: "'DM Sans', sans-serif",
          fontSize: 13,
          fontWeight: 500,
          letterSpacing: 0,
          color: 'text.secondary',
          lineHeight: 1.4,
        }}
      >
        {label}
      </Typography>
      <Typography
        sx={{
          fontFamily: primary ? "'Bricolage Grotesque', sans-serif" : "'DM Sans', sans-serif",
          fontSize: primary ? 20 : 15,
          fontWeight: primary ? 700 : 500,
          letterSpacing: 0,
          color: 'text.primary',
          lineHeight: 1.3,
        }}
      >
        {value}
      </Typography>
    </Box>
  );
}
