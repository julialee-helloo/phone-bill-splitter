import { useEffect, useState } from 'react';
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded';
import SaveRoundedIcon from '@mui/icons-material/SaveRounded';
import {
  Button,
  Card,
  CardContent,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { DEFAULT_MEMBERS } from '../data/defaultMembers';
import { normalizePhoneDigits } from '../services/formatters';
import type { Member } from '../types/billing';

interface MembersPageProps {
  members: Member[];
  onSaveMembers: (members: Member[]) => void;
}

export function MembersPage({ members, onSaveMembers }: MembersPageProps) {
  const [draftMembers, setDraftMembers] = useState<Member[]>(members);

  useEffect(() => {
    setDraftMembers(members);
  }, [members]);

  const onFieldChange = (memberId: string, field: 'name' | 'phoneNumber', value: string) => {
    setDraftMembers((previous) =>
      previous.map((member) =>
        member.id === memberId ? { ...member, [field]: value } : member
      )
    );
  };

  const onSave = () => {
    const normalized = draftMembers.map((member) => ({
      ...member,
      name: member.name.trim(),
      phoneNumber: normalizePhoneDigits(member.phoneNumber),
    }));
    onSaveMembers(normalized);
  };

  const onReset = () => {
    setDraftMembers(DEFAULT_MEMBERS);
  };

  return (
    <Stack spacing={3}>
      <Card>
        <CardContent>
          <Stack spacing={1.2}>
            <Typography variant="h5" fontWeight={700}>
              Plan Members (Fixed Roster)
            </Typography>
            <Typography color="text.secondary">
              Keep the same 7 people across months. You can edit names and phone numbers for better auto-matching.
            </Typography>
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Stack spacing={2}>
            {draftMembers.map((member) => (
              <Stack
                key={member.id}
                direction={{ xs: 'column', md: 'row' }}
                spacing={1.5}
                alignItems={{ md: 'center' }}
              >
                <Typography sx={{ width: { md: 96 } }} fontWeight={600}>
                  #{member.id}
                </Typography>
                <TextField
                  fullWidth
                  label="Name"
                  value={member.name}
                  onChange={(event) => onFieldChange(member.id, 'name', event.target.value)}
                />
                <TextField
                  fullWidth
                  label="Phone Number"
                  value={member.phoneNumber}
                  onChange={(event) => onFieldChange(member.id, 'phoneNumber', event.target.value)}
                />
              </Stack>
            ))}
            <Stack direction="row" spacing={1.5}>
              <Button variant="outlined" startIcon={<RestartAltRoundedIcon />} onClick={onReset}>
                Reset Defaults
              </Button>
              <Button variant="contained" startIcon={<SaveRoundedIcon />} onClick={onSave}>
                Save Roster
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}
