import { createTheme } from '@mui/material';
import { colors, radius, spacing, typography as tokens } from './designTokens';

export const appTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: colors.accent,
      dark: colors.accentHover,
      light: colors.accentMuted,
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: colors.textSecondary,
    },
    success: {
      main: colors.success,
      light: colors.successMuted,
    },
    warning: {
      main: colors.warning,
      light: colors.warningMuted,
    },
    error: {
      main: colors.error,
      light: colors.errorMuted,
    },
    info: {
      main: colors.info,
      light: colors.infoMuted,
    },
    background: {
      default: colors.surfaceSubtle,
      paper: colors.surface,
    },
    text: {
      primary: colors.textPrimary,
      secondary: colors.textSecondary,
      disabled: colors.textMuted,
    },
    divider: colors.border,
  },
  shape: {
    borderRadius: radius.sm,
  },
  typography: {
    fontFamily: [
      "'DM Sans'",
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
    ].join(','),
    h4: {
      fontFamily: "'Bricolage Grotesque', sans-serif",
      fontSize: tokens.metricValue.fontSize,
      fontWeight: tokens.metricValue.fontWeight,
      letterSpacing: tokens.metricValue.letterSpacing,
      lineHeight: tokens.metricValue.lineHeight,
      color: colors.textPrimary,
    },
    h5: {
      fontFamily: "'Bricolage Grotesque', sans-serif",
      fontSize: tokens.sectionTitle.fontSize,
      fontWeight: tokens.sectionTitle.fontWeight,
      letterSpacing: tokens.sectionTitle.letterSpacing,
      lineHeight: tokens.sectionTitle.lineHeight,
      color: colors.textPrimary,
    },
    h6: {
      fontFamily: "'DM Sans', sans-serif",
      fontSize: 18,
      fontWeight: 600,
      lineHeight: 1.4,
      color: colors.textPrimary,
    },
    subtitle1: {
      fontFamily: "'DM Sans', sans-serif",
      fontSize: tokens.subtitle.fontSize,
      fontWeight: tokens.subtitle.fontWeight,
      lineHeight: tokens.subtitle.lineHeight,
      color: colors.textPrimary,
    },
    body1: {
      fontFamily: "'DM Sans', sans-serif",
      fontSize: tokens.body.fontSize,
      fontWeight: tokens.body.fontWeight,
      lineHeight: tokens.body.lineHeight,
      color: colors.textPrimary,
    },
    body2: {
      fontFamily: "'DM Sans', sans-serif",
      fontSize: tokens.body.fontSize,
      fontWeight: 400,
      lineHeight: 1.5,
      color: colors.textSecondary,
    },
    caption: {
      fontFamily: "'DM Sans', sans-serif",
      fontSize: tokens.label.fontSize,
      fontWeight: tokens.label.fontWeight,
      letterSpacing: tokens.label.letterSpacing,
      lineHeight: tokens.label.lineHeight,
      color: colors.textMuted,
    },
  },
  spacing: 8,
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: colors.surfaceSubtle,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: radius.lg,
          boxShadow: 'none',
          border: 'none',
          backgroundColor: colors.surfaceMuted,
        },
      },
    },
    MuiCardContent: {
      styleOverrides: {
        root: {
          padding: spacing[5],
          '&:last-child': { paddingBottom: spacing[5] },
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: radius.lg,
          fontWeight: 600,
        },
        contained: {
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none',
          },
        },
        outlined: {
          borderColor: colors.border,
          color: colors.textSecondary,
          '&:hover': {
            borderColor: colors.textMuted,
            backgroundColor: colors.surfaceMuted,
          },
        },
        text: {
          color: colors.textSecondary,
          '&:hover': {
            backgroundColor: colors.surfaceMuted,
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: radius.sm,
          fontWeight: 600,
          fontSize: 12,
          letterSpacing: 0,
        },
        sizeSmall: {
          height: 24,
          fontSize: 12,
        },
        colorDefault: {
          backgroundColor: colors.surfaceMuted,
          color: colors.textSecondary,
          border: 'none',
        },
        colorSuccess: {
          backgroundColor: colors.successMuted,
          color: colors.success,
          border: 'none',
        },
        colorWarning: {
          backgroundColor: colors.warningMuted,
          color: '#B45309',
          border: 'none',
        },
        colorPrimary: {
          backgroundColor: colors.accentMuted,
          color: colors.accent,
          border: 'none',
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
          fontSize: 14,
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: {
          height: 2,
          borderRadius: 1,
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontWeight: 700,
        },
      },
    },
    MuiTable: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-root': {
            borderBottomColor: colors.border,
            paddingTop: spacing[4],
            paddingBottom: spacing[4],
            paddingLeft: spacing[4],
            paddingRight: spacing[4],
          },
          '& .MuiTableHead .MuiTableCell-root': {
            fontFamily: "'DM Sans', sans-serif",
            fontSize: tokens.tableHeader.fontSize,
            fontWeight: 700,
            letterSpacing: tokens.tableHeader.letterSpacing,
            color: colors.textMuted,
            backgroundColor: colors.borderSubtle,
            borderBottomColor: colors.border,
            paddingBottom: spacing[3],
          },
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          '&:last-child .MuiTableCell-root': {
            borderBottom: 'none',
          },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: radius.lg,
          boxShadow: '0 24px 48px -12px rgba(0,0,0,0.12)',
        },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: {
          fontFamily: "'Bricolage Grotesque', sans-serif",
          fontSize: 18,
          fontWeight: 700,
          padding: spacing[6],
          paddingBottom: spacing[2],
        },
      },
    },
    MuiDialogContent: {
      styleOverrides: {
        root: {
          padding: spacing[6],
          paddingTop: 0,
        },
      },
    },
    MuiDialogActions: {
      styleOverrides: {
        root: {
          padding: spacing[6],
          paddingTop: spacing[4],
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: radius.md,
        },
        standardWarning: {
          backgroundColor: colors.warningMuted,
          color: '#B45309',
        },
        standardInfo: {
          backgroundColor: colors.infoMuted,
          color: colors.info,
        },
      },
    },
    MuiToggleButtonGroup: {
      styleOverrides: {
        root: {
          backgroundColor: colors.surfaceMuted,
          borderRadius: 22,
          padding: 4,
          gap: 2,
        },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
          fontSize: 14,
          border: 'none',
          borderRadius: radius.railActive,
          '&.Mui-selected': {
            backgroundColor: colors.surface,
            color: colors.accent,
            boxShadow: 'none',
            '&:hover': {
              backgroundColor: colors.surface,
            },
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          color: colors.textMuted,
          '&:hover': {
            backgroundColor: colors.surfaceMuted,
            color: colors.textSecondary,
          },
        },
      },
    },
    MuiSwitch: {
      styleOverrides: {
        root: {
          '& .MuiSwitch-switchBase.Mui-checked': {
            color: colors.success,
          },
          '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
            backgroundColor: colors.success,
          },
        },
      },
    },
    MuiCheckbox: {
      styleOverrides: {
        root: {
          '&.Mui-checked': {
            color: colors.success,
          },
        },
      },
    },
    MuiBadge: {
      styleOverrides: {
        badge: {
          fontFamily: "'DM Sans', sans-serif",
          fontSize: 11,
          fontWeight: 600,
          height: 18,
          minWidth: 18,
        },
      },
    },
  },
});
