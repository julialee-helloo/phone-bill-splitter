import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Collapse,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import { useAppState } from '../context/AppState';
import { getBillStatus } from '../services/analytics';
import { formatCurrency, formatCurrencyWithSuffix, formatGb, summarizeChargeDescription } from '../services/formatters';
import { venmoRequestUrl } from '../services/payments';
import { DataCard, DataRow, PaymentActionIcons, StatusBadge } from '../ui';

export function BillDetailPage() {
  const { billId } = useParams<{ billId: string }>();
  const navigate = useNavigate();
  const { bills, members, onToggleSplitPaid, onMarkMonthPaid, onDeleteBill } = useAppState();
  const [overageExpanded, setOverageExpanded] = useState(true);

  const bill = bills.find((b) => b.id === billId);
  const status = bill ? getBillStatus(bill) : 'unpaid';
  const allPaid = bill ? bill.splits.every((s) => s.paid) : false;
  const unpaidAmount = bill
    ? bill.splits.filter((s) => !s.paid).reduce((sum, s) => sum + s.totalAmount, 0)
    : 0;
  const totalDataUsedGb = bill ? bill.memberUsages.reduce((sum, u) => sum + u.dataUsedGb, 0) : 0;
  const specialChargesTotal = bill ? bill.splits.reduce((sum, s) => sum + s.lineSpecialCharges, 0) : 0;
  const hasOverage = bill && bill.overageTotal > 0;
  const hasInternationalWarning = bill?.parserWarnings.some((w) => w.toLowerCase().includes('international'));

  if (!bill) {
    return (
      <Alert severity="warning" sx={{ mb: 4 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={2}>
          Bill not found. It may have been deleted.
          <Button size="small" onClick={() => navigate('/bills')}>
            Back to Home
          </Button>
        </Stack>
      </Alert>
    );
  }

  const note = `${bill.billingPeriod} phone bill`;

  const tableContainerSx = {
    bgcolor: '#FFFFFF',
    borderRadius: 2,
    overflow: 'hidden',
  };

  return (
    <Stack spacing={4}>
      {/* Page heading — amount + status badge + period */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Stack spacing={0.5}>
          <Typography
            sx={{
              fontFamily: "'Bricolage Grotesque', sans-serif",
              fontSize: 32,
              fontWeight: 700,
              lineHeight: 1.2,
              color: '#1A1A1A',
            }}
          >
            {formatCurrencyWithSuffix(bill.billTotal)}
            {(status === 'unpaid' || status === 'partially_paid') && unpaidAmount > 0 && (
              <Box
                component="span"
                sx={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: 20,
                  fontWeight: 500,
                  color: '#ff6b6b',
                  ml: 0.5,
                }}
              >
                ({formatCurrency(unpaidAmount)} {status === 'unpaid' ? 'unpaid' : 'left'})
              </Box>
            )}
          </Typography>
          <Typography
            sx={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: 15,
              fontWeight: 700,
              color: 'text.secondary',
            }}
          >
            {bill.billingMonth}:{' '}
            <Box component="span" sx={{ fontWeight: 400 }}>{bill.billingPeriod}</Box>
          </Typography>
        </Stack>
        <StatusBadge status={status} />
      </Box>

      {/* Summary metadata card */}
      <DataCard>
        <Stack
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
            gap: 2,
            alignItems: 'start',
          }}
        >
          <DataRow label="Billing period" value={bill.billingPeriod} />
          <DataRow label="Included data (plan)" value={formatGb(bill.effectiveIncludedDataGb)} />
          <DataRow label="Total data used" value={formatGb(totalDataUsedGb)} />
          <DataRow label="Overage total" value={formatCurrency(bill.overageTotal)} />
          {specialChargesTotal > 0 && (
            <DataRow label="Special charges" value={formatCurrency(specialChargesTotal)} />
          )}
        </Stack>
      </DataCard>

      {/* Who owes what */}
      <DataCard
        title={
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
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
              Who owes what
            </Typography>
            {!allPaid && (
              <Button
                size="small"
                variant="contained"
                startIcon={<EditOutlinedIcon sx={{ fontSize: 16 }} />}
                onClick={() => onMarkMonthPaid(bill.id)}
                sx={{
                  borderRadius: '20px',
                  bgcolor: '#FFFFFF',
                  color: 'text.primary',
                  border: '1px solid #e5e7eb',
                  fontSize: 14,
                  fontWeight: 600,
                  fontFamily: "'DM Sans', sans-serif",
                  textTransform: 'none',
                  px: 1.5,
                  py: 0.75,
                  '&:hover': { bgcolor: '#F9FAFB', borderColor: '#d1d5db' },
                }}
              >
                Mark all as paid
              </Button>
            )}
          </Box>
        }
      >
        <Box sx={tableContainerSx}>
          <Table size="small" sx={{ tableLayout: 'auto', '& .MuiTableCell-root:first-of-type': { pl: 2 } }}>
            <TableHead>
              <TableRow>
                <TableCell align="left" sx={{ width: 'auto', pl: 2 }}>Member</TableCell>
              <TableCell align="right" sx={{ width: 90 }}>Base</TableCell>
              <TableCell align="right" sx={{ width: 90 }}>Special</TableCell>
              <TableCell align="right" sx={{ width: 90 }}>Overage</TableCell>
              <TableCell align="right" sx={{ width: 110 }}>Total</TableCell>
              <TableCell align="left" sx={{ width: 56, minWidth: 56 }}>Paid</TableCell>
              <TableCell align="left" sx={{ width: 100, minWidth: 100 }}>Collect</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {bill.splits.map((split) => {
              const member = members.find((m) => m.id === split.memberId);
              const venmoHandle = member?.venmoHandle?.replace(/^@/, '');
              const link = venmoHandle ? venmoRequestUrl(venmoHandle, split.totalAmount, note) : null;
              return (
                <TableRow key={split.memberId}>
                  <TableCell align="left" sx={{ width: 'auto', pl: 2 }}>
                    <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 15, fontWeight: 500 }}>{split.memberName}</Typography>
                  </TableCell>
                  <TableCell align="right" sx={{ width: 90 }}>
                    <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 15, fontWeight: 500, color: 'text.secondary' }}>{formatCurrency(split.sharedBaselineAmount)}</Typography>
                  </TableCell>
                  <TableCell align="right" sx={{ width: 90 }}>
                    <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 15, fontWeight: 500, color: 'text.secondary' }}>{formatCurrency(split.lineSpecialCharges)}</Typography>
                  </TableCell>
                  <TableCell align="right" sx={{ width: 90 }}>
                    <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 15, fontWeight: 500, color: 'text.secondary' }}>{formatCurrency(split.overageAmount)}</Typography>
                  </TableCell>
                  <TableCell align="right" sx={{ width: 110 }}>
                    <Typography sx={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontSize: 16, fontWeight: 700, whiteSpace: 'nowrap' }}>{formatCurrencyWithSuffix(split.totalAmount)}</Typography>
                  </TableCell>
                  <TableCell align="left" sx={{ width: 56, minWidth: 56 }}>
                    <Checkbox
                      size="small"
                      checked={split.paid}
                      onChange={(e) => onToggleSplitPaid(bill.id, split.memberId, e.target.checked, 'current user')}
                      sx={{ p: 0.5 }}
                      aria-label="Paid"
                    />
                  </TableCell>
                  <TableCell align="left" sx={{ width: 100, minWidth: 100 }}>
                    <PaymentActionIcons
                      venmoHandle={member?.venmoHandle}
                      zelleHandle={member?.zelleHandle}
                      venmoUrl={link ?? undefined}
                      unpaid={!split.paid}
                    />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        </Box>
      </DataCard>

      {/* Overage detail — conditional, expandable when overage > 0 */}
      {hasOverage && (
        <DataCard
          title={
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ width: '100%' }}>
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
                Overage detail
              </Typography>
              <Button
                size="small"
                endIcon={overageExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                onClick={() => setOverageExpanded((v) => !v)}
              >
                {overageExpanded ? 'Collapse' : 'Expand'}
              </Button>
            </Stack>
          }
        >
          <Collapse in={overageExpanded}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Included {formatGb(bill.effectiveIncludedDataGb)} (plan) · Used {formatGb(totalDataUsedGb)} · Overage {formatGb(bill.overageGb)} ({Math.ceil(bill.overageGb)} GB charged @ {formatCurrency(bill.overageRate)}/GB) = {formatCurrency(bill.overageTotal)}
            </Typography>
            <Box sx={tableContainerSx}>
              <Table size="small" sx={{ '& .MuiTableCell-root:first-of-type': { pl: 2 } }}>
                <TableHead>
                <TableRow>
                  <TableCell align="left" sx={{ pl: 2 }}>Member</TableCell>
                  <TableCell align="right">Data used</TableCell>
                  <TableCell align="right">Overage (GB)</TableCell>
                  <TableCell align="right">Overage $</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {bill.splits.map((split) => {
                  const usage = bill.memberUsages.find((u) => u.memberId === split.memberId);
                  const dataUsed = usage?.dataUsedGb ?? 0;
                  const excessGb = usage?.excessGb ?? 0;
                  return (
                    <TableRow key={split.memberId}>
                      <TableCell align="left" sx={{ pl: 2 }}>{split.memberName}</TableCell>
                      <TableCell align="right">{formatGb(dataUsed)}</TableCell>
                      <TableCell align="right">{formatGb(excessGb)}</TableCell>
                      <TableCell align="right">
                        <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 15, fontWeight: 700 }}>{formatCurrency(split.overageAmount)}</Typography>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
            </Box>
          </Collapse>
        </DataCard>
      )}

      {/* Special charges — only when they exist */}
      {specialChargesTotal > 0 && (
        <DataCard
          title={
            <Stack spacing={0.5}>
              <Typography sx={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontSize: 18, fontWeight: 700, color: 'text.primary' }}>
                Special charges
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13 }}>
                Per-line charges (e.g. international, device fees) from the bill.
              </Typography>
            </Stack>
          }
        >
          <Box sx={{ ...tableContainerSx, mt: 2 }}>
            <Table size="small" sx={{ '& .MuiTableCell-root:first-of-type': { pl: 2 } }}>
              <TableHead>
                <TableRow>
                  <TableCell align="left" sx={{ pl: 2 }}>Member</TableCell>
                  <TableCell align="left">Description</TableCell>
                  <TableCell align="right">Amount</TableCell>
                </TableRow>
              </TableHead>
            <TableBody>
              {bill.splits
                .filter((s) => s.lineSpecialCharges > 0)
                .map((split) => {
                  const descriptions = bill.memberSpecialChargeDescriptions?.[split.memberId] ?? [];
                  const what = descriptions.length > 0 ? descriptions.join(' · ') : '—';
                  const summarized = descriptions.length > 0 ? descriptions.map(summarizeChargeDescription).join(' · ') : '—';
                  return (
                    <TableRow key={split.memberId}>
                      <TableCell align="left" sx={{ pl: 2 }}>{split.memberName}</TableCell>
                      <TableCell align="left" sx={{ maxWidth: 280 }}>
                        <Tooltip title={what} placement="top" enterDelay={300}>
                          <Typography
                            sx={{
                              fontFamily: "'DM Sans', sans-serif",
                              fontSize: 15,
                              color: 'text.secondary',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                            }}
                          >
                            {summarized}
                          </Typography>
                        </Tooltip>
                      </TableCell>
                      <TableCell align="right">{formatCurrency(split.lineSpecialCharges)}</TableCell>
                    </TableRow>
                  );
                })}
            </TableBody>
          </Table>
          </Box>
          {hasInternationalWarning && (
            <Alert severity="info" sx={{ mt: 2 }}>
              This bill may include international or roaming charges. Check parser notes for details.
            </Alert>
          )}
        </DataCard>
      )}

      {bill.parserWarnings.length > 0 && (
        <Alert severity="warning">
          <Typography variant="body2" fontWeight={500} gutterBottom>Parser notes</Typography>
          {bill.parserWarnings.map((w) => (
            <Typography variant="body2" key={w}>{w}</Typography>
          ))}
        </Alert>
      )}

      {/* Delete bill — bottom */}
      <Button
        variant="outlined"
        onClick={() => {
          onDeleteBill(bill.id);
          navigate('/bills');
        }}
        sx={{
          borderRadius: '20px',
          borderColor: '#e5e7eb',
          color: 'text.secondary',
          fontSize: 14,
          fontWeight: 600,
          fontFamily: "'DM Sans', sans-serif",
          textTransform: 'none',
          py: 0.75,
          '&:hover': { borderColor: '#d1d5db', bgcolor: 'transparent' },
        }}
      >
        Delete bill
      </Button>
    </Stack>
  );
}
