import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import UploadFileRoundedIcon from '@mui/icons-material/UploadFileRounded';
import {
  Alert,
  Box,
  Button,
  Stack,
  Typography,
} from '@mui/material';
import { useAppState } from '../context/AppState';
import { getAllBillsSorted, getBillStatus } from '../services/analytics';
import { getMemberDebtSummaries } from '../services/analytics';
import { formatCurrency, monthLabelFromKey } from '../services/formatters';
import { buildBillRecordFromParsed, buildDefaultLineMapping } from '../services/billBuilder';
import { parseAttBillFromFile } from '../services/attParser';
import { DataCard, PageHeader, StatusBadge, SummaryCard } from '../ui';
import { LineMappingDialog } from '../components/LineMappingDialog';
import type { BillRecord, ParsedBill } from '../types/billing';

const PARSING_MESSAGES = [
  'Parsing bill…',
  'Crunching numbers…',
  'Splitting it up…',
  'Reading the fine print…',
  'Finding who owes what…',
  'Almost there…',
];

function BillRow({ bill, onOpen }: { bill: BillRecord; onOpen: (id: string) => void }) {
  const status = getBillStatus(bill);
  const outstanding = bill.splits.filter((s) => !s.paid).reduce((sum, s) => sum + s.totalAmount, 0);

  return (
    <Box
      component="button"
      onClick={() => onOpen(bill.id)}
      sx={{
        display: 'flex',
        width: '100%',
        alignItems: 'center',
        gap: 3,
        p: 2,
        border: 'none',
        borderRadius: 2,
        bgcolor: 'background.paper',
        cursor: 'pointer',
        textAlign: 'left',
        borderBottom: 'none',
        '&:hover': { bgcolor: 'primary.light' },
        transition: 'background-color 0.2s',
      }}
    >
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          sx={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 15,
            fontWeight: 600,
            color: 'text.primary',
          }}
        >
          {monthLabelFromKey(bill.billingMonth)}
        </Typography>
        <Typography
          sx={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 13,
            fontWeight: 500,
            letterSpacing: 0,
            color: 'text.secondary',
            mt: 0.25,
          }}
        >
          {bill.billingPeriod}
        </Typography>
      </Box>
      <StatusBadge status={status} />
      {outstanding > 0 && (
        <Typography
          sx={{
            fontFamily: "'DM Sans', sans-serif",
            fontSize: 15,
            fontWeight: 600,
            color: 'primary.main',
            flexShrink: 0,
          }}
        >
          {formatCurrency(outstanding)}
        </Typography>
      )}
    </Box>
  );
}

function mappingNeedsFix(parsedBill: ParsedBill, mapping: Record<number, string>): boolean {
  const lineCount = parsedBill.lineItems.length;
  const used = new Set<string>();
  for (let i = 0; i < lineCount; i += 1) {
    const memberId = mapping[i];
    if (!memberId) return true;
    if (used.has(memberId)) return true;
    used.add(memberId);
  }
  return false;
}

