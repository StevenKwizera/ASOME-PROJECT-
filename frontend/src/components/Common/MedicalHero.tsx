import React from 'react';
import { Box, Card, CardContent, Chip, Grid, Stack, Typography } from '@mui/material';

type HeroStat = {
  label: string;
  value: string;
};

interface MedicalHeroProps {
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  eyebrow?: string;
  stats?: HeroStat[];
  accentLabel?: string;
}

const MedicalHero: React.FC<MedicalHeroProps> = ({
  title,
  subtitle,
  description,
  imageUrl,
  eyebrow = 'ASOME Residence',
  stats = [],
  accentLabel = 'Medical admin console',
}) => {
  return (
    <Card
      sx={{
        overflow: 'hidden',
        mb: 3,
        border: '1px solid #dce7f4',
        boxShadow: '0 18px 40px rgba(15,63,122,0.10)',
      }}
    >
      <Grid container>
        <Grid
          size={{ xs: 12, md: 5 }}
          sx={{
            minHeight: { xs: 220, md: 280 },
            background: `linear-gradient(180deg, rgba(15,63,122,0.12), rgba(15,63,122,0.65)), url(${imageUrl}) center/cover no-repeat`,
            color: '#fff',
            position: 'relative',
          }}
        >
          <Box sx={{ position: 'absolute', inset: 0, p: 3, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <Chip
              label={eyebrow}
              size="small"
              sx={{
                alignSelf: 'flex-start',
                bgcolor: 'rgba(255,255,255,0.18)',
                color: '#fff',
                backdropFilter: 'blur(8px)',
              }}
            />
            <Box>
              <Typography variant="overline" sx={{ letterSpacing: 2, opacity: 0.85 }}>
                {accentLabel}
              </Typography>
              <Typography variant="h4" sx={{ color: '#fff', fontWeight: 700, mt: 1, mb: 1 }}>
                {title}
              </Typography>
              <Typography variant="body2" sx={{ maxWidth: 320, opacity: 0.94 }}>
                {subtitle}
              </Typography>
            </Box>
          </Box>
        </Grid>

        <Grid size={{ xs: 12, md: 7 }}>
          <CardContent sx={{ p: { xs: 3, md: 4 }, height: '100%' }}>
            <Stack spacing={2.2} sx={{ height: '100%', justifyContent: 'center' }}>
              <Box>
                <Typography variant="body2" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 1.4, fontWeight: 700 }}>
                  {eyebrow}
                </Typography>
                <Typography variant="h5" sx={{ mt: 0.5, color: 'primary.main', fontWeight: 700 }}>
                  {title}
                </Typography>
              </Box>
              <Typography variant="body1" color="text.secondary">
                {description}
              </Typography>
              {stats.length > 0 && (
                <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                  {stats.map((stat) => (
                    <Chip key={stat.label} label={`${stat.label}: ${stat.value}`} variant="outlined" color="primary" />
                  ))}
                </Stack>
              )}
            </Stack>
          </CardContent>
        </Grid>
      </Grid>
    </Card>
  );
};

export default MedicalHero;
