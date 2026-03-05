import { Box, Card, CardContent, Stack, Typography } from '@mui/material';
import type { BillRecord, Member, MemberDebtSummary } from '../types/billing';
import { formatCurrency, formatGb } from '../services/formatters';

interface MetricsPageProps {
  members: Member[];
  bills: BillRecord[];
  debtSummaries: MemberDebtSummary[];
}

export function MetricsPage({ members, bills, debtSummaries }: MetricsPageProps) {
  const memberStats = members.map((member) => {
    const usageValues = bills
      .map((bill) => bill.memberUsages.find((usage) => usage.memberId === member.id)?.dataUsedGb || 0);
    const totalData = usageValues.reduce((sum, value) => sum + value, 0);
    const avgData = usageValues.length > 0 ? totalData / usageValues.length : 0;

    const specialMonths = bills.reduce((count, bill) => {
      const split = bill.splits.find((candidate) => candidate.memberId === member.id);
      return split && split.lineSpecialCharges > 0 ? count + 1 : count;
    }, 0);

    const internationalMonths = bills.reduce((count, bill) => {
      const line = bill.memberUsages.find((usage) => usage.memberId === member.id);
      if (!line) return count;
      const hasIntlHint = bill.parserWarnings.some((warning) =>
        warning.toLowerCase().includes('international')
      );
      return hasIntlHint ? count + 1 : count;
    }, 0);

    return {
      member,
      totalData,
      avgData,
      specialMonths,
      internationalMonths,
    };
  });

  const topDataUser = [...memberStats].sort((a, b) => b.avgData - a.avgData)[0];
  const topDebtor = debtSummaries[0];
  const topSpecialCharges = [...memberStats].sort((a, b) => b.specialMonths - a.specialMonths)[0];
  const topIntl = [...memberStats].sort((a, b) => b.internationalMonths - a.internationalMonths)[0];

  return (
    <Stack spacing={3}>
      <Typography variant="h5" fontWeight={700}>
        Metrics
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gap: 2,
          gridTemplateColumns: {
            xs: '1fr',
            md: 'repeat(2, minmax(0, 1fr))',
            lg: 'repeat(4, minmax(0, 1fr))',
          },
        }}
      >
        <Box>
          <MetricCard
            label="Highest Average Data User"
            value={
              topDataUser
                ? `${topDataUser.member.name} · ${formatGb(topDataUser.avgData)}`
                : 'No data'
            }
          />
        </Box>
        <Box>
          <MetricCard
            label="Highest Outstanding Debt"
            value={topDebtor ? `${topDebtor.memberName} · ${formatCurrency(topDebtor.balance)}` : 'No debt'}
          />
        </Box>
        <Box>
          <MetricCard
            label="Most Special-Charge Months"
            value={
              topSpecialCharges
                ? `${topSpecialCharges.member.name} · ${topSpecialCharges.specialMonths} month(s)`
                : 'No specials'
            }
          />
        </Box>
        <Box>
          <MetricCard
            label="International Traveler"
            value={
              topIntl && topIntl.internationalMonths > 0
                ? `${topIntl.member.name} · ${topIntl.internationalMonths} month(s)`
                : 'No international flags'
            }
          />
        </Box>
      </Box>

      <Card>
        <CardContent>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Member Data Totals
          </Typography>
          <Stack spacing={1.2}>
            {memberStats.map((stat) => (
              <Stack
                key={stat.member.id}
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1}
                justifyContent="space-between"
                sx={{ borderBottom: '1px solid', borderColor: 'divider', pb: 1 }}
              >
                <Typography fontWeight={600}>{stat.member.name}</Typography>
                <Typography color="text.secondary">
                  Total {formatGb(stat.totalData)} · Avg {formatGb(stat.avgData)} · Specials {stat.specialMonths}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardContent>
        <Typography variant="caption" color="text.secondary">
          {label}
        </Typography>
        <Typography variant="body1" fontWeight={700} sx={{ mt: 0.5 }}>
          {value}
        </Typography>
      </CardContent>
    </Card>
  );
}
