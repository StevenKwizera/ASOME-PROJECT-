import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  Alert,
  Stack,
  Checkbox,
  FormControlLabel,
  TextField,
  InputAdornment,
  Chip,
  Divider,
  Paper,
  ToggleButton,
  ToggleButtonGroup,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import {
  Download,
  Search,
  SelectAll,
  Deselect,
  PictureAsPdf,
  TableChart,
  Assessment,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import RequirePermission from '../components/auth/RequirePermission';
import { usePermission } from '../hooks/usePermission';
import { ProfileHero } from '../components/Profile/ProfileUI';
import { ROLE_WELCOME } from '../config/navigation';
import { ROLE_LABELS } from '../components/Profile/ProfileUI';
import {
  REPORT_CATALOG,
  REPORT_CATEGORIES,
  ReportCategory,
  ReportDefinition,
} from '../config/reportCatalog';
import {
  buildReportSection,
  defaultReportDateRange,
  downloadReportsCsv,
  downloadReportsPdf,
  preloadReportLogo,
  ReportDateRange,
} from '../utils/reportEngine';
import { asomeLogo } from '../data/asomeAssets';

const Reports: React.FC = () => {
  const { user } = useAuth();
  const { has } = usePermission();
  const canExport = has('reports:generate');

  const [selected, setSelected] = useState<string[]>(['occupancy-summary']);
  const [search, setSearch] = useState('');
  const [previewId, setPreviewId] = useState('occupancy-summary');
  const [format, setFormat] = useState<'pdf' | 'csv'>('pdf');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [dateRange, setDateRange] = useState<ReportDateRange>(defaultReportDateRange);

  useEffect(() => {
    preloadReportLogo().catch(() => undefined);
  }, []);

  const dateRangeValid = dateRange.from <= dateRange.to;

  const filteredCatalog = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return REPORT_CATALOG;
    return REPORT_CATALOG.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        REPORT_CATEGORIES[r.category].toLowerCase().includes(q)
    );
  }, [search]);

  const grouped = useMemo(() => {
    const map = new Map<ReportCategory, ReportDefinition[]>();
    filteredCatalog.forEach((report) => {
      const list = map.get(report.category) ?? [];
      list.push(report);
      map.set(report.category, list);
    });
    return map;
  }, [filteredCatalog]);

  const previewSection = useMemo(
    () => buildReportSection(previewId, dateRange),
    [previewId, dateRange]
  );

  const toggleReport = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    setPreviewId(id);
  };

  const selectAllVisible = () => setSelected(filteredCatalog.map((r) => r.id));
  const clearAll = () => setSelected([]);

  const handleDownload = async () => {
    if (!canExport || !user || downloading) return;
    setError(null);
    if (!selected.length) {
      setError('Select at least one report to download.');
      return;
    }
    if (!dateRangeValid) {
      setError('Start date must be before or equal to end date.');
      return;
    }
    if (format === 'pdf') {
      setDownloading(true);
      try {
        const result = await downloadReportsPdf(selected, user, dateRange);
        if (!result) {
          setError('Could not open the print window. Allow pop-ups for localhost and try again.');
        } else if (result === 'popup') {
          setMessage(
            `Print dialog opening for ${selected.length} report(s). Choose "Save as PDF" or "Microsoft Print to PDF". If it did not open, use the blue button in the report window.`
          );
        } else {
          setMessage(
            `Print dialog opened via fallback for ${selected.length} report(s). Choose "Save as PDF" to download.`
          );
        }
      } catch {
        setError('PDF generation failed. Refresh the page and try again.');
      } finally {
        setDownloading(false);
      }
    } else {
      downloadReportsCsv(selected, user, dateRange);
      setMessage(`Downloaded ${selected.length} report(s) as CSV for ${dateRange.from} to ${dateRange.to}.`);
    }
  };

  if (!user) return null;

  return (
    <RequirePermission permission="reports:generate">
      <Box>
        <ProfileHero
          name="Reports Center"
          roleLabel={ROLE_LABELS[user.role]}
          subtitle={ROLE_WELCOME[user.role].subtitle}
        />

        {message && (
          <Alert severity="success" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setMessage(null)}>
            {message}
          </Alert>
        )}
        {error && (
          <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        <Card sx={{ border: '1px solid #e4ebf5', mb: 3 }}>
          <CardContent>
            <Typography variant="subtitle1" fontWeight={800} gutterBottom>
              Report data period
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Choose the date range for attendance, payments, maintenance, sickbay, permissions, and other time-based reports.
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
              <TextField
                label="From date"
                type="date"
                size="small"
                value={dateRange.from}
                onChange={(e) => setDateRange((r) => ({ ...r, from: e.target.value }))}
                InputLabelProps={{ shrink: true }}
                sx={{ minWidth: 180 }}
              />
              <TextField
                label="To date"
                type="date"
                size="small"
                value={dateRange.to}
                onChange={(e) => setDateRange((r) => ({ ...r, to: e.target.value }))}
                InputLabelProps={{ shrink: true }}
                sx={{ minWidth: 180 }}
                error={!dateRangeValid}
                helperText={!dateRangeValid ? 'End date must be on or after start date' : ' '}
              />
              <Chip label={`${dateRange.from} → ${dateRange.to}`} color="primary" variant="outlined" />
            </Stack>
          </CardContent>
        </Card>

        <Grid container spacing={3}>
          {/* Sidebar — report selection */}
          <Grid size={{ xs: 12, lg: 4 }}>
            <Card sx={{ border: '1px solid #e4ebf5', position: { lg: 'sticky' }, top: 88 }}>
              <CardContent>
                <Stack direction="row" alignItems="center" spacing={1} mb={1}>
                  <Assessment color="primary" />
                  <Typography variant="h6" fontWeight={800}>
                    Select reports
                  </Typography>
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Choose one or many reports. Each selected report exports as its own PDF page with the official ASOME header, logo watermark, and signature block.
                </Typography>

                <TextField
                  fullWidth
                  size="small"
                  placeholder="Search reports..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  sx={{ mb: 2 }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search fontSize="small" />
                      </InputAdornment>
                    ),
                  }}
                />

                <Stack direction="row" spacing={1} mb={2}>
                  <Button size="small" startIcon={<SelectAll />} onClick={selectAllVisible}>
                    Select all
                  </Button>
                  <Button size="small" startIcon={<Deselect />} onClick={clearAll}>
                    Clear
                  </Button>
                </Stack>

                <Chip
                  label={`${selected.length} selected`}
                  color={selected.length ? 'primary' : 'default'}
                  size="small"
                  sx={{ mb: 2, fontWeight: 700 }}
                />

                <Box sx={{ maxHeight: 420, overflowY: 'auto', pr: 0.5 }}>
                  {Array.from(grouped.entries()).map(([category, reports]) => (
                    <Box key={category} sx={{ mb: 2 }}>
                      <Typography variant="caption" fontWeight={800} color="primary.main" letterSpacing={0.5}>
                        {REPORT_CATEGORIES[category].toUpperCase()}
                      </Typography>
                      <Divider sx={{ my: 1 }} />
                      <Stack spacing={0.5}>
                        {reports.map((report) => (
                          <Paper
                            key={report.id}
                            variant="outlined"
                            sx={{
                              p: 1,
                              borderRadius: 2,
                              borderColor: selected.includes(report.id) ? 'primary.main' : '#e4ebf5',
                              bgcolor: previewId === report.id ? '#f0f6ff' : 'transparent',
                              cursor: 'pointer',
                            }}
                            onClick={() => setPreviewId(report.id)}
                          >
                            <FormControlLabel
                              sx={{ m: 0, alignItems: 'flex-start', width: '100%' }}
                              control={
                                <Checkbox
                                  checked={selected.includes(report.id)}
                                  onChange={() => toggleReport(report.id)}
                                  onClick={(e) => e.stopPropagation()}
                                  size="small"
                                />
                              }
                              label={
                                <Box>
                                  <Typography variant="body2" fontWeight={700}>
                                    {report.title}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary">
                                    {report.description}
                                  </Typography>
                                </Box>
                              }
                            />
                          </Paper>
                        ))}
                      </Stack>
                    </Box>
                  ))}
                </Box>

                <Divider sx={{ my: 2 }} />

                <Typography variant="caption" fontWeight={700} color="text.secondary" display="block" mb={1}>
                  EXPORT FORMAT
                </Typography>
                <ToggleButtonGroup
                  exclusive
                  fullWidth
                  size="small"
                  value={format}
                  onChange={(_, v) => v && setFormat(v)}
                  sx={{ mb: 2 }}
                >
                  <ToggleButton value="pdf">
                    <PictureAsPdf fontSize="small" sx={{ mr: 0.5 }} /> PDF
                  </ToggleButton>
                  <ToggleButton value="csv">
                    <TableChart fontSize="small" sx={{ mr: 0.5 }} /> CSV
                  </ToggleButton>
                </ToggleButtonGroup>

                <Button
                  fullWidth
                  variant="contained"
                  size="large"
                  startIcon={<Download />}
                  onClick={handleDownload}
                  disabled={!canExport || !selected.length || downloading || !dateRangeValid}
                >
                  {downloading ? 'Preparing PDF...' : `Download ${selected.length || ''} report${selected.length === 1 ? '' : 's'}`}
                </Button>
                {format === 'pdf' && (
                  <Typography variant="caption" color="text.secondary" display="block" textAlign="center" sx={{ mt: 1 }}>
                    PDF opens in print view → select &quot;Save as PDF&quot;
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>

          {/* Preview panel */}
          <Grid size={{ xs: 12, lg: 8 }}>
            <Card sx={{ border: '1px solid #e4ebf5' }}>
              <CardContent>
                <Typography variant="h6" fontWeight={800} gutterBottom>
                  Report preview
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Preview shows how the PDF will look — centered logo, date on the right, content in the middle, signature and official stamp at the bottom.
                </Typography>

                <Paper
                  variant="outlined"
                  sx={{
                    borderRadius: 3,
                    overflow: 'hidden',
                    position: 'relative',
                    minHeight: 520,
                    bgcolor: '#fff',
                  }}
                >
                  {/* Watermark */}
                  <Box
                    sx={{
                      position: 'absolute',
                      inset: 0,
                      backgroundImage: `url(${asomeLogo})`,
                      backgroundPosition: 'center',
                      backgroundRepeat: 'no-repeat',
                      backgroundSize: '240px',
                      opacity: 0.05,
                      pointerEvents: 'none',
                    }}
                  />

                  <Box sx={{ position: 'relative', p: 3 }}>
                    {/* PDF header preview */}
                    <Box sx={{ borderBottom: '3px solid #0f3f7a', pb: 2, mb: 2 }}>
                      <Typography
                        variant="caption"
                        display="block"
                        textAlign="center"
                        fontWeight={700}
                        letterSpacing={2}
                        color="text.secondary"
                      >
                        ASOME RESIDENCE MANAGEMENT SYSTEM · ARMS
                      </Typography>
                      <Grid container alignItems="center" sx={{ mt: 1 }}>
                        <Grid size={{ xs: 4 }}>
                          <Typography variant="caption" color="text.secondary">
                            <strong>Generated by:</strong>
                            <br />
                            {user.firstName} {user.lastName}
                          </Typography>
                        </Grid>
                        <Grid size={{ xs: 4 }} sx={{ textAlign: 'center' }}>
                          <Box
                            component="img"
                            src={asomeLogo}
                            alt="ASOME"
                            sx={{
                              width: 72,
                              height: 72,
                              borderRadius: '50%',
                              border: '3px solid #0f3f7a',
                              p: 0.5,
                              bgcolor: '#fff',
                              objectFit: 'contain',
                            }}
                          />
                        </Grid>
                        <Grid size={{ xs: 4 }} sx={{ textAlign: 'right' }}>
                          <Typography variant="caption" color="text.secondary">
                            <strong>Date retrieved:</strong>
                            <br />
                            {new Date().toLocaleString()}
                            <br />
                            <br />
                            <strong>Data period:</strong>
                            <br />
                            {dateRange.from} → {dateRange.to}
                          </Typography>
                        </Grid>
                      </Grid>
                      <Typography variant="h5" fontWeight={800} textAlign="center" color="#0f3f7a" sx={{ mt: 1.5 }}>
                        {previewSection.title}
                      </Typography>
                      <Typography variant="caption" display="block" textAlign="center" color="text.secondary">
                        Official report · ASOME Health Institute · Confidential
                      </Typography>
                    </Box>

                    {previewSection.summary && (
                      <Typography variant="body2" color="text.secondary" fontStyle="italic" sx={{ mb: 2 }}>
                        {previewSection.summary}
                      </Typography>
                    )}

                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            {previewSection.headers.map((h) => (
                              <TableCell key={h} sx={{ fontWeight: 700, bgcolor: '#e8eef6', color: '#0f3f7a' }}>
                                {h}
                              </TableCell>
                            ))}
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {previewSection.rows.slice(0, 8).map((row, idx) => (
                            <TableRow key={idx}>
                              {row.map((cell, cidx) => (
                                <TableCell key={cidx}>{cell}</TableCell>
                              ))}
                            </TableRow>
                          ))}
                          {previewSection.rows.length > 8 && (
                            <TableRow>
                              <TableCell colSpan={previewSection.headers.length} align="center" sx={{ fontStyle: 'italic', color: 'text.secondary' }}>
                                + {previewSection.rows.length - 8} more rows in full PDF
                              </TableCell>
                            </TableRow>
                          )}
                          {!previewSection.rows.length && (
                            <TableRow>
                              <TableCell colSpan={previewSection.headers.length} align="center" sx={{ fontStyle: 'italic' }}>
                                No records found
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </TableContainer>

                    {/* Footer preview */}
                    <Box sx={{ borderTop: '2px solid #0f3f7a', mt: 3, pt: 2 }}>
                      <Grid container alignItems="flex-end">
                        <Grid size={{ xs: 6 }}>
                          <Typography variant="caption" fontWeight={700} color="text.secondary">
                            REPORT OWNER / PREPARED BY
                          </Typography>
                          <Typography fontWeight={800}>
                            {user.firstName} {user.lastName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {user.role.replace(/_/g, ' ')}
                          </Typography>
                          <Box sx={{ borderTop: '1px solid #94a3b8', width: 180, mt: 2, pt: 0.5 }}>
                            <Typography variant="caption" color="text.secondary">
                              Authorized signature
                            </Typography>
                          </Box>
                        </Grid>
                        <Grid size={{ xs: 6 }} sx={{ textAlign: 'center' }}>
                          <Box
                            sx={{
                              width: 90,
                              height: 90,
                              border: '3px double #0f3f7a',
                              borderRadius: '50%',
                              mx: 'auto',
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <Box component="img" src={asomeLogo} alt="Stamp" sx={{ width: 40, height: 40, objectFit: 'contain' }} />
                            <Typography variant="caption" fontWeight={800} color="#0f3f7a" sx={{ fontSize: 9 }}>
                              OFFICIAL STAMP
                            </Typography>
                          </Box>
                          <Typography variant="caption" color="text.secondary">
                            ASOME Health Institute
                          </Typography>
                        </Grid>
                      </Grid>
                    </Box>
                  </Box>
                </Paper>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </RequirePermission>
  );
};

export default Reports;
