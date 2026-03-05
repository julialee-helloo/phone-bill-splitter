import { useMemo, useState } from 'react';
import type { ChangeEvent } from 'react';
import UploadFileRoundedIcon from '@mui/icons-material/UploadFileRounded';
import SaveRoundedIcon from '@mui/icons-material/SaveRounded';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { buildBillRecordFromParsed, buildDefaultLineMapping } from '../services/billBuilder';
import { parseAttBillFromFile } from '../services/attParser';
import { formatCurrency, formatGb, prettyPhone } from '../services/formatters';
import type { BillRecord, Member, ParsedBill } from '../types/billing';

interface UploadPageProps {
  members: Member[];
  onSaveBill: (bill: BillRecord) => void;
}

const mappingIssues = (
  lineCount: number,
  mapping: Record<number, string>
): { hasUnassigned: boolean; hasDuplicates: boolean } => {
  let hasUnassigned = false;
  const used = new Set<string>();
  let hasDuplicates = false;

  for (let i = 0; i < lineCount; i += 1) {
    const memberId = mapping[i];
    if (!memberId) {
      hasUnassigned = true;
      continue;
    }
    if (used.has(memberId)) {
      hasDuplicates = true;
    }
    used.add(memberId);
  }

  return { hasUnassigned, hasDuplicates };
};

export function UploadPage({ members, onSaveBill }: UploadPageProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [parsedBill, setParsedBill] = useState<ParsedBill | null>(null);
  const [lineMapping, setLineMapping] = useState<Record<number, string>>({});
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onPickFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setSelectedFile(file);
    setParsedBill(null);
    setLineMapping({});
    setError(null);

    if (!file) return;

    setIsParsing(true);
    try {
      const parsed = await parseAttBillFromFile(file);
      setParsedBill(parsed);
      setLineMapping(buildDefaultLineMapping(parsed, members));
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : 'Failed to parse this PDF.';
      setError(message);
    } finally {
      setIsParsing(false);
    }
  };

  const issues = useMemo(() => {
    if (!parsedBill) return { hasUnassigned: true, hasDuplicates: false };
    return mappingIssues(parsedBill.lineItems.length, lineMapping);
  }, [parsedBill, lineMapping]);

  const saveDisabled =
    !parsedBill ||
    !selectedFile ||
    issues.hasUnassigned ||
    issues.hasDuplicates ||
    parsedBill.billTotal === null;

  const onSave = () => {
    if (!parsedBill || !selectedFile) return;
    const built = buildBillRecordFromParsed({
      parsedBill,
      fileName: selectedFile.name,
      members,
      mapping: lineMapping,
    });
    onSaveBill(built);
    setParsedBill(null);
    setSelectedFile(null);
    setLineMapping({});
  };

  return (
    <Stack spacing={3}>
      <Card>
        <CardContent>
          <Stack spacing={2}>
            <Typography variant="h5" fontWeight={700}>
              Upload AT&amp;T Bill PDF
            </Typography>
            <Typography color="text.secondary">
              Upload a monthly bill to calculate each person&apos;s amount due and save the month for tracking.
            </Typography>
            <Button
              component="label"
              variant="contained"
              startIcon={<UploadFileRoundedIcon />}
              sx={{ width: 'fit-content' }}
              disabled={isParsing}
            >
              {isParsing ? 'Parsing...' : 'Choose PDF'}
              <input hidden type="file" accept="application/pdf,.pdf" onChange={onPickFile} />
            </Button>
            {selectedFile && (
              <Typography variant="body2" color="text.secondary">
                Selected: {selectedFile.name}
              </Typography>
            )}
            {error && <Alert severity="error">{error}</Alert>}
          </Stack>
        </CardContent>
      </Card>

      {parsedBill && (
        <Card>
          <CardContent>
            <Stack spacing={2}>
              <Typography variant="h6" fontWeight={700}>
                Parsed Bill Summary
              </Typography>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', md: 'repeat(4, minmax(0, 1fr))' },
                  gap: 1.5,
                }}
              >
                <SummaryItem label="Bill Total" value={parsedBill.billTotal !== null ? formatCurrency(parsedBill.billTotal) : 'Missing'} />
                <SummaryItem label="Shared Group Total" value={parsedBill.sharedGroupTotal !== null ? formatCurrency(parsedBill.sharedGroupTotal) : 'Missing'} />
                <SummaryItem label="Included Data" value={parsedBill.effectiveIncludedDataGb !== null ? formatGb(parsedBill.effectiveIncludedDataGb) : 'Missing'} />
                <SummaryItem label="Overage" value={`${formatGb(parsedBill.overageGb)} @ ${formatCurrency(parsedBill.overageRate)}/GB`} />
              </Box>

              {parsedBill.warnings.length > 0 && (
                <Alert severity="warning">
                  <Stack spacing={0.5}>
                    {parsedBill.warnings.map((warning) => (
                      <Typography variant="body2" key={warning}>
                        {warning}
                      </Typography>
                    ))}
                  </Stack>
                </Alert>
              )}

              <Typography variant="subtitle1" fontWeight={600}>
                Map parsed lines to roster members
              </Typography>
              {issues.hasDuplicates && (
                <Alert severity="warning">
                  One member is assigned to multiple lines. Please make each line map to a unique member.
                </Alert>
              )}

              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Parsed Name</TableCell>
                    <TableCell>Phone</TableCell>
                    <TableCell align="right">Data (GB)</TableCell>
                    <TableCell align="right">Line Total</TableCell>
                    <TableCell align="right">Special Charges</TableCell>
                    <TableCell>Mapped Member</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {parsedBill.lineItems.map((line, index) => (
                    <TableRow key={`${line.phoneNumber}-${index}`}>
                      <TableCell>{line.parsedName}</TableCell>
                      <TableCell>{prettyPhone(line.phoneNumber)}</TableCell>
                      <TableCell align="right">{line.dataUsedGb.toFixed(2)}</TableCell>
                      <TableCell align="right">{formatCurrency(line.lineTotal)}</TableCell>
                      <TableCell align="right">{formatCurrency(line.specialCharges)}</TableCell>
                      <TableCell sx={{ minWidth: 180 }}>
                        <FormControl fullWidth size="small">
                          <InputLabel id={`map-${index}`}>Member</InputLabel>
                          <Select
                            labelId={`map-${index}`}
                            label="Member"
                            value={lineMapping[index] ?? ''}
                            onChange={(event) => {
                              setLineMapping((previous) => ({
                                ...previous,
                                [index]: event.target.value,
                              }));
                            }}
                          >
                            <MenuItem value="">
                              <em>Unassigned</em>
                            </MenuItem>
                            {members.map((member) => (
                              <MenuItem value={member.id} key={member.id}>
                                {member.name}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <Button
                variant="contained"
                startIcon={<SaveRoundedIcon />}
                onClick={onSave}
                disabled={saveDisabled}
                sx={{ width: 'fit-content' }}
              >
                Save Monthly Bill
              </Button>
            </Stack>
          </CardContent>
        </Card>
      )}
    </Stack>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, p: 1.5 }}>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body1" fontWeight={700}>
        {value}
      </Typography>
    </Box>
  );
}
