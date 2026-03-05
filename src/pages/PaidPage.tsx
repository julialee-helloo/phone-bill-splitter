import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useAppState } from '../context/AppState';
import { getPaidBills } from '../services/analytics';
import { formatCurrencyWithSuffix, monthLabelFromKey } from '../services/formatters';
import { DataCard, PageHeader, StatusBadge } from '../ui';

export function PaidPage() {
  const { bills } = useAppState();
  const navigate = useNavigate();

  const paidBills = useMemo(() => getPaidBills(bills), [bills]);

  return (
    <Stack spacing={4}>
      <PageHeader
        title="Paid"
        subtitle="Bills that are fully paid. Click a row to view details or send reminders."
      />

      <DataCard title="Paid bills">
        {paidBills.length > 0 ? (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell align="left">Month</TableCell>
                <TableCell align="right">Total</TableCell>
                <TableCell align="left">Status</TableCell>
                <TableCell align="left">Updated</TableCell>
                <TableCell align="right" />
              </TableRow>
            </TableHead>
            <TableBody>
              {paidBills.map((bill) => {
                const lastActivity = bill.updatedAt
                  ? new Date(bill.updatedAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })
                  : '—';
                return (
                  <TableRow
                    key={bill.id}
                    hover
                    sx={{ cursor: 'pointer' }}
                    onClick={() => navigate(`/bills/${bill.id}`)}
                  >
                    <TableCell align="left">
                      <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 15, fontWeight: 500 }}>
                        {monthLabelFromKey(bill.billingMonth)}
                      </Typography>
                      <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: 'text.secondary' }}>
                        {bill.billingPeriod}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography sx={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontSize: 15, fontWeight: 600 }}>
                        {formatCurrencyWithSuffix(bill.billTotal)}
                      </Typography>
                    </TableCell>
                    <TableCell align="left">
                      <StatusBadge status="paid" />
                    </TableCell>
                    <TableCell align="left">
                      <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: 'text.secondary' }}>
                        {lastActivity}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 15, fontWeight: 500, color: 'primary.main' }}>
                        Open bill
                      </Typography>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        ) : (
          <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 15, color: 'text.secondary', textAlign: 'center', py: 4 }}>
            No paid bills yet — upload from Home and mark them paid as you collect.
          </Typography>
        )}
      </DataCard>
    </Stack>
  );
}
