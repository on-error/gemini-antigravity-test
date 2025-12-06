import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { 
  Box, Typography, Paper, Stepper, Step, StepLabel, 
  Button, FormControl, InputLabel, Select, MenuItem, 
  TextField, Grid, CircularProgress, StepConnector, stepConnectorClasses, styled
} from '@mui/material';
import api from '../services/api';

const steps = ['Select Trigger', 'Select Action', 'Review & Create'];

const ColorlibConnector = styled(StepConnector)(({ theme }) => ({
  [`&.${stepConnectorClasses.alternativeLabel}`]: {
    top: 22,
  },
  [`&.${stepConnectorClasses.active}`]: {
    [`& .${stepConnectorClasses.line}`]: {
      backgroundImage:
        'linear-gradient( 95deg,rgb(139, 92, 246) 0%,rgb(6, 182, 212) 100%)',
    },
  },
  [`&.${stepConnectorClasses.completed}`]: {
    [`& .${stepConnectorClasses.line}`]: {
      backgroundImage:
        'linear-gradient( 95deg,rgb(139, 92, 246) 0%,rgb(6, 182, 212) 100%)',
    },
  },
  [`& .${stepConnectorClasses.line}`]: {
    height: 3,
    border: 0,
    backgroundColor: theme.palette.mode === 'dark' ? theme.palette.grey[800] : '#eaeaf0',
    borderRadius: 1,
  },
}));

export default function WorkflowBuilder() {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [workflow, setWorkflow] = useState({
    name: '',
    triggerId: '',
    actionId: '',
    triggerConfig: {},
    actionConfig: {},
  });

  const { data: definitions, isLoading } = useQuery({
    queryKey: ['definitions'],
    queryFn: async () => {
      const res = await api.get('/workflows/definitions');
      return res.data.data;
    },
  });

  const createWorkflowMutation = useMutation({
    mutationFn: async (newWorkflow: any) => {
      return api.post('/workflows', newWorkflow);
    },
    onSuccess: () => {
      navigate('/');
    },
  });

  const handleNext = () => {
    if (activeStep === steps.length - 1) {
      createWorkflowMutation.mutate(workflow);
    } else {
      setActiveStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  if (isLoading) return <CircularProgress />;

  const triggers = definitions?.triggers || [];
  const actions = definitions?.actions || [];

  return (
    <Box sx={{ maxWidth: 900, mx: 'auto' }}>
      <Typography variant="h4" gutterBottom sx={{ mb: 4, fontWeight: 800, textAlign: 'center' }}>
        Create New Workflow
      </Typography>
      
      <Stepper activeStep={activeStep} alternativeLabel connector={<ColorlibConnector />} sx={{ mb: 6 }}>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      <Paper sx={{ p: 5, borderRadius: 4 }}>
        {activeStep === 0 && (
          <Box>
            <Typography variant="h6" gutterBottom sx={{ mb: 3, color: 'primary.main' }}>1. Configure Trigger</Typography>
            <TextField
              fullWidth
              label="Workflow Name"
              value={workflow.name}
              onChange={(e) => setWorkflow({ ...workflow, name: e.target.value })}
              sx={{ mb: 4 }}
              variant="outlined"
            />
            <FormControl fullWidth sx={{ mb: 4 }}>
              <InputLabel>Select Trigger Event</InputLabel>
              <Select
                value={workflow.triggerId}
                label="Select Trigger Event"
                onChange={(e) => setWorkflow({ ...workflow, triggerId: e.target.value })}
              >
                {triggers.map((t: any) => (
                  <MenuItem key={t.id} value={t.id}>
                    {t.displayName} ({t.provider})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Paper variant="outlined" sx={{ p: 3, bgcolor: 'rgba(255,255,255,0.02)', borderStyle: 'dashed' }}>
              <Typography variant="body2" color="text.secondary" align="center">
                {workflow.triggerId 
                  ? "Trigger selected. Additional configuration options would appear here."
                  : "Select a trigger to see configuration options."}
              </Typography>
            </Paper>
          </Box>
        )}

        {activeStep === 1 && (
          <Box>
            <Typography variant="h6" gutterBottom sx={{ mb: 3, color: 'secondary.main' }}>2. Configure Action</Typography>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <InputLabel>Select Action</InputLabel>
              <Select
                value={workflow.actionId}
                label="Select Action"
                onChange={(e) => setWorkflow({ ...workflow, actionId: e.target.value })}
              >
                {actions.map((a: any) => (
                  <MenuItem key={a.id} value={a.id}>
                    {a.displayName} ({a.provider})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Target (e.g. Channel ID / Repo Owner)"
                  helperText="Enter the destination ID or owner name"
                  onChange={(e) => setWorkflow({ 
                    ...workflow, 
                    actionConfig: { ...workflow.actionConfig, channelId: e.target.value, owner: e.target.value } 
                  })}
                />
              </Grid>
              <Grid item xs={12}>
                 <TextField
                  fullWidth
                  label="Secondary Target (e.g. Repo Name)"
                  helperText="Enter the repository name if applicable"
                  onChange={(e) => setWorkflow({ 
                    ...workflow, 
                    actionConfig: { ...workflow.actionConfig, repo: e.target.value } 
                  })}
                />
              </Grid>
            </Grid>
          </Box>
        )}

        {activeStep === 2 && (
          <Box>
            <Typography variant="h6" gutterBottom sx={{ mb: 3 }}>3. Review & Create</Typography>
            <Paper variant="outlined" sx={{ p: 3 }}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={4}>
                  <Typography color="text.secondary" variant="caption">Workflow Name</Typography>
                  <Typography variant="body1" fontWeight="medium">{workflow.name}</Typography>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography color="text.secondary" variant="caption">Trigger</Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {triggers.find((t: any) => t.id === workflow.triggerId)?.displayName || 'None'}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Typography color="text.secondary" variant="caption">Action</Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {actions.find((a: any) => a.id === workflow.actionId)?.displayName || 'None'}
                  </Typography>
                </Grid>
              </Grid>
            </Paper>
          </Box>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 6 }}>
          <Button 
            disabled={activeStep === 0} 
            onClick={handleBack} 
            sx={{ mr: 1 }}
            variant="outlined"
          >
            Back
          </Button>
          <Button 
            variant="contained" 
            onClick={handleNext}
            disabled={activeStep === 0 && !workflow.name}
            sx={{ minWidth: 120 }}
          >
            {activeStep === steps.length - 1 ? 'Create' : 'Next'}
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}
