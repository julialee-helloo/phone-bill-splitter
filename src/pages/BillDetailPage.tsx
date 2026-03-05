import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import {
  Alert,
  Box,
  Button,
  Collapse,
  Stack,
  Switch,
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
import { DataCard, DataRow, PageHeader, PaymentActionIcons, StatusBadge, SummaryCard } from '../ui';

function venmoRequestUrl(username: string, amount: number, note: string): string {
  const base = `https://venmo.com/${username.replace(/^@/, '')}`;
  const params = new URLSearchParams({ txn: 'charge', amount: amount.toFixed(2), note: note.slice(0, 200) });
  return `${base}?${params.toString()}`;
}

export function BillDetailPage() {
  const { billId } = useParams<{ billId: string }>();
  const navigate = useNavigate();
  const { bills, members, onToggleSplitPaid, onMarkMonthPaid, onDeleteBill } = useAppState();
  const [overageExpanded, setOverageExpanded] = useState(true);

  const bill = bills.find((b) => b.id === billId);
  const status = bill ? getBillStatus(bill) : 'unpaid';
  const outstanding = bill ? bill.splits.filter((s) => !s.paid).reduce((sum, s) => sum + s.totalAmount, 0) : 0;
  const allPaid = bill ? bill.splits.every((s) => s.paid) : false;
  const totalDataUsedGb = bill ? bill.memberUsages.reduce((sum, u) => sum + u.dataUsedGb, 0) : 0;
  const specialChargesTotal = bill ? bill.splits.reduce((sum, s) => sum + s.lineSpecialCharges, 0) : 0;
  const hasOverage = bill && bill.overageTotal > 0;
  const hasInternationalWarning = bill?.parserWarnings.some((w) => w.toLowerCase().includes('international'));

  if (!bill) {
    return (
      <Alert severity="warning" sx={{ mb: 4 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={2}>
          Bill not found. It may have been deleted.
          <Button size="small" onClick={() => navigate('/home')}>
            Back to Home
          </Button>
        </Stack>
      </Alert>
    );
  }

  const note = `${bill.billingPeriod} phone bill`;

  return (
    <Stack spacing={4}>
      <PageHeader
        title={bill.billingPeriod}
        subtitle={bill.billingMonth}
        action={
          <Button
            variant="text"
            color="error"
            size="small"
            startIcon={<DeleteOutlineOutlinedIcon sx={{ fontSize: 18 }} />}
            onClick={() => {
              onDeleteBill(bill.id);
              navigate('/home');
            }}
          >
            Delete
          </Button>
        }
      />

      {/* SummaryCard — bill summary */}
      <SummaryCard
        primary={formatCurrencyWithSuffix(bill.billTotal)}
        primaryLabel="Bill total"
      >
        <Stack spacing={2} sx={{ mt: 2 }}>
          <Stack direction="row" alignItems="center" spacing={2} flexWrap="wrap" sx={{ alignSelf: 'flex-start' }}>
            <StatusBadge status={status} />
            {outstanding > 0 && (
              <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 15, fontWeight: 600, color: 'primary.main' }}>
                {formatCurrency(outstanding)} outstanding
              </Typography>
            )}
          </Stack>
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
        </Stack>
      </SummaryCard>

      {/* Who owes what */}
      <DataCard
        title={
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
        }
      >
        <Table size="small" sx={{ tableLayout: 'auto', '& .MuiTableCell-root:first-of-type': { pl: 0 } }}>
          <TableHead>
            <TableRow>
              <TableCell align="left" sx={{ width: 'auto', pl: 0 }}>Member</TableCell>
              <TableCell align="right" sx={{ width: 90 }}>Base</TableCell>
              <TableCell align="right" sx={{ width: 90 }}>Special</TableCell>
              <TableCell align="right" sx={{ width: 90 }}>Overage</TableCell>
              <TableCell align="right" sx={{ width: 110 }}>Total</TableCell>
              <TableCell align="left" sx={{ width: 100, minWidth: 100 }}>Paid</TableCell>
              <TableCell align="left" sx={{ width: 100, minWidth: 100 }}>Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {bill.splits.map((split) => {
              const member = members.find((m) => m.id === split.memberId);
              const venmoHandle = member?.venmoHandle?.replace(/^@/, '');
              const link = venmoHandle ? venmoRequestUrl(venmoHandle, split.totalAmount, note) : null;
              return (
                <TableRow key={split.memberId}>
                  <TableCell align="left" sx={{ width: 'auto', pl: 0 }}>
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
                  <TableCell align="left" sx={{ width: 100, minWidth: 100 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: 0.5 }}>
                      <Switch
                        size="small"
                        checked={split.paid}
                        onChange={(e) => onToggleSplitPaid(bill.id, split.memberId, e.target.checked, 'current user')}
                      />
                      <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 500, color: 'text.secondary' }}>Paid</Typography>
                    </Box>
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
      </DataCard>

      {/* Overage detail — conditional, expandable when overage > 0 */}
      {hasOverage && (
        <DataCard
          title={
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ width: '100%' }}>
              <span>Overage detail</span>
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
              Included {formatGb(bill.effectiveIncludedDataGb)} (plan) · Used {formatGb(totalDataUsedGb)} · Overage {formatGb(bill.overageGb)} @ {formatCurrency(bill.overageRate)}/GB = {formatCurrency(bill.overageTotal)}
            </Typography>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell align="left">Member</TableCell>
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
                      <TableCell align="left">{split.memberName}</TableCell>
                      <TableCell align="right">{formatGb(dataUsed)}</TableCell>
                      <TableCell align="right">{formatGb(excessGb)}</TableCell>
                      <TableCell align="right">{formatCurrency(split.overageAmount)}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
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
          <Table size="small" sx={{ mt: 2 }}>
            <TableHead>
              <TableRow>
                <TableCell align="left">Member</TableCell>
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
                      <TableCell align="left">{split.memberName}</TableCell>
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

      {!allPaid && (
        <Button variant="outlined" color="success" onClick={() => onMarkMonthPaid(bill.id)}>
          Mark bill paid
        </Button>
      )}
    </Stack>
  );
}
