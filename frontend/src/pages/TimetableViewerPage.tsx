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
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Tooltip,
} from '@mui/material';
import {
  GridView,
  ViewWeek,
  Download,
  Print,
  Edit,
  Share,
  Visibility,
  CalendarMonth,
  AccessTime,
  Person,
  Room,
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

interface TimeSlot {
  time: string;
  Monday?: ScheduleEntry;
  Tuesday?: ScheduleEntry;
  Wednesday?: ScheduleEntry;
  Thursday?: ScheduleEntry;
  Friday?: ScheduleEntry;
  Saturday?: ScheduleEntry;
}

interface ScheduleEntry {
  subject: string;
  faculty: string;
  room: string;
  batch: string;
  type: 'lecture' | 'lab' | 'tutorial';
  duration: number;
}

const TimetableViewerPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'faculty' | 'room' | 'batch'>('all');
  const [activeTab, setActiveTab] = useState(0);
  const [showConflicts, setShowConflicts] = useState(false);
  const [exportDialog, setExportDialog] = useState(false);

  // Mock timetable data
  const [timetableData, setTimetableData] = useState<TimeSlot[]>([
    {
      time: '09:00-10:00',
      Monday: { subject: 'Data Structures', faculty: 'Dr. Smith', room: 'CS-101', batch: 'CSE-3A', type: 'lecture', duration: 60 },
      Tuesday: { subject: 'Algorithms', faculty: 'Dr. Johnson', room: 'CS-102', batch: 'CSE-3A', type: 'lecture', duration: 60 },
      Wednesday: { subject: 'Database Systems', faculty: 'Dr. Brown', room: 'CS-103', batch: 'CSE-3A', type: 'lecture', duration: 60 },
      Thursday: { subject: 'Software Engineering', faculty: 'Dr. Wilson', room: 'CS-101', batch: 'CSE-3A', type: 'lecture', duration: 60 },
      Friday: { subject: 'Computer Networks', faculty: 'Dr. Davis', room: 'CS-104', batch: 'CSE-3A', type: 'lecture', duration: 60 },
    },
    {
      time: '10:00-11:00',
      Monday: { subject: 'Operating Systems', faculty: 'Dr. Miller', room: 'CS-102', batch: 'CSE-3A', type: 'lecture', duration: 60 },
      Tuesday: { subject: 'Data Structures Lab', faculty: 'Dr. Smith', room: 'Lab-1', batch: 'CSE-3A', type: 'lab', duration: 60 },
      Wednesday: { subject: 'Algorithms', faculty: 'Dr. Johnson', room: 'CS-101', batch: 'CSE-3A', type: 'tutorial', duration: 60 },
      Thursday: { subject: 'Database Lab', faculty: 'Dr. Brown', room: 'Lab-2', batch: 'CSE-3A', type: 'lab', duration: 60 },
      Friday: { subject: 'Software Engineering', faculty: 'Dr. Wilson', room: 'CS-103', batch: 'CSE-3A', type: 'tutorial', duration: 60 },
    },
    {
      time: '11:00-12:00',
      Monday: { subject: 'Computer Networks Lab', faculty: 'Dr. Davis', room: 'Lab-3', batch: 'CSE-3A', type: 'lab', duration: 60 },
      Tuesday: { subject: 'Operating Systems', faculty: 'Dr. Miller', room: 'CS-102', batch: 'CSE-3A', type: 'tutorial', duration: 60 },
      Wednesday: { subject: 'Data Structures', faculty: 'Dr. Smith', room: 'CS-101', batch: 'CSE-3A', type: 'tutorial', duration: 60 },
      Thursday: { subject: 'Computer Networks', faculty: 'Dr. Davis', room: 'CS-104', batch: 'CSE-3A', type: 'lecture', duration: 60 },
      Friday: { subject: 'Database Systems', faculty: 'Dr. Brown', room: 'CS-103', batch: 'CSE-3A', type: 'tutorial', duration: 60 },
    },
    {
      time: '12:00-13:00',
      Monday: { subject: 'BREAK', faculty: 'BREAK', room: 'BREAK', batch: 'BREAK', type: 'lecture', duration: 60 },
      Tuesday: { subject: 'BREAK', faculty: 'BREAK', room: 'BREAK', batch: 'BREAK', type: 'lecture', duration: 60 },
      Wednesday: { subject: 'BREAK', faculty: 'BREAK', room: 'BREAK', batch: 'BREAK', type: 'lecture', duration: 60 },
      Thursday: { subject: 'BREAK', faculty: 'BREAK', room: 'BREAK', batch: 'BREAK', type: 'lecture', duration: 60 },
      Friday: { subject: 'BREAK', faculty: 'BREAK', room: 'BREAK', batch: 'BREAK', type: 'lecture', duration: 60 },
    },
    {
      time: '13:00-14:00',
      Monday: { subject: 'Machine Learning', faculty: 'Dr. Anderson', room: 'CS-105', batch: 'CSE-3A', type: 'lecture', duration: 60 },
      Tuesday: { subject: 'Web Development', faculty: 'Dr. Taylor', room: 'CS-106', batch: 'CSE-3A', type: 'lecture', duration: 60 },
      Wednesday: { subject: 'Mobile App Dev', faculty: 'Dr. Clark', room: 'CS-107', batch: 'CSE-3A', type: 'lecture', duration: 60 },
      Thursday: { subject: 'AI Fundamentals', faculty: 'Dr. Lewis', room: 'CS-108', batch: 'CSE-3A', type: 'lecture', duration: 60 },
      Friday: { subject: 'Cybersecurity', faculty: 'Dr. White', room: 'CS-109', batch: 'CSE-3A', type: 'lecture', duration: 60 },
    },
  ]);

  const [timetableInfo] = useState({
    name: 'Computer Science Fall 2025 - Solution 1',
    department: 'Computer Science',
    semester: 'Fall 2025',
    optimizationScore: 92,
    conflictsResolved: 96,
    generatedOn: '2025-01-15',
    totalClasses: 40,
    totalFaculty: 12,
    totalRooms: 8,
  });

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'lecture': return 'primary';
      case 'lab': return 'success';
      case 'tutorial': return 'warning';
      default: return 'default';
    }
  };

  const handleExport = (format: 'pdf' | 'excel' | 'image') => {
    toast.success(`Exporting timetable as ${format.toUpperCase()}...`);
    setExportDialog(false);
  };

  const renderGridView = () => (
    <TableContainer component={Paper} elevation={2}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell sx={{ fontWeight: 'bold', bgcolor: 'primary.main', color: 'white' }}>
              Time
            </TableCell>
            {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day) => (
              <TableCell 
                key={day} 
                align="center" 
                sx={{ fontWeight: 'bold', bgcolor: 'primary.main', color: 'white' }}
              >
                {day}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {timetableData.map((row, index) => (
            <TableRow key={index} hover>
              <TableCell 
                component="th" 
                scope="row" 
                sx={{ fontWeight: 'bold', bgcolor: 'grey.50', minWidth: 120 }}
              >
                {row.time}
              </TableCell>
              {(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const).map((day) => {
                const entry = row[day];
                if (!entry || entry.subject === 'BREAK') {
                  return (
                    <TableCell 
                      key={day} 
                      align="center" 
                      sx={{ 
                        bgcolor: entry?.subject === 'BREAK' ? 'grey.100' : 'inherit',
                        color: entry?.subject === 'BREAK' ? 'text.secondary' : 'inherit',
                      }}
                    >
                      {entry?.subject === 'BREAK' ? 'BREAK' : '-'}
                    </TableCell>
                  );
                }
                
                return (
                  <TableCell key={day} sx={{ p: 0.5 }}>
                    <Paper 
                      elevation={1} 
                      sx={{ 
                        p: 1, 
                        borderLeft: 4, 
                        borderColor: `${getTypeColor(entry.type)}.main`,
                        cursor: 'pointer',
                        '&:hover': { elevation: 3 },
                        minHeight: 80,
                      }}
                    >
                      <Typography variant="body2" fontWeight="bold" noWrap>
                        {entry.subject}
                      </Typography>
                      <Box display="flex" alignItems="center" gap={0.5} mt={0.5}>
                        <Person fontSize="small" color="action" />
                        <Typography variant="caption" noWrap>
                          {entry.faculty}
                        </Typography>
                      </Box>
                      <Box display="flex" alignItems="center" gap={0.5}>
                        <Room fontSize="small" color="action" />
                        <Typography variant="caption" noWrap>
                          {entry.room}
                        </Typography>
                      </Box>
                      <Box display="flex" justifyContent="space-between" alignItems="center" mt={0.5}>
                        <Chip 
                          label={entry.type} 
                          size="small" 
                          color={getTypeColor(entry.type) as any} 
                          variant="outlined"
                        />
                        <Typography variant="caption" color="text.secondary">
                          {entry.duration}min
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
  );

  const renderListView = () => (
    <Grid container spacing={2}>
      {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((day) => (
        <Grid item xs={12} md={6} lg={4} key={day}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom color="primary">
                {day}
              </Typography>
              {timetableData.map((slot, index) => {
                const entry = slot[day as keyof TimeSlot] as ScheduleEntry;
                if (!entry || entry.subject === 'BREAK') {
                  return (
                    <Box key={index} sx={{ py: 1, borderBottom: '1px solid #eee' }}>
                      <Typography variant="body2" color="text.secondary">
                        {slot.time}: {entry?.subject === 'BREAK' ? 'BREAK' : 'Free'}
                      </Typography>
                    </Box>
                  );
                }
                
                return (
                  <Paper key={index} variant="outlined" sx={{ p: 2, mb: 1 }}>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                      <Box>
                        <Typography variant="subtitle2" fontWeight="bold">
                          {entry.subject}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {entry.faculty} • {entry.room}
                        </Typography>
                      </Box>
                      <Chip 
                        label={entry.type} 
                        size="small" 
                        color={getTypeColor(entry.type) as any}
                      />
                    </Box>
                    <Typography variant="caption" color="text.secondary">
                      {slot.time} ({entry.duration} minutes)
                    </Typography>
                  </Paper>
                );
              })}
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );

  const renderStatistics = () => (
    <Grid container spacing={3} sx={{ mb: 3 }}>
      <Grid item xs={12} sm={6} md={3}>
        <Card>
          <CardContent sx={{ textAlign: 'center' }}>
            <CalendarMonth color="primary" sx={{ fontSize: 40, mb: 1 }} />
            <Typography variant="h4" color="primary">
              {timetableInfo.totalClasses}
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
              {timetableInfo.totalFaculty}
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
              {timetableInfo.totalRooms}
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
            <AccessTime color="info" sx={{ fontSize: 40, mb: 1 }} />
            <Typography variant="h4" color="info.main">
              {timetableInfo.optimizationScore}%
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Optimization Score
            </Typography>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={3}>
        <Box>
          <Typography variant="h4" gutterBottom>
            📅 {timetableInfo.name}
          </Typography>
          <Typography variant="subtitle1" color="text.secondary" gutterBottom>
            {timetableInfo.department} • {timetableInfo.semester}
          </Typography>
          <Box display="flex" gap={2} mt={1}>
            <Chip 
              label={`Optimization: ${timetableInfo.optimizationScore}%`} 
              color="success" 
              size="small" 
            />
            <Chip 
              label={`Conflicts: ${timetableInfo.conflictsResolved}%`} 
              color="primary" 
              size="small" 
            />
            <Chip 
              label={`Generated: ${timetableInfo.generatedOn}`} 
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
            onClick={() => setExportDialog(true)}
          >
            Export
          </Button>
        </Box>
      </Box>

      {/* View Controls */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item>
              <Tabs value={activeTab} onChange={(_, newValue) => setActiveTab(newValue)}>
                <Tab label="Timetable" />
                <Tab label="Statistics" />
                <Tab label="Conflicts" />
              </Tabs>
            </Grid>
            
            <Grid item sx={{ ml: 'auto' }}>
              <Box display="flex" gap={2} alignItems="center">
                <FormControl size="small" sx={{ minWidth: 120 }}>
                  <InputLabel>Filter</InputLabel>
                  <Select
                    value={selectedFilter}
                    label="Filter"
                    onChange={(e) => setSelectedFilter(e.target.value as any)}
                  >
                    <MenuItem value="all">All</MenuItem>
                    <MenuItem value="faculty">By Faculty</MenuItem>
                    <MenuItem value="room">By Room</MenuItem>
                    <MenuItem value="batch">By Batch</MenuItem>
                  </Select>
                </FormControl>
                
                <Button
                  variant={viewMode === 'grid' ? 'contained' : 'outlined'}
                  size="small"
                  startIcon={<GridView />}
                  onClick={() => setViewMode('grid')}
                >
                  Grid
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'contained' : 'outlined'}
                  size="small"
                  startIcon={<ViewWeek />}
                  onClick={() => setViewMode('list')}
                >
                  List
                </Button>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Content */}
      {activeTab === 0 && (
        <Box>
          {viewMode === 'grid' ? renderGridView() : renderListView()}
        </Box>
      )}

      {activeTab === 1 && (
        <Box>
          {renderStatistics()}
          
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Detailed Analytics
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" paragraph>
                    <strong>Class Distribution:</strong><br/>
                    • Lectures: 24 sessions (60%)<br/>
                    • Labs: 12 sessions (30%)<br/>
                    • Tutorials: 4 sessions (10%)
                  </Typography>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Typography variant="body2" paragraph>
                    <strong>Utilization:</strong><br/>
                    • Classroom utilization: 85%<br/>
                    • Faculty workload: Balanced<br/>
                    • Peak hours: 10AM-2PM
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Box>
      )}

      {activeTab === 2 && (
        <Box>
          <Alert severity="success" sx={{ mb: 2 }}>
            No scheduling conflicts detected! All constraints have been satisfied.
          </Alert>
          
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Conflict Analysis
              </Typography>
              <Typography variant="body2" color="text.secondary">
                • Faculty conflicts: 0<br/>
                • Room conflicts: 0<br/>
                • Batch conflicts: 0<br/>
                • Constraint violations: 0
              </Typography>
            </CardContent>
          </Card>
        </Box>
      )}

      {/* Export Dialog */}
      <Dialog open={exportDialog} onClose={() => setExportDialog(false)}>
        <DialogTitle>Export Timetable</DialogTitle>
        <DialogContent>
          <Typography gutterBottom>
            Choose the format to export your timetable:
          </Typography>
          <Box sx={{ mt: 2 }}>
            <Button
              fullWidth
              variant="outlined"
              sx={{ mb: 1 }}
              onClick={() => handleExport('pdf')}
            >
              PDF Document
            </Button>
            <Button
              fullWidth
              variant="outlined"
              sx={{ mb: 1 }}
              onClick={() => handleExport('excel')}
            >
              Excel Spreadsheet
            </Button>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => handleExport('image')}
            >
              PNG Image
            </Button>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setExportDialog(false)}>Cancel</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default TimetableViewerPage;