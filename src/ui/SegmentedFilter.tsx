import { Box, ToggleButton, ToggleButtonGroup } from '@mui/material';

export interface FilterOption<T extends string> {
  value: T;
  label: string;
  badge?: number;
}

interface SegmentedFilterProps<T extends string> {
  value: T;
  options: FilterOption<T>[];
  onChange: (value: T) => void;
}

export function SegmentedFilter<T extends string>({
  value,
  options,
  onChange,
}: SegmentedFilterProps<T>) {
  return (
    <ToggleButtonGroup
      value={value}
      exclusive
      onChange={(_, v) => v != null && onChange(v)}
      size="small"
      sx={{
        bgcolor: '#f1f5f9',
        p: 0.5,
        borderRadius: 1.5,
        '& .MuiToggleButtonGroup-grouped': { border: 0 },
      }}
    >
      {options.map((opt) => (
        <ToggleButton
          key={opt.value}
          value={opt.value}
          sx={{
            textTransform: 'none',
            fontWeight: 500,
            fontSize: 14,
            borderRadius: 1,
            border: 'none',
            px: 2,
            py: 1,
            '&.Mui-selected': {
              bgcolor: 'background.paper',
              color: 'primary.main',
              boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
              '&:hover': { bgcolor: 'background.paper' },
            },
          }}
        >
          {opt.label}
          {opt.badge != null && opt.badge > 0 && (
            <Box
              component="span"
              sx={{
                ml: 1,
                px: 0.75,
                py: 0.25,
                borderRadius: 1,
                bgcolor: 'warning.light',
                color: 'warning.main',
                fontSize: 12,
                fontWeight: 500,
              }}
            >
              {opt.badge}
            </Box>
          )}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
