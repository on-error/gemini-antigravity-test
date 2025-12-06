import { useQuery } from '@tanstack/react-query';
import { Grid, Paper, Typography, Box, CircularProgress, Chip } from '@mui/material';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import BoltIcon from '@mui/icons-material/Bolt';
import api from '../services/api';

const StatCard = ({ title, value, icon, color }: { title: string, value: number | string, icon: React.ReactNode, color: string }) => (
  <Paper sx={{ 
    p: 3, 
    display: 'flex', 
    flexDirection: 'column', 
    height: 160, 
    position: 'relative', 
    overflow: 'hidden',
    transition: 'transform 0.2s',
    '&:hover': { transform: 'translateY(-4px)' }
  }}>
    <Box sx={{ 
      position: 'absolute', 
      top: -20, 
      right: -20, 
      width: 100, 
      height: 100, 
      borderRadius: '50%', 
      background: `radial-gradient(circle, ${color}20 0%, transparent 70%)`, 
      zIndex: 0 
    }} />
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2, zIndex: 1 }}>
      <Typography component="h2" variant="h6" color="text.secondary" fontWeight="medium">
        {title}
      </Typography>
      <Box sx={{ color: color, p: 1, borderRadius: 2, bgcolor: `${color}15` }}>
        {icon}
      </Box>
    </Box>
    <Typography component="p" variant="h3" fontWeight="bold" sx={{ zIndex: 1 }}>
      {value}
    </Typography>
  </Paper>
);

export default function Dashboard() {
  const { data: workflows, isLoading } = useQuery({
    queryKey: ['workflows'],
    queryFn: async () => {
      const res = await api.get('/workflows');
      return res.data.data;
    },
  });

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom sx={{ mb: 4, fontWeight: 800, background: 'linear-gradient(45deg, #f1f5f9, #94a3b8)', backgroundClip: 'text', textFillColor: 'transparent', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
        Dashboard
      </Typography>
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={4}>
          <StatCard 
            title="Active Workflows" 
            value={workflows?.length || 0} 
            icon={<PlayCircleOutlineIcon fontSize="large" />} 
            color="#8b5cf6" 
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard 
            title="Events Processed" 
            value="0" 
            icon={<BoltIcon fontSize="large" />} 
            color="#06b6d4" 
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <StatCard 
            title="Actions Executed" 
            value="0" 
            icon={<CheckCircleOutlineIcon fontSize="large" />} 
            color="#10b981" 
          />
        </Grid>
      </Grid>
        
      <Grid container>
        <Grid item xs={12}>
          <Paper sx={{ p: 0, overflow: 'hidden' }}>
            <Box sx={{ p: 3, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              <Typography component="h2" variant="h6" fontWeight="bold">
                Recent Workflows
              </Typography>
            </Box>
            <Box>
              {workflows?.map((wf: any) => (
                <Box key={wf.id} sx={{ 
                  p: 3, 
                  borderBottom: '1px solid rgba(255,255,255,0.05)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' }
                }}>
                  <Box>
                    <Typography variant="subtitle1" fontWeight="medium">{wf.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Created: {new Date(wf.createdAt).toLocaleDateString()}
                    </Typography>
                  </Box>
                  <Chip label="Active" size="small" color="success" variant="outlined" />
                </Box>
              ))}
              {(!workflows || workflows.length === 0) && (
                <Box sx={{ p: 4, textAlign: 'center' }}>
                  <Typography color="text.secondary">No workflows found.</Typography>
                </Box>
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
