import { Box, IconButton, Tooltip } from '@mui/material';

/** Venmo logo — from Ionicons */
function VenmoIcon({ size = 24, disabled }: { size?: number; disabled?: boolean }) {
  const fill = disabled ? '#9CA3AF' : '#008CFF';
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path
        d="M444.17 32H70.28C49.85 32 32 46.7 32 66.89V441.6C32 461.91 49.85 480 70.28 480H444.06C464.6 480 480 461.8 480 441.61V66.89C480.12 46.7 464.6 32 444.17 32ZM278 387H174.32L132.75 138.44L223.5 129.82L245.5 306.69C266.03 273.24 291.38 220.69 291.38 184.82C291.38 165.2 288.02 151.82 282.77 140.82L365.4 124.1C374.96 139.88 379.26 156.1 379.26 176.67C379.25 242.17 323.34 327.26 278 387Z"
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

  const iconSize = 20;
  const buttonSx = { p: 0.5, width: 32, height: 32, '& svg': { width: iconSize, height: iconSize } };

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
            sx={buttonSx}
            aria-label="Open Venmo"
          >
            <VenmoIcon size={iconSize} />
          </IconButton>
        </Tooltip>
      ) : (
        <Tooltip title={unpaid ? 'Add Venmo in Settings' : 'Already paid'}>
          <IconButton size="small" disabled sx={buttonSx} aria-label={unpaid ? 'Venmo not set' : 'Already paid'}>
            <VenmoIcon size={iconSize} disabled />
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
            sx={buttonSx}
            aria-label="Open Zelle"
          >
            <ZelleIcon size={iconSize} />
          </IconButton>
        </Tooltip>
      ) : (
        <Tooltip title={unpaid ? 'Add Zelle in Settings' : 'Already paid'}>
          <IconButton size="small" disabled sx={buttonSx} aria-label={unpaid ? 'Zelle not set' : 'Already paid'}>
            <ZelleIcon size={iconSize} disabled />
          </IconButton>
        </Tooltip>
      )}
    </Box>
  );
}
