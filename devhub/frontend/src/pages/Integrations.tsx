import { useSearchParams } from 'react-router-dom';
import { Grid, Paper, Typography, Button, Box, Alert } from '@mui/material';
import GitHubIcon from '@mui/icons-material/GitHub';
import StorageIcon from '@mui/icons-material/Storage'; // Placeholder for ClickUp/Notion
import ChatIcon from '@mui/icons-material/Chat'; // Placeholder for Slack
import api from '../services/api';

const providers = [
  { id: 'github', name: 'GitHub', icon: <GitHubIcon sx={{ fontSize: 40 }} />, color: '#24292e', description: 'Trigger workflows from issues & PRs' },
  { id: 'slack', name: 'Slack', icon: <ChatIcon sx={{ fontSize: 40 }} />, color: '#4a154b', description: 'Send messages & notifications' },
  { id: 'clickup', name: 'ClickUp', icon: <StorageIcon sx={{ fontSize: 40 }} />, color: '#7b68ee', description: 'Manage tasks and lists' },
  { id: 'notion', name: 'Notion', icon: <StorageIcon sx={{ fontSize: 40 }} />, color: '#000000', description: 'Sync pages and databases' },
];

export default function Integrations() {
  const [searchParams] = useSearchParams();
  const status = searchParams.get('status');

  const handleConnect = async (provider: string) => {
    try {
      const res = await api.get(`/oauth/${provider}/start`);
      // If backend returns redirect URL directly or we need to follow it
      // Since we used res.redirect in backend, axios might follow it automatically or return the html.
      // Actually, for OAuth start, we should probably just window.location.href = backendUrl
      // But since we have auth middleware, we need the token.
      // So we should get the URL from backend and then redirect.
      
      // Let's assume backend returns { url: '...' } instead of redirecting for the start endpoint
      // Wait, my backend implementation does res.redirect(url).
      // If I call it with axios, it might try to fetch the GitHub page which will fail with CORS.
      // Correct approach: Backend should return the URL, frontend redirects.
      
      // For now, let's assume I'll fix backend to return URL or use a different approach.
      // Let's try to just open it. But we need the token.
      // Best way: window.location.href = `http://localhost:3000/api/oauth/${provider}/start?token=${token}`
      // But passing token in URL is not great.
      // Better: Short lived token or cookie.
      
      // Let's fix backend controller to return JSON with URL.
      
      // Temporary fix: Assume backend redirects.
      // We can't easily do this with Axios if it's a redirect to a 3rd party with CORS.
      // We will assume the backend returns the URL in the next step fix.
      
      if (res.data.url) {
         window.location.href = res.data.url;
      }
    } catch (error) {
      console.error('Failed to start OAuth', error);
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom sx={{ mb: 1, fontWeight: 800 }}>
        Integrations
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 4 }}>
        Connect your favorite tools to start automating your workflow.
      </Typography>
      
      {status === 'success' && (
        <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>
          Integration connected successfully!
        </Alert>
      )}

      <Grid container spacing={3}>
        {providers.map((provider) => (
          <Grid item xs={12} sm={6} md={4} key={provider.id}>
            <Paper sx={{ 
              p: 3, 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              gap: 2,
              height: '100%',
              position: 'relative',
              transition: 'all 0.2s',
              '&:hover': { 
                transform: 'translateY(-4px)',
                boxShadow: '0 12px 24px -8px rgba(0,0,0,0.3)'
              }
            }}>
              <Box sx={{ 
                p: 2, 
                borderRadius: '50%', 
                bgcolor: 'rgba(255,255,255,0.05)',
                color: 'primary.light',
                mb: 1
              }}>
                {provider.icon}
              </Box>
              <Typography variant="h6" fontWeight="bold">{provider.name}</Typography>
              <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 2, flex: 1 }}>
                {provider.description}
              </Typography>
              <Button 
                variant="contained" 
                fullWidth
                onClick={() => handleConnect(provider.id)}
                sx={{ mt: 'auto' }}
              >
                Connect
              </Button>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
