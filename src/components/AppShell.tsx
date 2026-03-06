import type { PropsWithChildren } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import CalculateRoundedIcon from '@mui/icons-material/CalculateRounded';
import {
  Badge,
  Box,
  Button,
  Container,
  IconButton,
  Stack,
  Tab,
  Tabs,
  Toolbar,
  Typography,
} from '@mui/material';
import { useAppState } from '../context/AppState';
import { getMemberDebtSummaries } from '../services/analytics';

const NAV_ITEMS = [
  { path: '/home', label: 'Home', icon: <HomeOutlinedIcon sx={{ fontSize: 20 }} /> },
  { path: '/bills', label: 'Outstanding', icon: <ReceiptLongOutlinedIcon sx={{ fontSize: 20 }} /> },
  { path: '/paid', label: 'All done', icon: <CheckCircleOutlinedIcon sx={{ fontSize: 20 }} /> },
  { path: '/settings', label: 'Settings', icon: <SettingsOutlinedIcon sx={{ fontSize: 20 }} /> },
] as const;

function tabValueFromPath(pathname: string): string | false {
  if (pathname === '/' || pathname === '/home' || pathname.startsWith('/home/')) return '/home';
  if (pathname.startsWith('/bills')) return '/bills';
  if (pathname === '/paid' || pathname.startsWith('/paid/')) return '/paid';
  if (pathname === '/settings' || pathname.startsWith('/settings/')) return '/settings';
  return false;
}

export function AppShell({ children }: PropsWithChildren) {
  const location = useLocation();
  const params = useParams();
  const { bills, members } = useAppState();
  const isBillDetail = location.pathname.startsWith('/bills/') && params.billId;

  const debtSummaries = getMemberDebtSummaries(members, bills);
  const totalOutstanding = debtSummaries.reduce((sum, row) => sum + row.balance, 0);
  const outstandingCount = bills.filter((b) => {
    const paidCount = b.splits.filter((s) => s.paid).length;
    return paidCount < b.splits.length;
  }).length;

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default', position: 'relative' }}>
      {/* Background gradient blobs */}
      <Box
        aria-hidden="true"
        sx={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          pointerEvents: 'none',
          overflow: 'hidden',
        }}
      >
        {/* Coral blob — left center */}
        <Box
          sx={{
            position: 'absolute',
            width: 600,
            height: 600,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255,107,107,0.22) 0%, transparent 70%)',
            filter: 'blur(72px)',
            left: '-8%',
            top: '18%',
          }}
        />
        {/* Yellow blob — right top */}
        <Box
          sx={{
            position: 'absolute',
            width: 520,
            height: 520,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(255,210,100,0.20) 0%, transparent 70%)',
            filter: 'blur(72px)',
            right: '-6%',
            top: '8%',
          }}
        />
        {/* Purple blob — top left */}
        <Box
          sx={{
            position: 'absolute',
            width: 480,
            height: 480,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(150,130,220,0.18) 0%, transparent 70%)',
            filter: 'blur(72px)',
            left: '22%',
            top: '-8%',
          }}
        />
      </Box>
      {/* Header — toolbar + tabs in one div */}
      <Box
        component="header"
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 1100,
          background: 'linear-gradient(135deg, #FF7A75 0%, #F26664 45%, #D94A54 100%)',
          boxShadow: 'inset 0 -1px rgba(255,255,255,0.15)',
        }}
      >
        <Container maxWidth="md" disableGutters sx={{ px: { xs: 2, sm: 3 } }}>
          <Toolbar
            disableGutters
            sx={{
              py: 7.5,
              minHeight: 56,
              justifyContent: 'space-between',
              alignItems: 'center',
              position: 'relative',
            }}
          >
            <Stack direction="row" alignItems="center" spacing={2} sx={{ minWidth: 80 }}>
              {isBillDetail && (
                <Button
                  component={Link}
                  to="/bills"
                  size="small"
                  startIcon={<ArrowBackRoundedIcon sx={{ fontSize: 18 }} />}
                  sx={{ color: 'text.secondary', textTransform: 'none' }}
                >
                  Back
                </Button>
              )}
            </Stack>
            <Box
              component={Link}
              to="/home"
              sx={{
                position: 'absolute',
                left: '50%',
                transform: 'translateX(-50%)',
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                textDecoration: 'none',
                color: 'inherit',
              }}
            >
              <IconButton size="small" sx={{ color: 'primary.main', bgcolor: 'rgba(255, 255, 255, 1)' }} aria-label="Debt Cruncher home">
                <CalculateRoundedIcon sx={{ fontSize: 24 }} />
              </IconButton>
              <Typography
                sx={{
                  fontFamily: "'Bricolage Grotesque', sans-serif",
                  fontSize: 18,
                  fontWeight: 700,
                  color: 'rgba(255, 255, 255, 1)',
                }}
              >
                Debt Cruncher
              </Typography>
            </Box>
            <Box sx={{ minWidth: 80 }} />
          </Toolbar>
          <Tabs
            value={tabValueFromPath(location.pathname)}
            variant="fullWidth"
            sx={{
              minHeight: 48,
              '& .MuiTab-root': { minHeight: 48, textTransform: 'none', fontSize: 16, color: 'rgba(255, 255, 255, 1)' },
              '& .MuiTab-root:not(.Mui-selected)': { fontWeight: 500 },
              '& .MuiTab-root.Mui-selected': { fontWeight: 700, color: 'rgba(255, 255, 255, 1)' },
              '& .MuiTabs-indicator': { backgroundColor: 'rgba(255, 255, 255, 1)', height: 4 },
            }}
          >
            {NAV_ITEMS.map((item) => (
              <Tab
                key={item.path}
                component={Link}
                to={item.path}
                value={item.path}
                icon={
                  item.path === '/bills' && totalOutstanding > 0 ? (
                    <Badge badgeContent={outstandingCount} color="primary" max={9} sx={{ '& .MuiBadge-badge': { fontSize: 10, backgroundColor: 'rgba(255, 255, 255, 1)', color: 'rgba(252, 107, 107, 1)' } }}>
                      {item.icon}
                    </Badge>
                  ) : (
                    item.icon
                  )
                }
                iconPosition="start"
                label={item.label}
              />
            ))}
          </Tabs>
        </Container>
      </Box>
      <Container maxWidth="md" sx={{ py: 5, px: { xs: 2, sm: 3 }, position: 'relative' }}>
        {children}
      </Container>
    </Box>
  );
}
