import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Stack,
  Typography,
} from '@mui/material';
import { formatCurrency, prettyPhone } from '../services/formatters';
import type { Member, ParsedBill } from '../types/billing';

type MappingIssues = { hasUnassigned: boolean; hasDuplicates: boolean };

function mappingIssues(lineCount: number, mapping: { [key: number]: string }): MappingIssues {
  let hasUnassigned = false;
  const used = new Set<string>();
  let hasDuplicates = false;
  for (let i = 0; i < lineCount; i += 1) {
    const memberId = mapping[i];
    if (!memberId) {
      hasUnassigned = true;
      continue;
    }
    if (used.has(memberId)) hasDuplicates = true;
    used.add(memberId);
  }
  return { hasUnassigned, hasDuplicates };
}

interface LineMappingDialogProps {
  open: boolean;
  onClose: () => void;
  parsedBill: ParsedBill | null;
  lineMapping: Record<number, string>;
  members: Member[];
  onComplete: (mapping: Record<number, string>) => void;
}

export function LineMappingDialog({
  open,
  onClose,
  parsedBill,
  lineMapping,
  members,
  onComplete,
}: LineMappingDialogProps) {
  const [localMapping, setLocalMapping] = useState<Record<number, string>>(lineMapping);

  useEffect(() => {
    if (open) setLocalMapping(lineMapping);
  }, [open, lineMapping]);

  const issues = useMemo(() => {
    if (!parsedBill) return { hasUnassigned: true, hasDuplicates: false };
    return mappingIssues(parsedBill.lineItems.length, localMapping);
  }, [parsedBill, localMapping]);

  const canComplete =
    parsedBill &&
    !issues.hasUnassigned &&
    !issues.hasDuplicates &&
    parsedBill.billTotal !== null;

  const handleMappingChange = (index: number, memberId: string) => {
    setLocalMapping((prev) => ({ ...prev, [index]: memberId }));
  };

  const handleComplete = () => {
    if (canComplete) onComplete(localMapping);
  };

  if (!parsedBill) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Match lines to members</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Typography color="text.secondary">
            Some lines couldn&apos;t be matched automatically. Assign each line to a member, then continue.
          </Typography>
          {issues.hasDuplicates && (
            <Alert severity="warning">Assign each line to a unique member.</Alert>
          )}
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell align="left">Parsed name</TableCell>
                <TableCell align="left">Phone</TableCell>
                <TableCell align="right">Data (GB)</TableCell>
                <TableCell align="right">Line total</TableCell>
                <TableCell align="left">Member</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {parsedBill.lineItems.map((line, index) => (
                <TableRow key={`${line.phoneNumber}-${index}`}>
                  <TableCell align="left">{line.parsedName}</TableCell>
                  <TableCell align="left">{prettyPhone(line.phoneNumber)}</TableCell>
                  <TableCell align="right">{line.dataUsedGb.toFixed(2)}</TableCell>
                  <TableCell align="right">{formatCurrency(line.lineTotal)}</TableCell>
                  <TableCell align="left" sx={{ minWidth: 160 }}>
                    <FormControl fullWidth size="small">
                      <InputLabel>Member</InputLabel>
                      <Select
                        label="Member"
                        value={localMapping[index] ?? ''}
                        onChange={(e) => handleMappingChange(index, e.target.value)}
                      >
                        <MenuItem value=""><em>Unassigned</em></MenuItem>
                        {members.map((m) => (
                          <MenuItem key={m.id} value={m.id}>{m.name}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={handleComplete} disabled={!canComplete}>
          Continue
        </Button>
      </DialogActions>
    </Dialog>
  );
}
