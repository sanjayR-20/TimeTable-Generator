import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  Download,
  Edit,
  Share,
  ArrowBack,
  Person,
  Room,
  Schedule,
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../services/api';

interface TimeSlot {
  day: string;
  startTime: string;
  endTime: string;
  subject: {
    _id: string;
    name: string;
    code: string;
    type: string;
  };
  faculty: {
    _id: string;
    name: string;
  };
  classroom: {
    _id: string;
    name: string;
  };
  batch: {
    _id: string;
    name: string;
  };
  type: string;
}

interface TimetableData {
  _id: string;
  name: string;
  department: string;
  academicYear: string;
  semester: number;
  timeSlots: TimeSlot[];
  optimizationScore?: number;
  conflictsResolved: boolean;
  status: string;
  createdAt: string;
}

const TimetableViewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [timetable, setTimetable] = useState<TimetableData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchTimetable();
    }
  }, [id]);

  const fetchTimetable = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/schedules/${id}`);
      setTimetable(response.data.data);
    } catch (error) {
      console.error('Error fetching timetable:', error);
      setError('Failed to load timetable');
      toast.error('Failed to load timetable');
    } finally {
      setLoading(false);
    }
  };

  const getTypeColor = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'theory': return 'primary';
      case 'practical': return 'success';
      case 'tutorial': return 'warning';
      case 'lab': return 'success';
      default: return 'default';
    }
  };

  const organizeTimeSlots = (timeSlots: TimeSlot[]) => {
    const organized: { [key: string]: { [key: string]: TimeSlot } } = {};
    const timeSet = new Set<string>();
    const daySet = new Set<string>();

    timeSlots.forEach(slot => {
      timeSet.add(slot.startTime);
      daySet.add(slot.day);
      
      if (!organized[slot.startTime]) {
        organized[slot.startTime] = {};
      }
      organized[slot.startTime][slot.day] = slot;
    });

    const sortedTimes = Array.from(timeSet).sort();
    const sortedDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
      .filter(day => daySet.has(day));

    return { organized, sortedTimes, sortedDays };
  };

  const handleExport = () => {
    toast.success('Export functionality will be implemented soon');
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error || !timetable) {
    return (
      <Box p={3}>
        <Alert severity="error">
          {error || 'Timetable not found'}
        </Alert>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate('/timetables')}
          sx={{ mt: 2 }}
        >
          Back to Timetables
        </Button>
      </Box>
    );
  }

  const { organized, sortedTimes, sortedDays } = organizeTimeSlots(timetable.timeSlots);

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={3}>
        <Box>
          <Button
            startIcon={<ArrowBack />}
            onClick={() => navigate('/timetables')}
            sx={{ mb: 2 }}
          >
            Back
          </Button>
          <Typography variant="h4" gutterBottom>
            📅 {timetable.name}
          </Typography>
          <Typography variant="subtitle1" color="text.secondary" gutterBottom>
            {timetable.department} • Semester {timetable.semester} • {timetable.academicYear}
          </Typography>
          <Box display="flex" gap={2} mt={1}>
            {timetable.optimizationScore && (
              <Chip 
                label={`Optimization: ${timetable.optimizationScore}%`} 
                color="success" 
                size="small" 
              />
            )}
            <Chip 
              label={timetable.conflictsResolved ? 'No Conflicts' : 'Has Conflicts'} 
              color={timetable.conflictsResolved ? 'success' : 'warning'} 
              size="small" 
            />
            <Chip 
              label={timetable.status} 
              variant="outlined" 
              size="small" 
            />
          </Box>
        </Box>
        
        <Box display="flex" gap={1}>
          <Button
            variant="outlined"
            startIcon={<Edit />}
            onClick={() => navigate(`/timetable/edit/${id}`)}
          >
            Edit
          </Button>
          <Button
            variant="outlined"
            startIcon={<Share />}
          >
            Share
          </Button>
          <Button
            variant="contained"
            startIcon={<Download />}
            onClick={handleExport}
          >
            Export
          </Button>
        </Box>
      </Box>

      {/* Statistics */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Schedule color="primary" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" color="primary">
                {timetable.timeSlots.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Classes
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Person color="success" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" color="success.main">
                {new Set(timetable.timeSlots.map(slot => slot.faculty._id)).size}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Faculty Members
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Room color="warning" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" color="warning.main">
                {new Set(timetable.timeSlots.map(slot => slot.classroom._id)).size}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Classrooms Used
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Schedule color="info" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" color="info.main">
                {sortedDays.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Working Days
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Timetable Grid */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Weekly Schedule
          </Typography>
          
          <TableContainer component={Paper} elevation={0}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 'bold', bgcolor: 'primary.main', color: 'white', minWidth: 100 }}>
                    Time
                  </TableCell>
                  {sortedDays.map((day) => (
                    <TableCell 
                      key={day} 
                      align="center" 
                      sx={{ fontWeight: 'bold', bgcolor: 'primary.main', color: 'white', minWidth: 200 }}
                    >
                      {day}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {sortedTimes.map((time) => (
                  <TableRow key={time} hover>
                    <TableCell 
                      component="th" 
                      scope="row" 
                      sx={{ fontWeight: 'bold', bgcolor: 'grey.50' }}
                    >
                      {time}
                    </TableCell>
                    {sortedDays.map((day) => {
                      const slot = organized[time]?.[day];
                      
                      if (!slot) {
                        return (
                          <TableCell key={day} align="center" sx={{ color: 'text.secondary' }}>
                            -
                          </TableCell>
                        );
                      }
                      
                      return (
                        <TableCell key={day} sx={{ p: 0.5 }}>
                          <Paper 
                            elevation={1} 
                            sx={{ 
                              p: 1.5, 
                              borderLeft: 4, 
                              borderColor: `${getTypeColor(slot.type)}.main`,
                              minHeight: 100,
                            }}
                          >
                            <Typography variant="subtitle2" fontWeight="bold" noWrap>
                              {slot.subject.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" display="block">
                              {slot.subject.code}
                            </Typography>
                            
                            <Box display="flex" alignItems="center" gap={0.5} mt={1}>
                              <Person fontSize="small" color="action" />
                              <Typography variant="caption" noWrap>
                                {slot.faculty.name}
                              </Typography>
                            </Box>
                            
                            <Box display="flex" alignItems="center" gap={0.5}>
                              <Room fontSize="small" color="action" />
                              <Typography variant="caption" noWrap>
                                {slot.classroom.name}
                              </Typography>
                            </Box>
                            
                            <Box display="flex" justifyContent="space-between" alignItems="center" mt={1}>
                              <Chip 
                                label={slot.type} 
                                size="small" 
                                color={getTypeColor(slot.type) as any} 
                                variant="outlined"
                              />
                              <Typography variant="caption" color="text.secondary">
                                {slot.startTime}-{slot.endTime}
                              </Typography>
                            </Box>
                          </Paper>
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  );
};

export default TimetableViewPage;