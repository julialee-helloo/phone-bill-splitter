import { Fragment, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Collapse,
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
import { getMemberDebtSummaries } from '../services/analytics';
import { formatCurrency, formatCurrencyWithSuffix } from '../services/formatters';
import { monthLabelFromKey } from '../services/formatters';
import { DataCard, PageHeader, SummaryCard } from '../ui';

export function OutstandingPage() {
  const { bills, members } = useAppState();
  const navigate = useNavigate();
  const [expandedMemberId, setExpandedMemberId] = useState<string | null>(null);

  const debtSummaries = useMemo(
    () => getMemberDebtSummaries(members, bills),
    [members, bills]
  );

  const totalOutstanding = debtSummaries.reduce((sum, row) => sum + row.balance, 0);

  const hasBills = bills.length > 0;
  const allCaughtUp = hasBills && totalOutstanding === 0;

  return (
    <Stack spacing={4}>
      <PageHeader
        title="Outstanding"
        subtitle="Who still owes what. Expand a member to see unpaid months and open the bill."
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

      {debtSummaries.length > 0 ? (
        <DataCard title="By member">
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ width: 48 }} />
                <TableCell align="left">Member</TableCell>
                <TableCell align="right" sx={{ width: 100 }}>Total owed</TableCell>
                <TableCell align="right" sx={{ width: 100 }}>Paid</TableCell>
                <TableCell align="right" sx={{ width: 110 }}>Outstanding</TableCell>
                <TableCell align="right" sx={{ width: 100 }}>Unpaid months</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {debtSummaries.map((row) => {
              const isExpanded = expandedMemberId === row.memberId;
              const unpaidItems = row.items.filter((i) => !i.paid);
              return (
                <Fragment key={row.memberId}>
                  <TableRow
                    hover={unpaidItems.length > 0}
                    sx={{ cursor: unpaidItems.length > 0 ? 'pointer' : 'default' }}
                    onClick={() =>
                      unpaidItems.length > 0 && setExpandedMemberId(isExpanded ? null : row.memberId)
                    }
                  >
                    <TableCell sx={{ width: 48 }}>
                      {unpaidItems.length > 0 && (
                        <Box sx={{ display: 'flex', alignItems: 'center', color: 'text.secondary' }}>
                          {isExpanded ? <ExpandLessIcon fontSize="small" /> : <ExpandMoreIcon fontSize="small" />}
                        </Box>
                      )}
                    </TableCell>
                    <TableCell align="left">
                      <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 15, fontWeight: 500 }}>{row.memberName}</Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 15, fontWeight: 500 }}>{formatCurrency(row.totalOwed)}</Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 15, fontWeight: 400, color: 'text.secondary' }}>{formatCurrency(row.totalPaid)}</Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography
                        sx={{
                          fontFamily: "'DM Sans', sans-serif",
                          fontSize: 15,
                          fontWeight: 600,
                          color: row.balance > 0 ? 'primary.main' : 'text.secondary',
                        }}
                      >
                        {formatCurrencyWithSuffix(row.balance)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 15, fontWeight: 500, color: 'text.secondary' }}>{row.unpaidMonths}</Typography>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell colSpan={6} sx={{ py: 0, borderBottom: 'none', bgcolor: 'action.hover' }}>
                      <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                        <Stack spacing={1} sx={{ py: 2, pl: 6, pr: 4 }}>
                          {unpaidItems.map((item) => (
                            <Stack
                              key={item.billId}
                              direction="row"
                              alignItems="center"
                              justifyContent="space-between"
                              spacing={2}
                            >
                              <Typography variant="body2">
                                {monthLabelFromKey(item.billingMonth)} — {formatCurrency(item.amount)}
                              </Typography>
                              <Typography
                                component="button"
                                variant="body2"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigate(`/bills/${item.billId}`);
                                }}
                                sx={{
                                  border: 'none',
                                  background: 'none',
                                  cursor: 'pointer',
                                  color: 'primary.main',
                                  fontWeight: 500,
                                  p: 0,
                                  '&:hover': { textDecoration: 'underline' },
                                }}
                              >
                                Open bill
                              </Typography>
                            </Stack>
                          ))}
                        </Stack>
                      </Collapse>
                    </TableCell>
                  </TableRow>
                </Fragment>
              );
            })}
          </TableBody>
        </Table>
      </DataCard>
      ) : (
        <DataCard title="Nothing outstanding">
          <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
            You&apos;re all set. Add members in Settings and upload bills from Home when you&apos;re ready.
          </Typography>
        </DataCard>
      )}
    </Stack>
  );
}
