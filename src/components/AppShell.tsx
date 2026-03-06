import type { PropsWithChildren } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import CalculateRoundedIcon from '@mui/icons-material/CalculateRounded';
import {
  AppBar,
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
  { path: '/bills', label: 'Bills', icon: <ReceiptLongOutlinedIcon sx={{ fontSize: 20 }} /> },
  { path: '/paid', label: 'Paid', icon: <CheckCircleOutlinedIcon sx={{ fontSize: 20 }} /> },
  { path: '/settings', label: 'Settings', icon: <SettingsOutlinedIcon sx={{ fontSize: 20 }} /> },
] as const;

function tabValueFromPath(pathname: string): string {
  if (pathname.startsWith('/bills')) return '/bills';
  const match = NAV_ITEMS.find((item) => pathname === item.path || pathname.startsWith(item.path + '/'));
  return match ? match.path : '/home';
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
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar
        position="sticky"
        color="inherit"
        elevation={0}
        sx={{
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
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
              <IconButton size="small" sx={{ color: 'primary.main' }} aria-label="Debt Cruncher home">
                <CalculateRoundedIcon sx={{ fontSize: 24 }} />
              </IconButton>
              <Typography
                sx={{
                  fontFamily: "'Bricolage Grotesque', sans-serif",
                  fontSize: 18,
                  fontWeight: 700,
                  color: 'text.primary',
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
              minHeight: 44,
              '& .MuiTab-root': { minHeight: 44, textTransform: 'none', fontSize: 14 },
              '& .MuiTabs-indicator': { backgroundColor: 'primary.main' },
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
                    <Badge badgeContent={outstandingCount} color="primary" max={9} sx={{ '& .MuiBadge-badge': { fontSize: 10 } }}>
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
      </AppBar>
      <Container maxWidth="md" sx={{ py: 5, px: { xs: 2, sm: 3 } }}>
        {children}
      </Container>
    </Box>
  );
}
