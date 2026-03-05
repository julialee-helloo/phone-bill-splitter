import {
  Card,
  CardContent,
  Chip,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import type { MemberDebtSummary } from '../types/billing';
import { formatCurrency } from '../services/formatters';

interface AccumulatedDebtPageProps {
  debtSummaries: MemberDebtSummary[];
}

export function AccumulatedDebtPage({ debtSummaries }: AccumulatedDebtPageProps) {
  const totalOutstanding = debtSummaries.reduce((sum, row) => sum + row.balance, 0);
  const totalPaid = debtSummaries.reduce((sum, row) => sum + row.totalPaid, 0);

  return (
    <Stack spacing={3}>
      <Card>
        <CardContent>
          <Typography variant="h5" fontWeight={700}>
            Accumulated Debt
          </Typography>
          <Typography color="text.secondary">
            Unpaid balances across all uploaded months.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 2 }}>
            <Chip label={`Outstanding ${formatCurrency(totalOutstanding)}`} color={totalOutstanding > 0 ? 'warning' : 'success'} />
            <Chip label={`Collected ${formatCurrency(totalPaid)}`} />
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Member</TableCell>
                <TableCell align="right">Total Owed</TableCell>
                <TableCell align="right">Total Paid</TableCell>
                <TableCell align="right">Balance</TableCell>
                <TableCell align="right">Unpaid Months</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {debtSummaries.map((summary) => (
                <TableRow key={summary.memberId}>
                  <TableCell>{summary.memberName}</TableCell>
                  <TableCell align="right">{formatCurrency(summary.totalOwed)}</TableCell>
                  <TableCell align="right">{formatCurrency(summary.totalPaid)}</TableCell>
                  <TableCell align="right">
                    <Typography fontWeight={700} color={summary.balance > 0 ? 'warning.main' : 'success.main'}>
                      {formatCurrency(summary.balance)}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">{summary.unpaidMonths}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </Stack>
  );
}
