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
  Alert,
} from '@mui/material';
import {
  Add,
  Edit,
  Delete,
  Visibility,
  Search,
  FilterList,
  GetApp,
  Room,
  Computer,
  Science,
  School,
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import { toast } from 'react-toastify';

interface Classroom {
  _id: string;
  name: string;
  capacity: number;
  type: 'lecture' | 'lab' | 'auditorium' | 'seminar';
  building: string;
  floor: number;
  equipment: string[];
  isActive: boolean;
  department?: string;
  createdAt: string;
}

const ClassroomManagementPage: React.FC = () => {
  const { user } = useAuth();
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [openDialog, setOpenDialog] = useState(false);
  const [editingClassroom, setEditingClassroom] = useState<Classroom | null>(null);
  const [formData, setFormData] = useState<{
    name: string;
    capacity: number;
    type: 'lecture' | 'lab' | 'auditorium' | 'seminar';
    building: string;
    floor: number;
    equipment: string[];
    isActive: boolean;
    department: string;
  }>({
    name: '',
    capacity: 0,
    type: 'lecture',
    building: '',
    floor: 1,
    equipment: [],
    isActive: true,
    department: '',
  });

  const equipmentOptions = [
    'Projector',
    'Whiteboard',
    'Smart Board',
    'Audio System',
    'Air Conditioning',
    'Computers',
    'Laboratory Equipment',
    'Video Conferencing',
    'WiFi',
    'Microphone'
  ];

  useEffect(() => {
    fetchClassrooms();
  }, []);

  const fetchClassrooms = async () => {
    try {
      setLoading(true);
      const response = await api.get('/classrooms');
      setClassrooms(response.data.data || response.data);
    } catch (error) {
      console.error('Error fetching classrooms:', error);
      toast.error('Failed to fetch classrooms');
      // Set some mock data for demonstration
      setClassrooms([
        {
          _id: '1',
          name: 'CS-101',
          capacity: 60,
          type: 'lecture',
          building: 'Computer Science Block',
          floor: 1,
          equipment: ['Projector', 'Whiteboard', 'Air Conditioning'],
          isActive: true,
          department: 'Computer Science',
          createdAt: new Date().toISOString(),
        },
        {
          _id: '2',
          name: 'Lab-1',
          capacity: 30,
          type: 'lab',
          building: 'Computer Science Block',
          floor: 2,
          equipment: ['Computers', 'Projector', 'Air Conditioning'],
          isActive: true,
          department: 'Computer Science',
          createdAt: new Date().toISOString(),
        },
        {
          _id: '3',
          name: 'Auditorium-A',
          capacity: 300,
          type: 'auditorium',
          building: 'Main Block',
          floor: 1,
          equipment: ['Audio System', 'Projector', 'Microphone', 'Air Conditioning'],
          isActive: true,
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (classroom?: Classroom) => {
    if (classroom) {
      setEditingClassroom(classroom);
      setFormData({
        name: classroom.name,
        capacity: classroom.capacity,
        type: classroom.type,
        building: classroom.building,
        floor: classroom.floor,
        equipment: classroom.equipment,
        isActive: classroom.isActive,
        department: classroom.department || '',
      });
    } else {
      setEditingClassroom(null);
      setFormData({
        name: '',
        capacity: 0,
        type: 'lecture',
        building: '',
        floor: 1,
        equipment: [],
        isActive: true,
        department: '',
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingClassroom(null);
  };

  const handleSave = async () => {
    try {
      if (editingClassroom) {
        await api.put(`/classrooms/${editingClassroom._id}`, formData);
        toast.success('Classroom updated successfully');
      } else {
        await api.post('/classrooms', formData);
        toast.success('Classroom created successfully');
      }
      
      fetchClassrooms();
      handleCloseDialog();
    } catch (error) {
      console.error('Error saving classroom:', error);
      toast.error('Failed to save classroom');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this classroom?')) {
      try {
        await api.delete(`/classrooms/${id}`);
        toast.success('Classroom deleted successfully');
        fetchClassrooms();
      } catch (error) {
        console.error('Error deleting classroom:', error);
        toast.error('Failed to delete classroom');
      }
    }
  };

  const filteredClassrooms = classrooms.filter(classroom => {
    const matchesSearch = classroom.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         classroom.building.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'all' || classroom.type === filterType;
    return matchesSearch && matchesType;
  });

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'lecture': return <School />;
      case 'lab': return <Computer />;
      case 'auditorium': return <Room />;
      case 'seminar': return <Science />;
      default: return <Room />;
    }
  };

  const getTypeColor = (type: string): "default" | "primary" | "secondary" | "error" | "info" | "success" | "warning" => {
    switch (type) {
      case 'lecture': return 'primary';
      case 'lab': return 'success';
      case 'auditorium': return 'warning';
      case 'seminar': return 'info';
      default: return 'default';
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <Typography>Loading classrooms...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" gutterBottom>
            🏫 Classroom Management
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Manage classrooms, laboratories, and auditoriums
          </Typography>
        </Box>
        
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => handleOpenDialog()}
        >
          Add Classroom
        </Button>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <School color="primary" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" color="primary">
                {classrooms.filter(c => c.type === 'lecture').length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Lecture Halls
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Computer color="success" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" color="success.main">
                {classrooms.filter(c => c.type === 'lab').length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Laboratories
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Room color="warning" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" color="warning.main">
                {classrooms.filter(c => c.type === 'auditorium').length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Auditoriums
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <Science color="info" sx={{ fontSize: 40, mb: 1 }} />
              <Typography variant="h4" color="info.main">
                {classrooms.reduce((sum, c) => sum + c.capacity, 0)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total Capacity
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
                placeholder="Search classrooms..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
                }}
              />
            </Grid>
            
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Filter by Type</InputLabel>
                <Select
                  value={filterType}
                  label="Filter by Type"
                  onChange={(e) => setFilterType(e.target.value)}
                >
                  <MenuItem value="all">All Types</MenuItem>
                  <MenuItem value="lecture">Lecture Halls</MenuItem>
                  <MenuItem value="lab">Laboratories</MenuItem>
                  <MenuItem value="auditorium">Auditoriums</MenuItem>
                  <MenuItem value="seminar">Seminar Rooms</MenuItem>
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

      {/* Classrooms Table */}
      <Card>
        <CardContent>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Name</TableCell>
                  <TableCell>Type</TableCell>
                  <TableCell>Capacity</TableCell>
                  <TableCell>Building</TableCell>
                  <TableCell>Floor</TableCell>
                  <TableCell>Equipment</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredClassrooms.map((classroom) => (
                  <TableRow key={classroom._id} hover>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1}>
                        {getTypeIcon(classroom.type)}
                        <Typography variant="body2" fontWeight="medium">
                          {classroom.name}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={classroom.type.toUpperCase()} 
                        color={getTypeColor(classroom.type)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>{classroom.capacity}</TableCell>
                    <TableCell>{classroom.building}</TableCell>
                    <TableCell>{classroom.floor}</TableCell>
                    <TableCell>
                      <Box display="flex" flexWrap="wrap" gap={0.5}>
                        {classroom.equipment.slice(0, 2).map((item) => (
                          <Chip key={item} label={item} size="small" variant="outlined" />
                        ))}
                        {classroom.equipment.length > 2 && (
                          <Chip 
                            label={`+${classroom.equipment.length - 2}`} 
                            size="small" 
                            variant="outlined" 
                          />
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={classroom.isActive ? 'Active' : 'Inactive'}
                        color={classroom.isActive ? 'success' : 'default'}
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
                          onClick={() => handleOpenDialog(classroom)}
                        >
                          <Edit />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton 
                          size="small" 
                          color="error"
                          onClick={() => handleDelete(classroom._id)}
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
          
          {filteredClassrooms.length === 0 && (
            <Box textAlign="center" py={4}>
              <Typography color="text.secondary">
                No classrooms found matching your criteria.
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
          {editingClassroom ? 'Edit Classroom' : 'Add New Classroom'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Classroom Name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., CS-101, Lab-A, Auditorium-1"
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Type</InputLabel>
                <Select
                  value={formData.type}
                  label="Type"
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                >
                  <MenuItem value="lecture">Lecture Hall</MenuItem>
                  <MenuItem value="lab">Laboratory</MenuItem>
                  <MenuItem value="auditorium">Auditorium</MenuItem>
                  <MenuItem value="seminar">Seminar Room</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Capacity"
                type="number"
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 0 })}
                inputProps={{ min: 1 }}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Building"
                value={formData.building}
                onChange={(e) => setFormData({ ...formData, building: e.target.value })}
                placeholder="e.g., Computer Science Block"
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Floor"
                type="number"
                value={formData.floor}
                onChange={(e) => setFormData({ ...formData, floor: parseInt(e.target.value) || 1 })}
                inputProps={{ min: 0 }}
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Department"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                placeholder="Optional - specific department"
              />
            </Grid>
            
            <Grid item xs={12}>
              <FormControl fullWidth>
                <InputLabel>Equipment</InputLabel>
                <Select
                  multiple
                  value={formData.equipment}
                  label="Equipment"
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    equipment: typeof e.target.value === 'string' ? [e.target.value] : e.target.value
                  })}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((value) => (
                        <Chip key={value} label={value} size="small" />
                      ))}
                    </Box>
                  )}
                >
                  {equipmentOptions.map((option) => (
                    <MenuItem key={option} value={option}>
                      {option}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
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
            disabled={!formData.name || !formData.building}
          >
            {editingClassroom ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ClassroomManagementPage;