export function HomePage() {
  const { bills, members, onSaveBill } = useAppState();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [parsingMessageIndex, setParsingMessageIndex] = useState(0);
  const [parseError, setParseError] = useState<string | null>(null);
  const [parsedBill, setParsedBill] = useState<ParsedBill | null>(null);
  const [lineMapping, setLineMapping] = useState<Record<number, string>>({});
  const [showMappingDialog, setShowMappingDialog] = useState(false);

  const sortedBills = useMemo(() => getAllBillsSorted(bills), [bills]);
  const recentBills = useMemo(() => sortedBills.slice(0, 4), [sortedBills]);
  const debtSummaries = useMemo(() => getMemberDebtSummaries(members, bills), [members, bills]);
  const totalOutstanding = debtSummaries.reduce((sum, row) => sum + row.balance, 0);

  const parseFile = useCallback(
    async (file: File) => {
      setSelectedFile(file);
      setParsedBill(null);
      setLineMapping({});
      setParseError(null);
      setIsParsing(true);
      setParsingMessageIndex(0);
      try {
        const parsed = await parseAttBillFromFile(file);
        setParsedBill(parsed);
        setLineMapping(buildDefaultLineMapping(parsed, members));
      } catch (caught) {
        setParseError(caught instanceof Error ? caught.message : 'Failed to parse this PDF.');
      } finally {
        setIsParsing(false);
      }
    },
    [members]
  );

  const handleFilePicked = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0] ?? null;
      if (file?.type === 'application/pdf') {
        void parseFile(file);
      }
      e.target.value = '';
    },
    [parseFile]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files?.[0];
      if (file?.type === 'application/pdf') {
        void parseFile(file);
      }
    },
    [parseFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.types.includes('Files')) setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  }, []);

  const handleUploadClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  useEffect(() => {
    if (!isParsing) return;
    const id = setInterval(() => {
      setParsingMessageIndex((i) => (i + 1) % PARSING_MESSAGES.length);
    }, 2000);
    return () => clearInterval(id);
  }, [isParsing]);

  const needsMapping = useMemo(() => {
    if (!parsedBill || !lineMapping) return false;
    return mappingNeedsFix(parsedBill, lineMapping);
  }, [parsedBill, lineMapping, members]);

  useEffect(() => {
    if (!parsedBill || !selectedFile || isParsing) return;
    if (needsMapping) {
      setShowMappingDialog(true);
      return;
    }
    const built = buildBillRecordFromParsed({
      parsedBill,
      fileName: selectedFile.name,
      members,
      mapping: lineMapping,
    });
    onSaveBill(built);
    setSelectedFile(null);
    setParsedBill(null);
    setLineMapping({});
    navigate(`/bills/${built.id}`);
  }, [parsedBill, selectedFile, isParsing, needsMapping, lineMapping, members, onSaveBill, navigate]);

  const handleMappingComplete = useCallback(
    (mapping: Record<number, string>) => {
      if (!parsedBill || !selectedFile) return;
      const built = buildBillRecordFromParsed({
        parsedBill,
        fileName: selectedFile.name,
        members,
        mapping,
      });
      onSaveBill(built);
      setSelectedFile(null);
      setParsedBill(null);
      setLineMapping({});
      setShowMappingDialog(false);
      navigate(`/bills/${built.id}`);
    },
    [parsedBill, selectedFile, members, onSaveBill, navigate]
  );

  const handleMappingClose = useCallback(() => {
    setShowMappingDialog(false);
    setSelectedFile(null);
    setParsedBill(null);
    setLineMapping({});
    setParseError(null);
  }, []);

  const hasBills = sortedBills.length > 0;
  const allCaughtUp = hasBills && totalOutstanding === 0;

  const showParsingState = isParsing;
  const parsingMessage = PARSING_MESSAGES[parsingMessageIndex % PARSING_MESSAGES.length];

  return (
    <Stack spacing={5}>
      <PageHeader
        title="Home"
        subtitle="Upload a bill, view splits, send Venmo requests, and track who's paid."
      />

      {/* Upload hero — drop zone + parsing state */}
      <Box
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        sx={{
          minHeight: '40vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          py: 8,
          borderRadius: 2,
          border: '1px dashed',
          borderColor: dragOver ? 'primary.main' : 'divider',
          bgcolor: dragOver ? 'primary.light' : showParsingState ? 'primary.light' : 'background.paper',
          transition: 'border-color 0.2s, background-color 0.2s',
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,.pdf"
          onChange={handleFilePicked}
          hidden
        />

        {showParsingState ? (
          <>
            <Box
              sx={{
                width: 80,
                height: 80,
                borderRadius: 2,
                bgcolor: 'primary.light',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 3,
                animation: 'pulse 1.5s ease-in-out infinite',
                '@keyframes pulse': {
                  '0%, 100%': { opacity: 1, transform: 'scale(1)' },
                  '50%': { opacity: 0.85, transform: 'scale(1.02)' },
                },
              }}
            >
              <UploadFileRoundedIcon sx={{ fontSize: 40, color: 'primary.main' }} />
            </Box>
            <Typography
              sx={{
                fontFamily: "'Bricolage Grotesque', sans-serif",
                fontSize: 28,
                fontWeight: 700,
                letterSpacing: 0,
                mb: 1,
                color: 'text.primary',
              }}
            >
              {parsingMessage}
            </Typography>
            <Typography
              sx={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 15,
                fontWeight: 400,
                color: 'text.secondary',
              }}
            >
              Hang tight — we&apos;re almost done
            </Typography>
          </>
        ) : parseError ? (
          <>
            <Typography
              sx={{
                fontFamily: "'Bricolage Grotesque', sans-serif",
                fontSize: 28,
                fontWeight: 700,
                mb: 2,
                color: 'text.primary',
              }}
            >
              Something went wrong
            </Typography>
            <Alert severity="error" sx={{ mb: 2, maxWidth: 360 }}>
              {parseError}
            </Alert>
            <Stack direction="row" spacing={2} flexWrap="wrap" justifyContent="center">
              <Button variant="contained" size="large" startIcon={<UploadFileRoundedIcon sx={{ fontSize: 18 }} />} onClick={handleUploadClick}>
                Try again
              </Button>
              <Button variant="outlined" size="large" component={Link} to="/upload">
                Try alternate upload
              </Button>
            </Stack>
          </>
        ) : (
          <>
            <Box
              sx={{
                width: 80,
                height: 80,
                borderRadius: 2,
                bgcolor: 'primary.light',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 3,
              }}
            >
              <UploadFileRoundedIcon sx={{ fontSize: 40, color: 'primary.main' }} />
            </Box>
            <Typography
              sx={{
                fontFamily: "'Bricolage Grotesque', sans-serif",
                fontSize: 28,
                fontWeight: 700,
                letterSpacing: 0,
                mb: 1,
                color: 'text.primary',
              }}
            >
              Drop your bill here
            </Typography>
            <Typography
              sx={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 15,
                fontWeight: 400,
                color: 'text.secondary',
                mb: 3,
                maxWidth: 300,
                textAlign: 'center',
                lineHeight: 1.5,
              }}
            >
              We&apos;ll do the math — drop a PDF or click to choose.
            </Typography>
            <Button
              variant="contained"
              size="large"
              startIcon={<UploadFileRoundedIcon sx={{ fontSize: 18 }} />}
              onClick={handleUploadClick}
            >
              Upload bill
            </Button>
          </>
        )}
      </Box>

      {/* Recent bills */}
      <Stack spacing={4}>
        {allCaughtUp && (
          <SummaryCard
            primary="All caught up"
            primaryLabel="No outstanding balances — nothing due right now."
            variant="success"
          />
        )}

        {recentBills.length > 0 && (
          <DataCard title="Recent bills">
            <Stack spacing={1}>
              {recentBills.map((bill) => (
                <BillRow key={bill.id} bill={bill} onOpen={(id) => navigate(`/bills/${id}`)} />
              ))}
            </Stack>
          </DataCard>
        )}

        {!hasBills && (
          <DataCard title="No bills yet">
            <Typography
              sx={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: 15,
                fontWeight: 400,
                color: 'text.secondary',
                textAlign: 'center',
                py: 5,
                lineHeight: 1.5,
              }}
            >
              Upload a bill above to get started. We&apos;ll parse it and show who owes what.
            </Typography>
          </DataCard>
        )}
      </Stack>

      <LineMappingDialog
        open={showMappingDialog}
        onClose={handleMappingClose}
        parsedBill={parsedBill}
        lineMapping={lineMapping}
        members={members}
        onComplete={handleMappingComplete}
      />
    </Stack>
  );
}
