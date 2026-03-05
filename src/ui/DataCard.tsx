import type { ReactNode } from 'react';
import { Box, Card, CardContent, Typography } from '@mui/material';

interface DataCardProps {
  /** Optional section title (string or custom content) */
  title?: ReactNode;
  children: ReactNode;
}

export function DataCard({ title, children }: DataCardProps) {
  return (
    <Card variant="outlined" sx={{ borderRadius: 2, border: 'none' }}>
      <CardContent sx={{ py: 3, px: 3, '&:last-child': { pb: 3 } }}>
        {title && (
          <Box sx={{ mb: 3 }}>
            {typeof title === 'string' ? (
              <Typography
                sx={{
                  fontFamily: "'Bricolage Grotesque', sans-serif",
                  fontSize: 18,
                  fontWeight: 700,
                  letterSpacing: 0,
                  lineHeight: 1.2,
                  color: 'text.primary',
                }}
              >
                {title}
              </Typography>
            ) : (
              title
            )}
          </Box>
        )}
        {children}
      </CardContent>
    </Card>
  );
}
