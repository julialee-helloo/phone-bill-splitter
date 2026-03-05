import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import DoneAllRoundedIcon from '@mui/icons-material/DoneAllRounded';
import LaunchRoundedIcon from '@mui/icons-material/LaunchRounded';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Button,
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
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import type { BillRecord, MonthlyBillGroup } from '../types/billing';
import { formatCurrency, monthLabelFromKey } from '../services/formatters';

interface MonthlyBillsPageProps {
  groups: MonthlyBillGroup[];
  onOpenBill: (billId: string) => void;
  onDeleteBill: (billId: string) => void;
  onMarkMonthPaid: (billId: string) => void;
}

export function MonthlyBillsPage({
  groups,
  onOpenBill,
  onDeleteBill,
  onMarkMonthPaid,
}: MonthlyBillsPageProps) {
  if (groups.length === 0) {
    return (
      <Card>
        <CardContent>
          <Typography variant="h6" fontWeight={700}>
            No Bills Yet
          </Typography>
          <Typography color="text.secondary">
            Upload your first monthly bill to start tracking debt and metrics.
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Stack spacing={2}>
      <Typography variant="h5" fontWeight={700}>
        Monthly Bills
      </Typography>
      {groups.map((group) => (
        <Accordion key={group.billingMonth} defaultExpanded>
          <AccordionSummary expandIcon={<ExpandMoreRoundedIcon />}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ xs: 'flex-start', sm: 'center' }} sx={{ width: '100%', justifyContent: 'space-between' }}>
              <Stack spacing={0.25}>
                <Typography variant="h6" fontWeight={700}>
                  {monthLabelFromKey(group.billingMonth)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {group.bills.length} bill{group.bills.length !== 1 ? 's' : ''} uploaded
                </Typography>
              </Stack>
              <Stack direction="row" spacing={1}>
                <Chip label={`Total ${formatCurrency(group.totalAmount)}`} />
                <Chip color={group.unpaidAmount > 0 ? 'warning' : 'success'} label={`Unpaid ${formatCurrency(group.unpaidAmount)}`} />
              </Stack>
            </Stack>
          </AccordionSummary>
          <AccordionDetails>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Billing Period</TableCell>
                  <TableCell>File</TableCell>
                  <TableCell align="right">Bill Total</TableCell>
                  <TableCell align="right">Unpaid</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {group.bills.map((bill) => (
                  <BillRow
                    key={bill.id}
                    bill={bill}
                    onOpenBill={onOpenBill}
                    onDeleteBill={onDeleteBill}
                    onMarkMonthPaid={onMarkMonthPaid}
                  />
                ))}
              </TableBody>
            </Table>
          </AccordionDetails>
        </Accordion>
      ))}
    </Stack>
  );
}

function BillRow({
  bill,
  onOpenBill,
  onDeleteBill,
  onMarkMonthPaid,
}: {
  bill: BillRecord;
  onOpenBill: (billId: string) => void;
  onDeleteBill: (billId: string) => void;
  onMarkMonthPaid: (billId: string) => void;
}) {
  const unpaidAmount = bill.splits
    .filter((split) => !split.paid)
    .reduce((sum, split) => sum + split.totalAmount, 0);
  const allPaid = bill.splits.every((split) => split.paid);

  return (
    <TableRow hover>
      <TableCell>{bill.billingPeriod}</TableCell>
      <TableCell>{bill.fileName}</TableCell>
      <TableCell align="right">{formatCurrency(bill.billTotal)}</TableCell>
      <TableCell align="right">{formatCurrency(unpaidAmount)}</TableCell>
      <TableCell>
        <Stack direction="row" spacing={1}>
          <Button
            size="small"
            variant="outlined"
            startIcon={<LaunchRoundedIcon />}
            onClick={() => onOpenBill(bill.id)}
          >
            Details
          </Button>
          {!allPaid && (
            <Button
              size="small"
              variant="outlined"
              color="success"
              startIcon={<DoneAllRoundedIcon />}
              onClick={() => onMarkMonthPaid(bill.id)}
            >
              Mark Month Paid
            </Button>
          )}
          <Button
            size="small"
            variant="outlined"
            color="error"
            startIcon={<DeleteOutlineRoundedIcon />}
            onClick={() => onDeleteBill(bill.id)}
          >
            Delete
          </Button>
        </Stack>
      </TableCell>
    </TableRow>
  );
}
