import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    primary: {
      main: '#0f3f7a',
      light: '#2f6bd8',
      dark: '#082b52',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#5d6b7f',
      light: '#8da0ba',
      dark: '#334155',
      contrastText: '#ffffff',
    },
    success: {
      main: '#1f8a5b',
      light: '#22c55e',
      dark: '#166a45',
    },
    warning: {
      main: '#c97d1b',
      light: '#f97316',
      dark: '#9a6114',
    },
    error: {
      main: '#cb3d3d',
      light: '#ef4444',
      dark: '#9f2626',
    },
    info: {
      main: '#1b7fb7',
      light: '#06b6d4',
      dark: '#0f5d8e',
    },
    background: {
      default: '#f5f8fc',
      paper: '#ffffff',
    },
    text: {
      primary: '#18324d',
      secondary: '#5d6b7f',
    },
    grey: {
      50: '#f8fbff',
      100: '#eef4fb',
      200: '#dce7f4',
      300: '#c1d2e6',
      400: '#96acc6',
      500: '#70839b',
      600: '#51647c',
      700: '#38485e',
      800: '#223142',
      900: '#122131',
    },
  },
  typography: {
    fontFamily: '"Segoe UI", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontSize: '2.6rem',
      fontWeight: 700,
      color: '#0f3f7a',
      lineHeight: 1.15,
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 600,
      color: '#0f3f7a',
      lineHeight: 1.3,
    },
    h3: {
      fontSize: '1.75rem',
      fontWeight: 600,
      color: '#0f3f7a',
      lineHeight: 1.3,
    },
    h4: {
      fontSize: '1.5rem',
      fontWeight: 600,
      color: '#0f3f7a',
      lineHeight: 1.4,
    },
    h5: {
      fontSize: '1.25rem',
      fontWeight: 600,
      color: '#0f3f7a',
      lineHeight: 1.4,
    },
    h6: {
      fontSize: '1rem',
      fontWeight: 600,
      color: '#0f3f7a',
      lineHeight: 1.5,
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.6,
      color: '#334155',
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.5,
      color: '#64748b',
    },
    caption: {
      fontSize: '0.75rem',
      lineHeight: 1.4,
      color: '#94a3b8',
    },
  },
  shape: {
    borderRadius: 14,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          background:
            'linear-gradient(180deg, rgba(245,248,252,1) 0%, rgba(250,252,255,1) 35%, rgba(245,248,252,1) 100%)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
          padding: '10px 20px',
          borderRadius: 999,
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          },
        },
        contained: {
          background: 'linear-gradient(135deg, #0f3f7a 0%, #2f6bd8 100%)',
          '&:hover': {
            background: 'linear-gradient(135deg, #082b52 0%, #245cc2 100%)',
          },
        },
        outlined: {
          borderColor: '#0f3f7a',
          color: '#0f3f7a',
          '&:hover': {
            borderColor: '#2f6bd8',
            backgroundColor: 'rgba(15, 63, 122, 0.04)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          boxShadow: '0 1px 3px 0 rgba(15, 63, 122, 0.08), 0 1px 2px 0 rgba(15, 63, 122, 0.04)',
          borderRadius: 18,
          border: '1px solid #e4ebf5',
          '&:hover': {
            boxShadow: '0 6px 16px -6px rgba(15, 63, 122, 0.24)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
        elevation1: {
          boxShadow: '0 1px 3px 0 rgba(15, 63, 122, 0.08), 0 1px 2px 0 rgba(15, 63, 122, 0.04)',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: '#ffffff',
          color: '#0f3f7a',
          borderBottom: '1px solid #dce7f4',
          boxShadow: '0 1px 3px 0 rgba(15, 63, 122, 0.08)',
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundImage: 'none',
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          margin: '2px 8px',
          '&.Mui-selected': {
            background: 'linear-gradient(135deg, #0f3f7a 0%, #2f6bd8 100%)',
            color: '#ffffff',
            '&:hover': {
              background: 'linear-gradient(135deg, #082b52 0%, #245cc2 100%)',
            },
            '& .MuiListItemIcon-root': {
              color: '#ffffff',
            },
            '& .MuiListItemText-primary': {
              color: '#ffffff',
            },
          },
          '&:hover': {
            backgroundColor: 'rgba(15, 63, 122, 0.04)',
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 500,
        },
        colorPrimary: {
          backgroundColor: '#dbe8fb',
          color: '#0f3f7a',
        },
        colorSuccess: {
          backgroundColor: '#dcfce7',
          color: '#1f8a5b',
        },
        colorWarning: {
          backgroundColor: '#fde7c2',
          color: '#c97d1b',
        },
        colorError: {
          backgroundColor: '#f9d8d8',
          color: '#cb3d3d',
        },
        colorInfo: {
          backgroundColor: '#d9edf8',
          color: '#1b7fb7',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            '&:hover fieldset': {
              borderColor: '#2f6bd8',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#0f3f7a',
              borderWidth: 2,
            },
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            '&:hover fieldset': {
              borderColor: '#2f6bd8',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#0f3f7a',
              borderWidth: 2,
            },
          },
        },
      },
    },
    MuiAvatar: {
      styleOverrides: {
        root: {
          backgroundColor: '#0f3f7a',
        },
      },
    },
  },
});
