import React from 'react';
import { 
  Box, 
  Typography, 
  Grid, 
  Card, 
  CardContent, 
  CardHeader,
  Divider,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemIcon
} from '@mui/material';
import ClassIcon from '@mui/icons-material/Class';
import GroupIcon from '@mui/icons-material/Group';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import PeopleIcon from '@mui/icons-material/People';
import EventNoteIcon from '@mui/icons-material/EventNote';
import { useAuth } from '../contexts/AuthContext';

const DashboardPage: React.FC = () => {
  const { user } = useAuth();

  // Placeholder stats (replace with actual API calls later)
  const stats = {
    classrooms: 25,
    faculties: 45,
    subjects: 60,
    batches: 12,
    schedules: 8
  };

  // Recent activity (dummy data for now)
  const recentActivity = [
    { id: 1, action: 'Timetable Generated', user: 'John Doe', timestamp: '2023-12-01 14:30:45' },
    { id: 2, action: 'New Classroom Added', user: 'Jane Smith', timestamp: '2023-12-01 10:15:20' },
    { id: 3, action: 'Faculty Updated', user: 'Mike Johnson', timestamp: '2023-11-30 16:45:12' },
    { id: 4, action: 'Schedule Approved', user: 'Sarah Williams', timestamp: '2023-11-30 09:22:38' },
  ];

  return (
    <Box sx={{ flexGrow: 1 }}>
      <Typography variant="h4" gutterBottom component="div" sx={{ mb: 4 }}>
        Welcome, {user?.name || 'User'}!
      </Typography>

      {/* Stats Overview */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={4} lg={2.4}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <ClassIcon color="primary" sx={{ fontSize: 40 }} />
              <Typography variant="h5" component="div" sx={{ mt: 1 }}>
                {stats.classrooms}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Classrooms
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={4} lg={2.4}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <GroupIcon color="primary" sx={{ fontSize: 40 }} />
              <Typography variant="h5" component="div" sx={{ mt: 1 }}>
                {stats.faculties}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Faculty Members
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={4} lg={2.4}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <MenuBookIcon color="primary" sx={{ fontSize: 40 }} />
              <Typography variant="h5" component="div" sx={{ mt: 1 }}>
                {stats.subjects}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Subjects
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={4} lg={2.4}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <PeopleIcon color="primary" sx={{ fontSize: 40 }} />
              <Typography variant="h5" component="div" sx={{ mt: 1 }}>
                {stats.batches}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Batches
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} sm={6} md={4} lg={2.4}>
          <Card>
            <CardContent sx={{ textAlign: 'center' }}>
              <EventNoteIcon color="primary" sx={{ fontSize: 40 }} />
              <Typography variant="h5" component="div" sx={{ mt: 1 }}>
                {stats.schedules}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Schedules
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Dashboard Content */}
      <Grid container spacing={3}>
        {/* Quick Actions */}
        <Grid item xs={12} md={6} lg={4}>
          <Card sx={{ height: '100%' }}>
            <CardHeader title="Quick Actions" />
            <Divider />
            <CardContent>
              <List>
                <ListItem button component="a" href="/timetable/generate">
                  <ListItemIcon>
                    <EventNoteIcon color="secondary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Generate New Timetable" 
                    secondary="Create a new schedule based on constraints" 
                  />
                </ListItem>
                <ListItem button component="a" href="/classrooms/new">
                  <ListItemIcon>
                    <ClassIcon color="secondary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Add Classroom" 
                    secondary="Register a new classroom" 
                  />
                </ListItem>
                <ListItem button component="a" href="/faculties/new">
                  <ListItemIcon>
                    <GroupIcon color="secondary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Add Faculty" 
                    secondary="Register a new faculty member" 
                  />
                </ListItem>
                <ListItem button component="a" href="/subjects/new">
                  <ListItemIcon>
                    <MenuBookIcon color="secondary" />
                  </ListItemIcon>
                  <ListItemText 
                    primary="Add Subject" 
                    secondary="Create a new subject" 
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Recent Activity */}
        <Grid item xs={12} md={6} lg={4}>
          <Card sx={{ height: '100%' }}>
            <CardHeader title="Recent Activity" />
            <Divider />
            <CardContent>
              <List>
                {recentActivity.map((activity) => (
                  <ListItem key={activity.id}>
                    <ListItemText
                      primary={activity.action}
                      secondary={`by ${activity.user} • ${activity.timestamp}`}
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
        
        {/* System Status */}
        <Grid item xs={12} md={6} lg={4}>
          <Card sx={{ height: '100%' }}>
            <CardHeader title="System Status" />
            <Divider />
            <CardContent>
              <Paper variant="outlined" sx={{ p: 2, mb: 2, bgcolor: 'success.light' }}>
                <Typography variant="subtitle1">Database: Online</Typography>
                <Typography variant="body2">Last sync: 5 minutes ago</Typography>
              </Paper>
              
              <Paper variant="outlined" sx={{ p: 2, mb: 2, bgcolor: 'success.light' }}>
                <Typography variant="subtitle1">Timetable Engine: Active</Typography>
                <Typography variant="body2">Ready to generate schedules</Typography>
              </Paper>
              
              <Paper variant="outlined" sx={{ p: 2, bgcolor: 'success.light' }}>
                <Typography variant="subtitle1">API Services: Operational</Typography>
                <Typography variant="body2">All endpoints responding</Typography>
              </Paper>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default DashboardPage;