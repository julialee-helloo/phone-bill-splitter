import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import {
  Box,
  Button,
  Checkbox,
  Collapse,
  IconButton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import { useAppState } from '../context/AppState';
import { getBillStatus, getMemberDebtSummaries } from '../services/analytics';
import { formatCurrency, formatCurrencyWithSuffix } from '../services/formatters';
import { venmoRequestUrl } from '../services/payments';
import { BillRow, DataCard, PageHeader, PaymentActionIcons, SummaryCard } from '../ui';

export function OutstandingPage() {
  const { bills, members, onMarkMonthPaid, onToggleSplitPaid } = useAppState();
  const navigate = useNavigate();
  const [expandedMemberIds, setExpandedMemberIds] = useState<Set<string>>(new Set());

  const debtSummaries = useMemo(
    () => getMemberDebtSummaries(members, bills),
    [members, bills]
  );

  const outstandingSummaries = useMemo(
    () => debtSummaries.filter((s) => s.balance > 0),
    [debtSummaries]
  );

  const totalOutstanding = debtSummaries.reduce((sum, row) => sum + row.balance, 0);
  const unpaidBillsList = useMemo(
    () =>
      bills
        .filter((b) => {
          const s = getBillStatus(b);
          return s === 'unpaid' || s === 'partially_paid';
        })
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 3),
    [bills]
  );
  const unpaidBills = useMemo(
    () => bills.filter((b) => b.splits.some((s) => !s.paid)),
    [bills]
  );

  const hasBills = bills.length > 0;
  const allCaughtUp = hasBills && totalOutstanding === 0;

  const toggleExpand = (memberId: string) => {
    setExpandedMemberIds((prev) => {
      const next = new Set(prev);
      if (next.has(memberId)) next.delete(memberId);
      else next.add(memberId);
      return next;
    });
  };

  const handleMarkAllPaid = () => {
    unpaidBills.forEach((bill) => onMarkMonthPaid(bill.id));
  };

  const handleMarkMemberPaid = (memberId: string) => {
    debtSummaries
      .find((s) => s.memberId === memberId)
      ?.items.filter((i) => !i.paid)
      .forEach((item) => onToggleSplitPaid(item.billId, memberId, true, 'current user'));
  };

  const note = 'Phone bill — outstanding balance';

  return (
    <Stack spacing={4}>
      <PageHeader
        title="Outstanding"
        subtitle="All bills. Outstanding balances by member. Click a row to view details."
      />

      {totalOutstanding > 0 && (
        <SummaryCard
          primary={formatCurrencyWithSuffix(totalOutstanding)}
          primaryLabel="Total outstanding"
        />
      )}

      {allCaughtUp && (
        <SummaryCard
          primary="All caught up"
          primaryLabel="No outstanding balances — nothing due right now."
          variant="success"
        />
      )}

      {hasBills && outstandingSummaries.length > 0 && (
        <DataCard
          title={
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
              <Typography
                sx={{
                  fontFamily: "'Bricolage Grotesque', sans-serif",
                  fontSize: 18,
                  fontWeight: 700,
                  color: 'text.primary',
                }}
              >
                Outstanding by person
              </Typography>
              {unpaidBills.length > 0 && (
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<EditOutlinedIcon sx={{ fontSize: 16 }} />}
                  onClick={handleMarkAllPaid}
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
          <Box sx={{ bgcolor: '#FFFFFF', borderRadius: '32px', overflow: 'hidden', mt: 2 }}>
            <Box sx={{ pb: 2 }}>
              <Table size="small" sx={{ width: '100%', '& .MuiTableCell-root:first-of-type': { pl: 2 } }}>
              <TableHead>
                <TableRow>
                  <TableCell align="left" sx={{ width: 48, borderBottom: '1px solid #e5e7eb' }} />
                  <TableCell align="left" sx={{ borderBottom: '1px solid #e5e7eb' }}>Member</TableCell>
                  <TableCell align="right" sx={{ borderBottom: '1px solid #e5e7eb' }}>Total</TableCell>
                  <TableCell align="right" sx={{ borderBottom: '1px solid #e5e7eb' }}>Months</TableCell>
                  <TableCell align="left" sx={{ borderBottom: '1px solid #e5e7eb' }}>Paid</TableCell>
                  <TableCell align="left" sx={{ borderBottom: '1px solid #e5e7eb' }}>Collect total</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {outstandingSummaries.map((summary, index) => {
                  const member = members.find((m) => m.id === summary.memberId);
                  const venmoHandle = member?.venmoHandle?.replace(/^@/, '');
                  const venmoLink =
                    summary.balance > 0 && venmoHandle
                      ? venmoRequestUrl(venmoHandle, summary.balance, note)
                      : undefined;
                  const unpaidItems = summary.items.filter((i) => !i.paid);
                  const hasUnpaid = unpaidItems.length > 0;
                  const isPaid = summary.balance === 0;
                  const isExpanded = expandedMemberIds.has(summary.memberId);
                  const isLastRow = index === outstandingSummaries.length - 1;

                  return (
                    <React.Fragment key={summary.memberId}>
                      <TableRow hover sx={{ '& .MuiTableCell-root': { borderBottom: isExpanded || isLastRow ? 'none' : '1px solid #e5e7eb' } }}>
                        <TableCell align="left" sx={{ width: 48, pl: 2 }}>
                          {hasUnpaid ? (
                            <IconButton
                              size="small"
                              onClick={() => toggleExpand(summary.memberId)}
                              aria-label={isExpanded ? 'Collapse' : 'Expand'}
                            >
                              {isExpanded ? (
                                <ExpandLessIcon fontSize="small" />
                              ) : (
                                <ExpandMoreIcon fontSize="small" />
                              )}
                            </IconButton>
                          ) : null}
                        </TableCell>
                        <TableCell align="left">
                          <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 15, fontWeight: 500 }}>
                            {summary.memberName}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography
                            sx={{
                              fontFamily: "'Bricolage Grotesque', sans-serif",
                              fontSize: 16,
                              fontWeight: 700,
                              color: summary.balance > 0 ? 'text.primary' : 'text.secondary',
                            }}
                          >
                            {formatCurrencyWithSuffix(summary.balance)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 15, color: 'text.secondary' }}>
                            {summary.unpaidMonths}
                          </Typography>
                        </TableCell>
                        <TableCell align="left">
                          <Checkbox
                            size="small"
                            checked={isPaid}
                            disabled={isPaid}
                            onChange={() => handleMarkMemberPaid(summary.memberId)}
                            sx={{ p: 0.5 }}
                            aria-label="Paid"
                          />
                        </TableCell>
                        <TableCell align="left">
                          <PaymentActionIcons
                            venmoHandle={member?.venmoHandle}
                            zelleHandle={member?.zelleHandle}
                            venmoUrl={venmoLink}
                            unpaid={summary.balance > 0}
                          />
                        </TableCell>
                      </TableRow>
                      <TableRow sx={{ visibility: isExpanded ? 'visible' : 'collapse', '& .MuiTableCell-root': { borderTop: 'none' } }}>
                        <TableCell colSpan={6} sx={{ py: 0, borderBottom: isLastRow ? 'none' : '1px solid #e5e7eb', verticalAlign: 'top' }}>
                          <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                            <Stack sx={{ py: 0.5, pl: 6 }} direction="row" flexWrap="wrap" gap={1.5}>
                              {unpaidItems.map((item) => (
                                <Box
                                  key={item.billId}
                                  component="button"
                                  onClick={() => navigate(`/bills/${item.billId}`)}
                                  sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 0.5,
                                    px: 3,
                                    py: 1.25,
                                    borderRadius: '96px',
                                    bgcolor: '#f6f7f8',
                                    border: 'none',
                                    cursor: 'pointer',
                                    textAlign: 'left',
                                    '&:hover': { bgcolor: '#e5e7eb' },
                                  }}
                                >
                                  <Typography
                                    sx={{
                                      fontFamily: "'DM Sans', sans-serif",
                                      fontSize: 15,
                                      fontWeight: 500,
                                      color: 'text.primary',
                                    }}
                                  >
                                    {item.billingPeriod} —{' '}
                                  </Typography>
                                  <Typography
                                    sx={{
                                      fontFamily: "'DM Sans', sans-serif",
                                      fontSize: 15,
                                      fontWeight: 700,
                                      color: 'text.primary',
                                    }}
                                  >
                                    {formatCurrency(item.amount)}
                                  </Typography>
                                </Box>
                              ))}
                            </Stack>
                          </Collapse>
                        </TableCell>
                      </TableRow>
                    </React.Fragment>
                  );
                })}
              </TableBody>
            </Table>
            </Box>
          </Box>
        </DataCard>
      )}

      {unpaidBillsList.length > 0 ? (
        <DataCard title="Outstanding by month">
          <Stack spacing={2}>
            {unpaidBillsList.map((bill) => (
              <BillRow key={bill.id} bill={bill} onOpen={(id) => navigate(`/bills/${id}`)} />
            ))}
          </Stack>
        </DataCard>
      ) : hasBills ? (
        <DataCard title="Outstanding by month">
          <Typography
            sx={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: 15,
              fontWeight: 400,
              color: 'text.secondary',
              textAlign: 'center',
              py: 5,
              lineHeight: 1.5,
            }}
          >
            No unpaid bills — you&apos;re all caught up.
          </Typography>
        </DataCard>
      ) : (
        <DataCard title="No bills yet">
          <Typography
            sx={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: 15,
              fontWeight: 400,
              color: 'text.secondary',
              textAlign: 'center',
              py: 5,
              lineHeight: 1.5,
            }}
          >
            Upload a bill from Home to get started.
          </Typography>
        </DataCard>
      )}
    </Stack>
  );
}
