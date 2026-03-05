import { Box, IconButton, Tooltip } from '@mui/material';

/** Venmo V monogram — official mark from Venmo app icon (Vector Logo Zone) */
function VenmoIcon({ size = 24, disabled }: { size?: number; disabled?: boolean }) {
  const fill = disabled ? '#9CA3AF' : '#008CFF';
  return (
    <svg width={size} height={size} viewBox="115 -350 275 600" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path
        d="M385.16-347c11.1 18.3 16.08 37.17 16.08 61 0 76-64.87 174.7-117.52 244H163.5l-48.2-288.35 105.3-10 25.6 205.17C270-174 299.43-235 299.43-276.56c0-22.77-3.9-38.25-10-51z"
        fill={fill}
      />
    </svg>
  );
}

/** Zelle logo SVG — from Simple Icons */
function ZelleIcon({ size = 24, disabled }: { size?: number; disabled?: boolean }) {
  const fill = disabled ? '#9CA3AF' : '#6D1ED4';
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path d="M13.559 24h-2.841a.483.483 0 0 1-.483-.483v-2.765H5.638a.667.667 0 0 1-.666-.666v-2.234a.67.67 0 0 1 .142-.412l8.139-10.382h-7.25a.667.667 0 0 1-.667-.667V3.914c0-.367.299-.666.666-.666h4.23V.483c0-.266.217-.483.483-.483h2.841c.266 0 .483.217.483.483v2.765h4.323c.367 0 .666.299.666.666v2.137a.67.67 0 0 1-.141.41l-8.19 10.481h7.665c.367 0 .666.299.666.666v2.477a.667.667 0 0 1-.666.667h-4.32v2.765a.483.483 0 0 1-.483.483Z" />
    </svg>
  );
}

export interface PaymentActionIconsProps {
  venmoHandle?: string;
  zelleHandle?: string;
  venmoUrl?: string;
  unpaid?: boolean;
}

export function PaymentActionIcons({
  venmoHandle,
  zelleHandle,
  venmoUrl,
  unpaid = true,
}: PaymentActionIconsProps) {
  const hasVenmo = !!venmoHandle?.trim();
  const hasZelle = !!zelleHandle?.trim();

  const venmoLink = unpaid && hasVenmo && venmoUrl;
  const zelleLink = unpaid && hasZelle ? 'https://www.zellepay.com/' : null;

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
      {venmoLink ? (
        <Tooltip title={`Venmo: @${venmoHandle?.replace(/^@/, '')}`}>
          <IconButton
            component="a"
            href={venmoLink}
            target="_blank"
            rel="noopener noreferrer"
            size="small"
            sx={{ p: 0.5 }}
            aria-label="Open Venmo"
          >
            <VenmoIcon size={20} />
          </IconButton>
        </Tooltip>
      ) : (
        <Tooltip title={unpaid ? 'Add Venmo in Settings' : 'Already paid'}>
          <IconButton size="small" disabled sx={{ p: 0.5 }} aria-label={unpaid ? 'Venmo not set' : 'Already paid'}>
            <VenmoIcon size={20} disabled />
          </IconButton>
        </Tooltip>
      )}
      {zelleLink ? (
        <Tooltip title={`Zelle: ${zelleHandle}`}>
          <IconButton
            component="a"
            href={zelleLink}
            target="_blank"
            rel="noopener noreferrer"
            size="small"
            sx={{ p: 0.5 }}
            aria-label="Open Zelle"
          >
            <ZelleIcon size={20} />
          </IconButton>
        </Tooltip>
      ) : (
        <Tooltip title={unpaid ? 'Add Zelle in Settings' : 'Already paid'}>
          <IconButton size="small" disabled sx={{ p: 0.5 }} aria-label={unpaid ? 'Zelle not set' : 'Already paid'}>
            <ZelleIcon size={20} disabled />
          </IconButton>
        </Tooltip>
      )}
    </Box>
  );
}
