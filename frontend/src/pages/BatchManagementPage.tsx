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
  Avatar,
  AvatarGroup,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Visibility,
  Search,
  Group,
  School,
  CalendarToday,
  Person,
  GetApp,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import { toast } from 'react-toastify';

interface Batch {
  _id: string;
  name: string;
  department: string;
  year: number;
  semester: number;
  academicYear: string;
  section: string;
  strength: number;
  subjects: string[];
  classCoordinator?: string;
  isActive: boolean;
  startDate: string;
  endDate: string;
  createdAt: string;
}

const BatchManagementPage: React.FC = () => {
  const { user } = useAuth();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDepartment, setFilterDepartment] = useState<string>('all');
  const [filterYear, setFilterYear] = useState<string>('all');
  const [openDialog, setOpenDialog] = useState(false);
  const [editingBatch, setEditingBatch] = useState<Batch | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    department: '',
    year: 1,
    semester: 1,
    academicYear: '',
    section: 'A',
    strength: 60,
    subjects: [] as string[],
    classCoordinator: '',
    isActive: true,
    startDate: '',
    endDate: '',
  });

  const departments = ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Mathematics', 'Physics', 'Chemistry'];
  const years = [1, 2, 3, 4];
  const semesters = [1, 2, 3, 4, 5, 6, 7, 8];
  const sections = ['A', 'B', 'C', 'D'];
  const currentYear = new Date().getFullYear();
  const academicYears = [
    `${currentYear}-${currentYear + 1}`,
    `${currentYear - 1}-${currentYear}`,
    `${currentYear + 1}-${currentYear + 2}`,
  ];

  useEffect(() => {
    fetchBatches();
  }, []);

  const fetchBatches = async () => {
    try {
      setLoading(true);
      const response = await api.get('/batches');
      setBatches(response.data.data || response.data);
    } catch (error) {
      console.error('Error fetching batches:', error);
      toast.error('Failed to fetch batches');
      // Set mock data for demonstration
      setBatches([
        {
          _id: '1',
          name: 'CSE-3A',
          department: 'Computer Science',
          year: 3,
          semester: 5,
          academicYear: '2024-2025',
          section: 'A',
          strength: 58,
          subjects: ['CS301', 'CS302', 'CS303', 'CS304', 'CS305'],
          classCoordinator: 'Dr. John Smith',
          isActive: true,
          startDate: '2024-08-15',
          endDate: '2024-12-15',
          createdAt: new Date().toISOString(),
        },
        {
          _id: '2',
          name: 'CSE-3B',
          department: 'Computer Science',
          year: 3,
          semester: 5,
          academicYear: '2024-2025',
          section: 'B',
          strength: 55,
          subjects: ['CS301', 'CS302', 'CS303', 'CS304', 'CS305'],
          classCoordinator: 'Dr. Sarah Johnson',
          isActive: true,
          startDate: '2024-08-15',
          endDate: '2024-12-15',
          createdAt: new Date().toISOString(),
        },
        {
          _id: '3',
          name: 'CSE-4A',
          department: 'Computer Science',
          year: 4,
          semester: 7,
          academicYear: '2024-2025',
          section: 'A',
          strength: 52,
          subjects: ['CS401', 'CS402', 'CS403', 'CS404'],
          classCoordinator: 'Dr. Mike Brown',
          isActive: true,
          startDate: '2024-08-15',
          endDate: '2024-12-15',
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (batch?: Batch) => {
    if (batch) {
      setEditingBatch(batch);
      setFormData({
        name: batch.name,
        department: batch.department,
        year: batch.year,
        semester: batch.semester,
        academicYear: batch.academicYear,
        section: batch.section,
        strength: batch.strength,
        subjects: batch.subjects,
        classCoordinator: batch.classCoordinator || '',
        isActive: batch.isActive,
        startDate: batch.startDate,
        endDate: batch.endDate,
      });
    } else {
      setEditingBatch(null);
      setFormData({
        name: '',
        department: '',
        year: 1,
        semester: 1,
        academicYear: academicYears[0],
        section: 'A',
        strength: 60,
        subjects: [],
        classCoordinator: '',
        isActive: true,
        startDate: '',
        endDate: '',
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingBatch(null);
  };

  const handleSave = async () => {
    try {
      // Auto-generate batch name if not provided
      const batchName = formData.name || `${formData.department.substring(0, 3).toUpperCase()}-${formData.year}${formData.section}`;
      const dataToSave = { ...formData, name: batchName };
      
      if (editingBatch) {
        await api.put(`/batches/${editingBatch._id}`, dataToSave);
        toast.success('Batch updated successfully');
      } else {
        await api.post('/batches', dataToSave);
        toast.success('Batch created successfully');
      }
      
      fetchBatches();
      handleCloseDialog();
    } catch (error) {
      console.error('Error saving batch:', error);
      toast.error('Failed to save batch');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this batch?')) {
      try {
        await api.delete(`/batches/${id}`);
        toast.success('Batch deleted successfully');
        fetchBatches();
      } catch (error) {
        console.error('Error deleting batch:', error);
        toast.error('Failed to delete batch');
      }
    }
  };

  const filteredBatches = batches.filter(batch => {
    const matchesSearch = batch.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         batch.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         batch.academicYear.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDepartment = filterDepartment === 'all' || batch.department === filterDepartment;
    const matchesYear = filterYear === 'all' || batch.year.toString() === filterYear;
    return matchesSearch && matchesDepartment && matchesYear;
  });

  const getYearColor = (year: number): "default" | "primary" | "secondary" | "error" | "info" | "success" | "warning" => {
    switch (year) {
      case 1: return 'success';
      case 2: return 'info';
      case 3: return 'warning';
      case 4: return 'error';
      default: return 'default';
    }
  };

  const getSemesterBadge = (semester: number) => {
    const semesterColors: Record<number, "default" | "primary" | "secondary" | "error" | "info" | "success" | "warning"> = {
      1: 'success', 2: 'success',
      3: 'info', 4: 'info',
      5: 'warning', 6: 'warning',
      7: 'error', 8: 'error'
    };
    return semesterColors[semester] || 'default';
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Typography>Loading batches...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" gutterBottom>
            👥 Batch Management
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Manage student batches and class sections
          </Typography>
        </Box>
        
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => handleOpenDialog()}
        >
          Add Batch
        </Button>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Group color="primary" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" color="primary">
                {batches.filter(b => b.isActive).length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Active Batches
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Person color="success" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" color="success.main">
                {batches.reduce((sum, b) => sum + b.strength, 0)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Students
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <School color="warning" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" color="warning.main">
                {departments.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Departments
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <CalendarToday color="info" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" color="info.main">
                {Math.round(batches.reduce((sum, b) => sum + b.strength, 0) / batches.length || 0)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Avg Batch Size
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
                placeholder="Search batches..."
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
                <InputLabel>Filter by Year</InputLabel>
                <Select
                  value={filterYear}
                  label="Filter by Year"
                  onChange={(e) => setFilterYear(e.target.value)}
                >
                  <MenuItem value="all">All Years</MenuItem>
                  {years.map(year => (
                    <MenuItem key={year} value={year.toString()}>Year {year}</MenuItem>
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

      {/* Batches Table */}
      <Card>
        <CardContent>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Batch</TableCell>
                  <TableCell>Department</TableCell>
                  <TableCell>Year</TableCell>
                  <TableCell>Semester</TableCell>
                  <TableCell>Academic Year</TableCell>
                  <TableCell>Strength</TableCell>
                  <TableCell>Subjects</TableCell>
                  <TableCell>Coordinator</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredBatches.map((batch) => (
                  <TableRow key={batch._id} hover>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
                          {batch.section}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" fontWeight="medium">
                            {batch.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Section {batch.section}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>{batch.department}</TableCell>
                    <TableCell>
                      <Chip 
                        label={`Year ${batch.year}`} 
                        color={getYearColor(batch.year)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={`Sem ${batch.semester}`} 
                        color={getSemesterBadge(batch.semester)}
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>{batch.academicYear}</TableCell>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Person fontSize="small" color="action" />
                        <Typography variant="body2">
                          {batch.strength}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Typography variant="body2">
                          {batch.subjects.length} subjects
                        </Typography>
                        {batch.subjects.length > 0 && (
                          <AvatarGroup max={3} sx={{ '& .MuiAvatar-root': { width: 24, height: 24, fontSize: '0.75rem' } }}>
                            {batch.subjects.slice(0, 3).map((subject, index) => (
                              <Avatar key={index} sx={{ bgcolor: 'secondary.main' }}>
                                {subject.substring(0, 2)}
                              </Avatar>
                            ))}
                          </AvatarGroup>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      {batch.classCoordinator ? (
                        <Typography variant="body2" noWrap>
                          {batch.classCoordinator}
                        </Typography>
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          Not assigned
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={batch.isActive ? 'Active' : 'Inactive'}
                        color={batch.isActive ? 'success' : 'default'}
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
                          onClick={() => handleOpenDialog(batch)}
                        >
                          <Edit />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton 
                          size="small" 
                          color="error"
                          onClick={() => handleDelete(batch._id)}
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
          
          {filteredBatches.length === 0 && (
            <Box textAlign="center" py={4}>
              <Typography color="text.secondary">
                No batches found matching your criteria.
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
          {editingBatch ? 'Edit Batch' : 'Add New Batch'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Batch Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="CSE-3A (auto-generated if empty)"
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
            
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Year</InputLabel>
                <Select
                  value={formData.year}
                  label="Year"
                  onChange={(e) => setFormData({ ...formData, year: e.target.value as number })}
                >
                  {years.map(year => (
                    <MenuItem key={year} value={year}>Year {year}</MenuItem>
                  ))}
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
                <InputLabel>Section</InputLabel>
                <Select
                  value={formData.section}
                  label="Section"
                  onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                >
                  {sections.map(section => (
                    <MenuItem key={section} value={section}>Section {section}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Academic Year</InputLabel>
                <Select
                  value={formData.academicYear}
                  label="Academic Year"
                  onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                >
                  {academicYears.map(year => (
                    <MenuItem key={year} value={year}>{year}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Batch Strength"
                type="number"
                value={formData.strength}
                onChange={(e) => setFormData({ ...formData, strength: parseInt(e.target.value) || 0 })}
                inputProps={{ min: 1, max: 100 }}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Start Date"
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="End Date"
                type="date"
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Class Coordinator"
                value={formData.classCoordinator}
                onChange={(e) => setFormData({ ...formData, classCoordinator: e.target.value })}
                placeholder="Dr. John Smith"
              />
            </Grid>
            
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Subjects"
                value={formData.subjects.join(', ')}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  subjects: e.target.value.split(',').map(s => s.trim()).filter(s => s)
                })}
                placeholder="CS301, CS302, CS303 (comma-separated subject codes)"
                helperText="Enter subject codes separated by commas"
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
            disabled={!formData.department || !formData.academicYear}
          >
            {editingBatch ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default BatchManagementPage;