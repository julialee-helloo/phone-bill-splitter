import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Stack, Typography } from '@mui/material';
import { useAppState } from '../context/AppState';
import { getPaidBills } from '../services/analytics';
import { BillRow, DataCard, PageHeader } from '../ui';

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

      <DataCard title="Bills">
        {paidBills.length > 0 ? (
          <Stack spacing={1}>
            {paidBills.map((bill) => (
              <BillRow key={bill.id} bill={bill} onOpen={(id) => navigate(`/bills/${id}`)} />
            ))}
          </Stack>
        ) : (
          <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 15, color: 'text.secondary', textAlign: 'center', py: 4 }}>
            No paid bills yet — upload from Home and mark them paid as you collect.
          </Typography>
        )}
      </DataCard>
    </Stack>
  );
}
