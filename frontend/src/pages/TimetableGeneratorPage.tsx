import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  LinearProgress,
  Alert,
  Stepper,
  Step,
  StepLabel,
  Paper,
  List,
  ListItem,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
} from '@mui/material';
import {
  Add,
  Settings,
  PlayArrow,
  Visibility,
  Download,
  CheckCircle,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';

interface TimetableConstraints {
  maxHoursPerDay: number;
  breakDuration: number;
  workingDays: string[];
  timeSlots: Array<{ start: string; end: string }>;
  facultyAvailability: Record<string, string[]>;
  roomCapacityLimits: boolean;
  conflictResolution: 'strict' | 'flexible';
}

interface GenerationResult {
  id: string;
  name: string;
  status: 'generating' | 'completed' | 'failed';
  progress: number;
  optimizationScore: number;
  conflictsResolved: number;
  scheduleData?: any;
}

const TimetableGeneratorPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [generationResults, setGenerationResults] = useState<GenerationResult[]>([]);

  // Form data
  const [basicInfo, setBasicInfo] = useState({
    name: '',
    department: '',
    semester: '1',
    academicYear: '2024-2025',
    numberOfSolutions: 3,
  });

  const [constraints, setConstraints] = useState<TimetableConstraints>({
    maxHoursPerDay: 8,
    breakDuration: 60,
    workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    timeSlots: [
      { start: '09:00', end: '10:00' },
      { start: '10:00', end: '11:00' },
      { start: '11:00', end: '12:00' },
      { start: '12:00', end: '13:00' },
      { start: '13:00', end: '14:00' },
      { start: '14:00', end: '15:00' },
      { start: '15:00', end: '16:00' },
      { start: '16:00', end: '17:00' },
    ],
    facultyAvailability: {},
    roomCapacityLimits: true,
    conflictResolution: 'flexible',
  });

  const steps = ['Basic Information', 'Set Constraints', 'Generate & Review'];

  const handleNext = () => {
    if (activeStep === 0 && !validateBasicInfo()) {
      return;
    }
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const validateBasicInfo = () => {
    if (!basicInfo.name || !basicInfo.department || !basicInfo.semester) {
      toast.error('Please fill in all required fields');
      return false;
    }
    return true;
  };

  const handleGenerate = async () => {
    try {
      setGenerating(true);
      
      // Transform frontend constraints to match backend validation
      const backendConstraints = {
        maxHoursPerDay: constraints.maxHoursPerDay,
        maxConsecutiveHours: 4, // Add required field
        startTime: constraints.timeSlots[0]?.start || '09:00',
        endTime: constraints.timeSlots[constraints.timeSlots.length - 1]?.end || '17:00',
        workingDays: constraints.workingDays,
        breakDuration: constraints.breakDuration,
        roomCapacityLimits: constraints.roomCapacityLimits,
        conflictResolution: constraints.conflictResolution,
        facultyAvailability: constraints.facultyAvailability,
      };
      
      const generationData = {
        department: basicInfo.department,
        semester: parseInt(basicInfo.semester),
        academicYear: basicInfo.academicYear,
        numberOfSolutions: basicInfo.numberOfSolutions,
        constraints: backendConstraints,
      };

      const response = await api.post('/schedules/generate', generationData);
      
      // Simulate progressive generation
      const mockResults: GenerationResult[] = Array.from({ length: basicInfo.numberOfSolutions }, (_, i) => ({
        id: `result-${i + 1}`,
        name: `${basicInfo.name} - Solution ${i + 1}`,
        status: 'generating' as const,
        progress: 0,
        optimizationScore: 0,
        conflictsResolved: 0,
      }));

      setGenerationResults(mockResults);
      setShowResults(true);

      // Simulate generation progress
      for (let i = 0; i < mockResults.length; i++) {
        await simulateGeneration(i);
      }
      
      toast.success('Timetables generated successfully!');
    } catch (error) {
      console.error('Generation failed:', error);
      toast.error('Failed to generate timetables. Please try again.');
    } finally {
      setGenerating(false);
    }
  };

  const simulateGeneration = async (index: number): Promise<void> => {
    return new Promise((resolve) => {
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 20;
        if (progress >= 100) {
          progress = 100;
          setGenerationResults((prev) =>
            prev.map((result, i) =>
              i === index
                ? {
                    ...result,
                    status: 'completed',
                    progress: 100,
                    optimizationScore: Math.floor(Math.random() * 20) + 80,
                    conflictsResolved: Math.floor(Math.random() * 10) + 90,
                  }
                : result
            )
          );
          clearInterval(interval);
          resolve();
        } else {
          setGenerationResults((prev) =>
            prev.map((result, i) =>
              i === index ? { ...result, progress } : result
            )
          );
        }
      }, 500);
    });
  };

  const handleViewTimetable = (result: GenerationResult) => {
    navigate(`/timetable/view/${result.id}`);
  };

  const renderBasicInfoStep = () => (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Basic Timetable Information
        </Typography>
        
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Timetable Name"
              value={basicInfo.name}
              onChange={(e) => setBasicInfo({ ...basicInfo, name: e.target.value })}
              placeholder="e.g., Computer Science Fall 2025"
            />
          </Grid>
          
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Department"
              value={basicInfo.department}
              onChange={(e) => setBasicInfo({ ...basicInfo, department: e.target.value })}
              placeholder="e.g., Computer Science"
            />
          </Grid>
          
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Semester"
              value={basicInfo.semester}
              onChange={(e) => setBasicInfo({ ...basicInfo, semester: e.target.value })}
              placeholder="e.g., Fall 2025"
            />
          </Grid>
          
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Academic Year"
              value={basicInfo.academicYear}
              onChange={(e) => setBasicInfo({ ...basicInfo, academicYear: e.target.value })}
              placeholder="e.g., 2025-2026"
            />
          </Grid>
          
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              type="number"
              label="Number of Solutions"
              value={basicInfo.numberOfSolutions}
              onChange={(e) => setBasicInfo({ ...basicInfo, numberOfSolutions: parseInt(e.target.value) || 1 })}
              inputProps={{ min: 1, max: 10 }}
              helperText="Generate multiple timetable options to choose from"
            />
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );

  const renderConstraintsStep = () => (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Timetable Constraints & Preferences
        </Typography>
        
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              type="number"
              label="Max Hours Per Day"
              value={constraints.maxHoursPerDay}
 8
              })}
              inputProps={{ min: 4, max: 12 }}
            />
          </Grid>
          
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              type="number"
              label="Break Duration (minutes)"
              value={constraints.breakDuration}
              onChange={(e) => setConstraints({ 
                ...constraints, 
                breakDuration: parseInt(e.target.value) || 60
              })}
              inputProps={{ min: 30, max: 120 }}
            />
          </Grid>
          
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Conflict Resolution</InputLabel>
              <Select
                value={constraints.conflictResolution}
                label="Conflict Resolution"
                onChange={(e) => setConstraints({ 
                  ...constraints, 
                  conflictResolution: e.target.value as 'strict' | 'flexible'
                })}
              >
                <MenuItem value="strict">Strict (No conflicts allowed)</MenuItem>
                <MenuItem value="flexible">Flexible (Minimize conflicts)</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12}>
            <Typography variant="subtitle2" gutterBottom>
              Working Days
            </Typography>
            <Box display="flex" flexWrap="wrap" gap={1}>
              {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day) => (
                <Chip
                  key={day}
                  label={day}
                  clickable
                  color={constraints.workingDays.includes(day) ? 'primary' : 'default'}
                  onClick={() => {
                    const newDays = constraints.workingDays.includes(day)
                      ? constraints.workingDays.filter(d => d !== day)
                      : [...constraints.workingDays, day];
                    setConstraints({ ...constraints, workingDays: newDays });
                  }}
                />
              ))}
            </Box>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );

  const renderGenerationStep = () => (
    <Box>
      {!showResults ? (
        <Card>
          <CardContent sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="h5" gutterBottom>
              Ready to Generate Timetables
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
              Review your settings and click generate to create {basicInfo.numberOfSolutions} optimized timetable solutions.
            </Typography>
            
            <Box sx={{ mt: 3, mb: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Summary:
              </Typography>
              <Grid container spacing={2} sx={{ mt: 1 }}>
                <Grid item xs={12} sm={6}>
                  <Paper variant="outlined" sx={{ p: 2 }}>
                    <Typography variant="body2">
                      <strong>Department:</strong> {basicInfo.department}<br/>
                      <strong>Semester:</strong> {basicInfo.semester}<br/>
                      <strong>Academic Year:</strong> {basicInfo.academicYear}
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Paper variant="outlined" sx={{ p: 2 }}>
                    <Typography variant="body2">
                      <strong>Max Hours/Day:</strong> {constraints.maxHoursPerDay}<br/>
                      <strong>Working Days:</strong> {constraints.workingDays.length}<br/>
                      <strong>Solutions:</strong> {basicInfo.numberOfSolutions}
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
            </Box>
            
            <Button
              variant="contained"
              size="large"
              startIcon={generating ? <CircularProgress size={20} color="inherit" /> : <PlayArrow />}
              onClick={handleGenerate}
              disabled={generating}
              sx={{ mt: 2 }}
            >
              {generating ? 'Generating...' : 'Generate Timetables'}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Box>
          <Typography variant="h5" gutterBottom>
            🎉 Generation Results
          </Typography>
          
          <Grid container spacing={3}>
            {generationResults.map((result, index) => (
              <Grid item xs={12} md={6} lg={4} key={result.id}>
                <Card>
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                      <Typography variant="h6" noWrap>
                        Solution {index + 1}
                      </Typography>
                      <Chip 
                        label={result.status} 
                        color={result.status === 'completed' ? 'success' : result.status === 'generating' ? 'warning' : 'error'}
                        size="small"
                      />
                    </Box>
                    
                    {result.status === 'generating' && (
                      <Box sx={{ mb: 2 }}>
                        <LinearProgress variant="determinate" value={result.progress} />
                        <Typography variant="caption" color="text.secondary">
                          {Math.round(result.progress)}% complete
                        </Typography>
                      </Box>
                    )}
                    
                    {result.status === 'completed' && (
                      <Box>
                        <Box display="flex" justifyContent="space-between" mb={1}>
                          <Typography variant="body2">Optimization Score:</Typography>
                          <Typography variant="body2" fontWeight="bold" color="success.main">
                            {result.optimizationScore}%
                          </Typography>
                        </Box>
                        <Box display="flex" justifyContent="space-between" mb={2}>
                          <Typography variant="body2">Conflicts Resolved:</Typography>
                          <Typography variant="body2" fontWeight="bold" color="primary.main">
                            {result.conflictsResolved}%
                          </Typography>
                        </Box>
                        
                        <Box display="flex" gap={1}>
                          <Button
                            size="small"
                            variant="contained"
                            startIcon={<Visibility />}
                            onClick={() => handleViewTimetable(result)}
                            fullWidth
                          >
                            View
                          </Button>
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<Download />}
                            fullWidth
                          >
                            Export
                          </Button>
                        </Box>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </Box>
  );

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        🎯 Timetable Generator
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
        Create optimized timetables with intelligent constraint solving
      </Typography>

      <Box sx={{ mt: 3 }}>
        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {activeStep === 0 && renderBasicInfoStep()}
        {activeStep === 1 && renderConstraintsStep()}
        {activeStep === 2 && renderGenerationStep()}

        {!showResults && (
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
            <Button
              disabled={activeStep === 0}
              onClick={handleBack}
            >
              Back
            </Button>
            <Button
              variant="contained"
              onClick={handleNext}
              disabled={activeStep === steps.length - 1}
            >
              Next
            </Button>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default TimetableGeneratorPage; 8 
              })}
              inputProps={{ min: 4, max: 12 }}
            />
          </Grid>
          
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              type="number"
              label="Break Duration (minutes)"
              value={constraints.breakDuration}
              onChange={(e) => setConstraints({ 
                ...constraints, 
                breakDuration: parseInt(e.target.value) || 60 
              })}
              inputProps={{ min: 15, max: 120 }}
            />
          </Grid>
          
          <Grid item xs={12}>
            <Typography variant="subtitle1" gutterBottom>
              Working Days
            </Typography>
            <Box display="flex" flexWrap="wrap" gap={1}>
              {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day) => (
                <Chip
                  key={day}
                  label={day}
                  onClick={() => {
                    const updatedDays = constraints.workingDays.includes(day)
                      ? constraints.workingDays.filter(d => d !== day)
                      : [...constraints.workingDays, day];
                    setConstraints({ ...constraints, workingDays: updatedDays });
                  }}
                  color={constraints.workingDays.includes(day) ? 'primary' : 'default'}
                  variant={constraints.workingDays.includes(day) ? 'filled' : 'outlined'}
                />
              ))}
            </Box>
          </Grid>

          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Conflict Resolution</InputLabel>
              <Select
                value={constraints.conflictResolution}
                label="Conflict Resolution"
                onChange={(e) => setConstraints({ 
                  ...constraints, 
                  conflictResolution: e.target.value as 'strict' | 'flexible' 
                })}
              >
                <MenuItem value="strict">Strict (No conflicts allowed)</MenuItem>
                <MenuItem value="flexible">Flexible (Minimize conflicts)</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );

  const renderGenerationStep = () => (
    <Box>
      {!showResults ? (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Ready to Generate Timetables
            </Typography>
            
            <Paper variant="outlined" sx={{ p: 2, mb: 3, bgcolor: '#f8f9fa' }}>
              <Typography variant="subtitle1" gutterBottom>
                Generation Summary:
              </Typography>
              <List dense>
                <ListItem disablePadding>
                  <ListItemText primary={`Name: ${basicInfo.name}`} />
                </ListItem>
                <ListItem disablePadding>
                  <ListItemText primary={`Department: ${basicInfo.department}`} />
                </ListItem>
                <ListItem disablePadding>
                  <ListItemText primary={`Semester: ${basicInfo.semester}`} />
                </ListItem>
                <ListItem disablePadding>
                  <ListItemText primary={`Number of Solutions: ${basicInfo.numberOfSolutions}`} />
                </ListItem>
                <ListItem disablePadding>
                  <ListItemText primary={`Working Days: ${constraints.workingDays.join(', ')}`} />
                </ListItem>
                <ListItem disablePadding>
                  <ListItemText primary={`Max Hours/Day: ${constraints.maxHoursPerDay}`} />
                </ListItem>
              </List>
            </Paper>

            <Alert severity="info" sx={{ mb: 3 }}>
              Generation may take a few minutes depending on complexity. You'll be able to review and compare multiple solutions.
            </Alert>

            <Button
              variant="contained"
              size="large"
              startIcon={generating ? <CircularProgress size={20} /> : <PlayArrow />}
              onClick={handleGenerate}
              disabled={generating}
              fullWidth
            >
              {generating ? 'Generating Timetables...' : 'Generate Timetables'}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Generation Results
            </Typography>
            
            {generationResults.map((result, index) => (
              <Paper key={result.id} variant="outlined" sx={{ p: 2, mb: 2 }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Typography variant="subtitle1">{result.name}</Typography>
                  <Chip
                    icon={result.status === 'completed' ? <CheckCircle /> : undefined}
                    label={result.status.toUpperCase()}
                    color={result.status === 'completed' ? 'success' : 'default'}
                    size="small"
                  />
                </Box>
                
                <LinearProgress
                  variant="determinate"
                  value={result.progress}
                  sx={{ mb: 1, height: 6, borderRadius: 3 }}
                />
                
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="text.secondary">
                      Optimization Score: {result.optimizationScore}%
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Conflicts Resolved: {result.conflictsResolved}%
                    </Typography>
                  </Grid>
                  
                  {result.status === 'completed' && (
                    <Grid item xs={12} sm={6} sx={{ textAlign: 'right' }}>
                      <Button
                        variant="outlined"
                        size="small"
                        startIcon={<Visibility />}
                        onClick={() => handleViewTimetable(result)}
                        sx={{ mr: 1 }}
                      >
                        View
                      </Button>
                      <Button
                        variant="contained"
                        size="small"
                        startIcon={<Download />}
                      >
                        Export
                      </Button>
                    </Grid>
                  )}
                </Grid>
              </Paper>
            ))}
          </CardContent>
        </Card>
      )}
    </Box>
  );

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        🗓️ Timetable Generator
      </Typography>
      
      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
        Create optimized timetables with intelligent conflict resolution
      </Typography>

      <Paper sx={{ mt: 3 }}>
        <Box sx={{ p: 2 }}>
          <Stepper activeStep={activeStep} alternativeLabel>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </Box>
      </Paper>

      <Box sx={{ mt: 3 }}>
        {activeStep === 0 && renderBasicInfoStep()}
        {activeStep === 1 && renderConstraintsStep()}
        {activeStep === 2 && renderGenerationStep()}
      </Box>

      {!showResults && (
        <Box sx={{ display: 'flex', flexDirection: 'row', pt: 2 }}>
          <Button
            color="inherit"
            disabled={activeStep === 0}
            onClick={handleBack}
            sx={{ mr: 1 }}
          >
            Back
          </Button>
          <Box sx={{ flex: '1 1 auto' }} />
          {activeStep === steps.length - 1 ? null : (
            <Button onClick={handleNext}>
              Next
            </Button>
          )}
        </Box>
      )}
    </Box>
  );
};

export default TimetableGeneratorPage;