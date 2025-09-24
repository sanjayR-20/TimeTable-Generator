import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Visibility,
  Search,
  Book,
  Science,
  Computer,
  School,
  GetApp,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import { toast } from 'react-toastify';

interface Subject {
  _id: string;
  name: string;
  code: string;
  credits: number;
  type: 'theory' | 'lab' | 'project';
  department: string;
  semester: number;
  hoursPerWeek: number;
  prerequisites: string[];
  description: string;
  isActive: boolean;
  createdAt: string;
}

const SubjectManagementPage: React.FC = () => {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDepartment, setFilterDepartment] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [openDialog, setOpenDialog] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [formData, setFormData] = useState<{
    name: string;
    code: string;
    credits: number;
    type: 'theory' | 'lab' | 'project';
    department: string;
    semester: number;
    hoursPerWeek: number;
    prerequisites: string[];
    description: string;
    isActive: boolean;
  }>({
    name: '',
    code: '',
    credits: 3,
    type: 'theory',
    department: '',
    semester: 1,
    hoursPerWeek: 4,
    prerequisites: [],
    description: '',
    isActive: true,
  });

  const departments = ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Mathematics', 'Physics', 'Chemistry'];
  const semesters = [1, 2, 3, 4, 5, 6, 7, 8];
  const creditOptions = [1, 2, 3, 4, 5, 6];

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      setLoading(true);
      const response = await api.get('/subjects');
      setSubjects(response.data.data || response.data);
    } catch (error) {
      console.error('Error fetching subjects:', error);
      toast.error('Failed to fetch subjects');
      // Set mock data for demonstration
      setSubjects([
        {
          _id: '1',
          name: 'Data Structures and Algorithms',
          code: 'CS301',
          credits: 4,
          type: 'theory',
          department: 'Computer Science',
          semester: 3,
          hoursPerWeek: 4,
          prerequisites: ['CS201', 'CS202'],
          description: 'Introduction to fundamental data structures and algorithms',
          isActive: true,
          createdAt: new Date().toISOString(),
        },
        {
          _id: '2',
          name: 'Database Systems Lab',
          code: 'CS302L',
          credits: 2,
          type: 'lab',
          department: 'Computer Science',
          semester: 3,
          hoursPerWeek: 3,
          prerequisites: ['CS301'],
          description: 'Practical implementation of database concepts',
          isActive: true,
          createdAt: new Date().toISOString(),
        },
        {
          _id: '3',
          name: 'Operating Systems',
          code: 'CS401',
          credits: 4,
          type: 'theory',
          department: 'Computer Science',
          semester: 4,
          hoursPerWeek: 4,
          prerequisites: ['CS301'],
          description: 'Concepts of operating systems and system programming',
          isActive: true,
          createdAt: new Date().toISOString(),
        },
        {
          _id: '4',
          name: 'Software Engineering Project',
          code: 'CS501P',
          credits: 6,
          type: 'project',
          department: 'Computer Science',
          semester: 5,
          hoursPerWeek: 6,
          prerequisites: ['CS401', 'CS402'],
          description: 'Capstone project for software engineering',
          isActive: true,
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (subject?: Subject) => {
    if (subject) {
      setEditingSubject(subject);
      setFormData({
        name: subject.name,
        code: subject.code,
        credits: subject.credits,
        type: subject.type,
        department: subject.department,
        semester: subject.semester,
        hoursPerWeek: subject.hoursPerWeek,
        prerequisites: subject.prerequisites,
        description: subject.description,
        isActive: subject.isActive,
      });
    } else {
      setEditingSubject(null);
      setFormData({
        name: '',
        code: '',
        credits: 3,
        type: 'theory',
        department: '',
        semester: 1,
        hoursPerWeek: 4,
        prerequisites: [],
        description: '',
        isActive: true,
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingSubject(null);
  };

  const handleSave = async () => {
    try {
      if (editingSubject) {
        await api.put(`/subjects/${editingSubject._id}`, formData);
        toast.success('Subject updated successfully');
      } else {
        await api.post('/subjects', formData);
        toast.success('Subject created successfully');
      }
      
      fetchSubjects();
      handleCloseDialog();
    } catch (error) {
      console.error('Error saving subject:', error);
      toast.error('Failed to save subject');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this subject?')) {
      try {
        await api.delete(`/subjects/${id}`);
        toast.success('Subject deleted successfully');
        fetchSubjects();
      } catch (error) {
        console.error('Error deleting subject:', error);
        toast.error('Failed to delete subject');
      }
    }
  };

  const filteredSubjects = subjects.filter(subject => {
    const matchesSearch = subject.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         subject.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDepartment = filterDepartment === 'all' || subject.department === filterDepartment;
    const matchesType = filterType === 'all' || subject.type === filterType;
    return matchesSearch && matchesDepartment && matchesType;
  });

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'theory': return <Book />;
      case 'lab': return <Computer />;
      case 'project': return <Science />;
      default: return <School />;
    }
  };

  const getTypeColor = (type: string): "default" | "primary" | "secondary" | "error" | "info" | "success" | "warning" => {
    switch (type) {
      case 'theory': return 'primary';
      case 'lab': return 'success';
      case 'project': return 'warning';
      default: return 'default';
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Typography>Loading subjects...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" gutterBottom>
            📚 Subject Management
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Manage subjects, courses, and academic content
          </Typography>
        </Box>
        
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => handleOpenDialog()}
        >
          Add Subject
        </Button>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Book color="primary" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" color="primary">
                {subjects.filter(s => s.type === 'theory').length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Theory Subjects
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Computer color="success" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" color="success.main">
                {subjects.filter(s => s.type === 'lab').length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Lab Subjects
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Science color="warning" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" color="warning.main">
                {subjects.filter(s => s.type === 'project').length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Project Subjects
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <School color="info" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" color="info.main">
                {subjects.reduce((sum, s) => sum + s.credits, 0)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Credits
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Search and Filter */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder="Search subjects..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
                }}
              />
            </Grid>
            
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Filter by Department</InputLabel>
                <Select
                  value={filterDepartment}
                  label="Filter by Department"
                  onChange={(e) => setFilterDepartment(e.target.value)}
                >
                  <MenuItem value="all">All Departments</MenuItem>
                  {departments.map(dept => (
                    <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Filter by Type</InputLabel>
                <Select
                  value={filterType}
                  label="Filter by Type"
                  onChange={(e) => setFilterType(e.target.value)}
                >
                  <MenuItem value="all">All Types</MenuItem>
                  <MenuItem value="theory">Theory</MenuItem>
                  <MenuItem value="lab">Laboratory</MenuItem>
                  <MenuItem value="project">Project</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={2}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={<GetApp />}
              >
                Export
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Subjects Table */}
      <Card>
        <CardContent>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Subject</TableCell>
                  <TableCell>Department</TableCell>
                  <TableCell>Semester</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Credits</TableCell>
                  <TableCell>Hours/Week</TableCell>
                  <TableCell>Prerequisites</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredSubjects.map((subject) => (
                  <TableRow key={subject._id} hover>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1}>
                        {getTypeIcon(subject.type)}
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {subject.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {subject.code}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>{subject.department}</TableCell>
                    <TableCell>
                      <Chip 
                        label={`Sem ${subject.semester}`} 
                        color="info"
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={subject.type.toUpperCase()} 
                        color={getTypeColor(subject.type)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>{subject.credits}</TableCell>
                    <TableCell>{subject.hoursPerWeek}h</TableCell>
                    <TableCell>
                      {subject.prerequisites.length > 0 ? (
                        <Box display="flex" flexWrap="wrap" gap={0.5}>
                          {subject.prerequisites.slice(0, 2).map((prereq) => (
                            <Chip key={prereq} label={prereq} size="small" variant="outlined" />
                          ))}
                          {subject.prerequisites.length > 2 && (
                            <Chip 
                              label={`+${subject.prerequisites.length - 2}`} 
                              size="small" 
                              variant="outlined" 
                            />
                          )}
                        </Box>
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          None
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={subject.isActive ? 'Active' : 'Inactive'}
                        color={subject.isActive ? 'success' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Tooltip title="View Details">
                        <IconButton size="small">
                          <Visibility />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit">
                        <IconButton 
                          size="small" 
                          onClick={() => handleOpenDialog(subject)}
                        >
                          <Edit />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton 
                          size="small" 
                          color="error"
                          onClick={() => handleDelete(subject._id)}
                        >
                          <Delete />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          
          {filteredSubjects.length === 0 && (
            <Box textAlign="center" py={4}>
              <Typography color="text.secondary">
                No subjects found matching your criteria.
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog 
        open={openDialog} 
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          {editingSubject ? 'Edit Subject' : 'Add New Subject'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={8}>
              <TextField
                fullWidth
                label="Subject Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Data Structures and Algorithms"
              />
            </Grid>
            
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Subject Code"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                placeholder="CS301"
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Department</InputLabel>
                <Select
                  value={formData.department}
                  label="Department"
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                >
                  {departments.map(dept => (
                    <MenuItem key={dept} value={dept}>{dept}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Type</InputLabel>
                <Select
                  value={formData.type}
                  label="Type"
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                >
                  <MenuItem value="theory">Theory</MenuItem>
                  <MenuItem value="lab">Laboratory</MenuItem>
                  <MenuItem value="project">Project</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Semester</InputLabel>
                <Select
                  value={formData.semester}
                  label="Semester"
                  onChange={(e) => setFormData({ ...formData, semester: e.target.value as number })}
                >
                  {semesters.map(sem => (
                    <MenuItem key={sem} value={sem}>Semester {sem}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Credits</InputLabel>
                <Select
                  value={formData.credits}
                  label="Credits"
                  onChange={(e) => setFormData({ ...formData, credits: e.target.value as number })}
                >
                  {creditOptions.map(credit => (
                    <MenuItem key={credit} value={credit}>{credit} Credits</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Hours per Week"
                type="number"
                value={formData.hoursPerWeek}
                onChange={(e) => setFormData({ ...formData, hoursPerWeek: parseInt(e.target.value) || 1 })}
                inputProps={{ min: 1, max: 20 }}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Prerequisites"
                value={formData.prerequisites.join(', ')}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  prerequisites: e.target.value.split(',').map(s => s.trim()).filter(s => s)
                })}
                placeholder="CS201, CS202 (comma-separated subject codes)"
                helperText="Enter prerequisite subject codes separated by commas"
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Brief description of the subject content and objectives"
              />
            </Grid>
          </Grid>
        </DialogContent>
        
        <DialogActions>
          <Button onClick={handleCloseDialog}>
            Cancel
          </Button>
          <Button 
            variant="contained" 
            onClick={handleSave}
            disabled={!formData.name || !formData.code || !formData.department}
          >
            {editingSubject ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SubjectManagementPage;