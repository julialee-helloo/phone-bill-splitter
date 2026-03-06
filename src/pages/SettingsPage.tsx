import { useEffect, useState } from 'react';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import SaveRoundedIcon from '@mui/icons-material/SaveRounded';
import {
  Button,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { DEFAULT_MEMBERS } from '../data/defaultMembers';
import { normalizePhoneDigits } from '../services/formatters';
import { useAppState } from '../context/AppState';
import { DataCard, PageHeader } from '../ui';
import type { Member } from '../types/billing';

export function SettingsPage() {
  const { members, onSaveMembers } = useAppState();
  const [editing, setEditing] = useState(false);
  const [draftMembers, setDraftMembers] = useState<Member[]>(members);

  useEffect(() => {
    setDraftMembers(members);
  }, [members]);

  const onFieldChange = (
    memberId: string,
    field: keyof Pick<Member, 'name' | 'phoneNumber' | 'venmoHandle' | 'zelleHandle'>,
    value: string
  ) => {
    setDraftMembers((prev) =>
      prev.map((m) => (m.id === memberId ? { ...m, [field]: value } : m))
    );
  };

  const onSave = () => {
    const normalized = draftMembers.map((m) => ({
      ...m,
      name: m.name.trim(),
      phoneNumber: normalizePhoneDigits(m.phoneNumber),
      venmoHandle: m.venmoHandle?.trim() || undefined,
      zelleHandle: m.zelleHandle?.trim() || undefined,
    }));
    onSaveMembers(normalized);
    setEditing(false);
  };

  const onCancel = () => {
    setDraftMembers(members);
    setEditing(false);
  };

  const onReset = () => {
    setDraftMembers(DEFAULT_MEMBERS);
  };

  return (
    <Stack spacing={4}>
      <PageHeader
        title="Settings"
        subtitle="Plan members — names and phones match bill lines. Add Venmo or Zelle handles for payment links."
        action={
          !editing ? (
            <Button
              variant="outlined"
              startIcon={<EditOutlinedIcon />}
              onClick={() => setEditing(true)}
            >
              Edit
            </Button>
          ) : (
            <Stack direction="row" spacing={1}>
              <Button variant="outlined" onClick={onCancel}>
                Cancel
              </Button>
              <Button variant="contained" startIcon={<SaveRoundedIcon />} onClick={onSave}>
                Save
              </Button>
            </Stack>
          )
        }
      />

      <DataCard title="Members">
        {editing ? (
          <Stack spacing={3}>
            {draftMembers.map((member) => (
              <Stack
                key={member.id}
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                alignItems={{ xs: 'stretch', sm: 'center' }}
                flexWrap={{ sm: 'nowrap' }}
                sx={{ width: '100%', minWidth: 0 }}
              >
                <Typography sx={{ width: { sm: 36 }, flexShrink: 0 }} variant="body2" color="text.secondary">
                  #{member.id}
                </Typography>
                <TextField
                  label="Name"
                  value={member.name}
                  onChange={(e) => onFieldChange(member.id, 'name', e.target.value)}
                  size="small"
                  sx={{ flex: { xs: 'none', sm: 1 }, minWidth: { xs: 'auto', sm: 0 } }}
                />
                <TextField
                  label="Phone"
                  value={member.phoneNumber}
                  onChange={(e) => onFieldChange(member.id, 'phoneNumber', e.target.value)}
                  size="small"
                  sx={{ flex: { xs: 'none', sm: 1 }, minWidth: { xs: 'auto', sm: 0 } }}
                />
                <TextField
                  label="Venmo (optional)"
                  placeholder="@username"
                  value={member.venmoHandle ?? ''}
                  onChange={(e) => onFieldChange(member.id, 'venmoHandle', e.target.value)}
                  size="small"
                  InputLabelProps={{ sx: { color: 'text.disabled' } }}
                  sx={{
                    flex: { xs: 'none', sm: 1 },
                    minWidth: { xs: 'auto', sm: 0 },
                    '& .MuiInputBase-input::placeholder': { opacity: 0.4 },
                  }}
                />
                <TextField
                  label="Zelle (optional)"
                  placeholder="email or phone"
                  value={member.zelleHandle ?? ''}
                  onChange={(e) => onFieldChange(member.id, 'zelleHandle', e.target.value)}
                  size="small"
                  InputLabelProps={{ sx: { color: 'text.disabled' } }}
                  sx={{
                    flex: { xs: 'none', sm: 1 },
                    minWidth: { xs: 'auto', sm: 0 },
                    '& .MuiInputBase-input::placeholder': { opacity: 0.4 },
                  }}
                />
              </Stack>
            ))}
            <Button
              variant="text"
              size="small"
              startIcon={<RestartAltRoundedIcon />}
              onClick={onReset}
              sx={{ alignSelf: 'flex-start' }}
            >
              Reset to defaults
            </Button>
          </Stack>
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell align="left">#</TableCell>
                <TableCell align="left">Name</TableCell>
                <TableCell align="left">Phone</TableCell>
                <TableCell align="left">Venmo</TableCell>
                <TableCell align="left">Zelle</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {members.map((member) => (
                <TableRow key={member.id}>
                  <TableCell align="left">
                    <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 15, color: 'text.secondary' }}>
                      {member.id}
                    </Typography>
                  </TableCell>
                  <TableCell align="left">
                    <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 15, fontWeight: 500 }}>
                      {member.name}
                    </Typography>
                  </TableCell>
                  <TableCell align="left">
                    <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 15 }}>
                      {member.phoneNumber}
                    </Typography>
                  </TableCell>
                  <TableCell align="left">
                    <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 15, color: member.venmoHandle ? 'text.primary' : 'text.secondary' }}>
                      {member.venmoHandle ?? '—'}
                    </Typography>
                  </TableCell>
                  <TableCell align="left">
                    <Typography sx={{ fontFamily: "'DM Sans', sans-serif", fontSize: 15, color: member.zelleHandle ? 'text.primary' : 'text.secondary' }}>
                      {member.zelleHandle ?? '—'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </DataCard>
    </Stack>
  );
}
