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
  Paper,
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
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Visibility,
  Search,
  Email,
  Phone,
  Person,
  School,
  Work,
  Star,
  GetApp,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import { toast } from 'react-toastify';

interface Faculty {
  _id: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  employeeId: string;
  qualifications: string[];
  specializations: string[];
  experience: number;
  isActive: boolean;
  preferredSubjects: string[];
  maxHoursPerWeek: number;
  availability: {
    monday: string[];
    tuesday: string[];
    wednesday: string[];
    thursday: string[];
    friday: string[];
    saturday: string[];
  };
  createdAt: string;
}

const FacultyManagementPage: React.FC = () => {
  const { user } = useAuth();
  const [faculties, setFaculties] = useState<Faculty[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDepartment, setFilterDepartment] = useState<string>('all');
  const [openDialog, setOpenDialog] = useState(false);
  const [editingFaculty, setEditingFaculty] = useState<Faculty | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    department: '',
    designation: '',
    employeeId: '',
    qualifications: [] as string[],
    specializations: [] as string[],
    experience: 0,
    isActive: true,
    preferredSubjects: [] as string[],
    maxHoursPerWeek: 20,
    availability: {
      monday: [] as string[],
      tuesday: [] as string[],
      wednesday: [] as string[],
      thursday: [] as string[],
      friday: [] as string[],
      saturday: [] as string[],
    },
  });

  const departments = ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Mathematics', 'Physics', 'Chemistry'];
  const designations = ['Professor', 'Associate Professor', 'Assistant Professor', 'Lecturer', 'Senior Lecturer'];
  const qualificationOptions = ['PhD', 'M.Tech', 'M.Sc', 'B.Tech', 'B.Sc', 'MBA', 'ME'];
  const timeSlots = ['09:00-10:00', '10:00-11:00', '11:00-12:00', '12:00-13:00', '14:00-15:00', '15:00-16:00', '16:00-17:00'];

  useEffect(() => {
    fetchFaculties();
  }, []);

  const fetchFaculties = async () => {
    try {
      setLoading(true);
      const response = await api.get('/faculties');
      setFaculties(response.data.data || response.data);
    } catch (error) {
      console.error('Error fetching faculties:', error);
      toast.error('Failed to fetch faculties');
      // Set mock data for demonstration
      setFaculties([
        {
          _id: '1',
          name: 'Dr. John Smith',
          email: 'john.smith@university.edu',
          phone: '+1-555-0101',
          department: 'Computer Science',
          designation: 'Professor',
          employeeId: 'CS001',
          qualifications: ['PhD', 'M.Tech'],
          specializations: ['Machine Learning', 'Data Structures'],
          experience: 15,
          isActive: true,
          preferredSubjects: ['Data Structures', 'Algorithms'],
          maxHoursPerWeek: 20,
          availability: {
            monday: ['09:00-10:00', '10:00-11:00'],
            tuesday: ['09:00-10:00', '11:00-12:00'],
            wednesday: ['10:00-11:00', '14:00-15:00'],
            thursday: ['09:00-10:00', '15:00-16:00'],
            friday: ['11:00-12:00', '16:00-17:00'],
            saturday: [],
          },
          createdAt: new Date().toISOString(),
        },
        {
          _id: '2',
          name: 'Dr. Sarah Johnson',
          email: 'sarah.johnson@university.edu',
          phone: '+1-555-0102',
          department: 'Computer Science',
          designation: 'Associate Professor',
          employeeId: 'CS002',
          qualifications: ['PhD', 'M.Sc'],
          specializations: ['Database Systems', 'Software Engineering'],
          experience: 12,
          isActive: true,
          preferredSubjects: ['Database Systems', 'Software Engineering'],
          maxHoursPerWeek: 18,
          availability: {
            monday: ['10:00-11:00', '14:00-15:00'],
            tuesday: ['09:00-10:00', '15:00-16:00'],
            wednesday: ['11:00-12:00', '16:00-17:00'],
            thursday: ['10:00-11:00', '14:00-15:00'],
            friday: ['09:00-10:00', '15:00-16:00'],
            saturday: [],
          },
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (faculty?: Faculty) => {
    if (faculty) {
      setEditingFaculty(faculty);
      setFormData({
        name: faculty.name,
        email: faculty.email,
        phone: faculty.phone,
        department: faculty.department,
        designation: faculty.designation,
        employeeId: faculty.employeeId,
        qualifications: faculty.qualifications,
        specializations: faculty.specializations,
        experience: faculty.experience,
        isActive: faculty.isActive,
        preferredSubjects: faculty.preferredSubjects,
        maxHoursPerWeek: faculty.maxHoursPerWeek,
        availability: faculty.availability,
      });
    } else {
      setEditingFaculty(null);
      setFormData({
        name: '',
        email: '',
        phone: '',
        department: '',
        designation: '',
        employeeId: '',
        qualifications: [],
        specializations: [],
        experience: 0,
        isActive: true,
        preferredSubjects: [],
        maxHoursPerWeek: 20,
        availability: {
          monday: [],
          tuesday: [],
          wednesday: [],
          thursday: [],
          friday: [],
          saturday: [],
        },
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingFaculty(null);
  };

  const handleSave = async () => {
    try {
      if (editingFaculty) {
        await api.put(`/faculties/${editingFaculty._id}`, formData);
        toast.success('Faculty updated successfully');
      } else {
        await api.post('/faculties', formData);
        toast.success('Faculty created successfully');
      }
      
      fetchFaculties();
      handleCloseDialog();
    } catch (error) {
      console.error('Error saving faculty:', error);
      toast.error('Failed to save faculty');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this faculty member?')) {
      try {
        await api.delete(`/faculties/${id}`);
        toast.success('Faculty deleted successfully');
        fetchFaculties();
      } catch (error) {
        console.error('Error deleting faculty:', error);
        toast.error('Failed to delete faculty');
      }
    }
  };

  const filteredFaculties = faculties.filter(faculty => {
    const matchesSearch = faculty.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         faculty.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         faculty.employeeId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDepartment = filterDepartment === 'all' || faculty.department === filterDepartment;
    return matchesSearch && matchesDepartment;
  });

  const getExperienceColor = (years: number): "default" | "primary" | "secondary" | "error" | "info" | "success" | "warning" => {
    if (years >= 15) return 'success';
    if (years >= 10) return 'primary';
    if (years >= 5) return 'warning';
    return 'default';
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Typography>Loading faculty members...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" gutterBottom>
            👨‍🏫 Faculty Management
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Manage faculty members and their schedules
          </Typography>
        </Box>
        
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => handleOpenDialog()}
        >
          Add Faculty
        </Button>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Person color="primary" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" color="primary">
                {faculties.filter(f => f.isActive).length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Active Faculty
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <School color="success" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" color="success.main">
                {faculties.filter(f => f.designation === 'Professor').length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Professors
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Work color="warning" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" color="warning.main">
                {Math.round(faculties.reduce((sum, f) => sum + f.experience, 0) / faculties.length || 0)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Avg Experience
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Star color="info" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" color="info.main">
                {Math.round(faculties.reduce((sum, f) => sum + f.maxHoursPerWeek, 0) / faculties.length || 0)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Avg Hours/Week
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Search and Filter */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                placeholder="Search faculty members..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
                }}
              />
            </Grid>
            
            <Grid item xs={12} md={4}>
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

      {/* Faculty Table */}
      <Card>
        <CardContent>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Faculty</TableCell>
                  <TableCell>Department</TableCell>
                  <TableCell>Designation</TableCell>
                  <TableCell>Experience</TableCell>
                  <TableCell>Specializations</TableCell>
                  <TableCell>Max Hours</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredFaculties.map((faculty) => (
                  <TableRow key={faculty._id} hover>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={2}>
                        <Avatar sx={{ bgcolor: 'primary.main' }}>
                          {faculty.name.split(' ').map(n => n[0]).join('')}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {faculty.name}
                          </Typography>
                          <Box display="flex" alignItems="center" gap={1} mt={0.5}>
                            <Email fontSize="small" color="action" />
                            <Typography variant="caption" color="text.secondary">
                              {faculty.email}
                            </Typography>
                          </Box>
                          <Box display="flex" alignItems="center" gap={1}>
                            <Typography variant="caption" color="text.secondary">
                              ID: {faculty.employeeId}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>{faculty.department}</TableCell>
                    <TableCell>
                      <Chip 
                        label={faculty.designation} 
                        color="primary"
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={`${faculty.experience} years`}
                        color={getExperienceColor(faculty.experience)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Box display="flex" flexWrap="wrap" gap={0.5}>
                        {faculty.specializations.slice(0, 2).map((spec) => (
                          <Chip key={spec} label={spec} size="small" variant="outlined" />
                        ))}
                        {faculty.specializations.length > 2 && (
                          <Chip 
                            label={`+${faculty.specializations.length - 2}`} 
                            size="small" 
                            variant="outlined" 
                          />
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>{faculty.maxHoursPerWeek}h/week</TableCell>
                    <TableCell>
                      <Chip 
                        label={faculty.isActive ? 'Active' : 'Inactive'}
                        color={faculty.isActive ? 'success' : 'default'}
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
                          onClick={() => handleOpenDialog(faculty)}
                        >
                          <Edit />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton 
                          size="small" 
                          color="error"
                          onClick={() => handleDelete(faculty._id)}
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
          
          {filteredFaculties.length === 0 && (
            <Box textAlign="center" py={4}>
              <Typography color="text.secondary">
                No faculty members found matching your criteria.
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
          {editingFaculty ? 'Edit Faculty Member' : 'Add New Faculty Member'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Full Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Dr. John Smith"
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Employee ID"
                value={formData.employeeId}
                onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                placeholder="CS001"
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="john.smith@university.edu"
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+1-555-0101"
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
                <InputLabel>Designation</InputLabel>
                <Select
                  value={formData.designation}
                  label="Designation"
                  onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                >
                  {designations.map(des => (
                    <MenuItem key={des} value={des}>{des}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Experience (Years)"
                type="number"
                value={formData.experience}
                onChange={(e) => setFormData({ ...formData, experience: parseInt(e.target.value) || 0 })}
                inputProps={{ min: 0 }}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Max Hours Per Week"
                type="number"
                value={formData.maxHoursPerWeek}
                onChange={(e) => setFormData({ ...formData, maxHoursPerWeek: parseInt(e.target.value) || 20 })}
                inputProps={{ min: 1, max: 40 }}
              />
            </Grid>
            
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Qualifications</InputLabel>
                <Select
                  multiple
                  value={formData.qualifications}
                  label="Qualifications"
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    qualifications: typeof e.target.value === 'string' ? [e.target.value] : e.target.value
                  })}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((value) => (
                        <Chip key={value} label={value} size="small" />
                      ))}
                    </Box>
                  )}
                >
                  {qualificationOptions.map((qual) => (
                    <MenuItem key={qual} value={qual}>
                      {qual}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Specializations"
                value={formData.specializations.join(', ')}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  specializations: e.target.value.split(',').map(s => s.trim()).filter(s => s)
                })}
                placeholder="Machine Learning, Data Structures, Algorithms (comma-separated)"
                helperText="Enter specializations separated by commas"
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
            disabled={!formData.name || !formData.email || !formData.department}
          >
            {editingFaculty ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default FacultyManagementPage;