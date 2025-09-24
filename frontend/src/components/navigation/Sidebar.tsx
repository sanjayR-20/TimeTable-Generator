import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Toolbar,
  IconButton,
  useMediaQuery,
  useTheme,
  Collapse,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import ClassIcon from '@mui/icons-material/Class';
import GroupIcon from '@mui/icons-material/Group';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import PeopleIcon from '@mui/icons-material/People';
import EventNoteIcon from '@mui/icons-material/EventNote';
import ScheduleIcon from '@mui/icons-material/Schedule';
import CompareIcon from '@mui/icons-material/Compare';
import PersonIcon from '@mui/icons-material/Person';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import { useAuth } from '../../contexts/AuthContext';

// Sidebar width
const drawerWidth = 240;

interface NavItem {
  text: string;
  icon: JSX.Element;
  path: string;
  allowedRoles?: string[];
  subItems?: NavItem[];
}

const Sidebar: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openSubMenu, setOpenSubMenu] = useState<string | null>(null);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleSubMenuToggle = (text: string) => {
    setOpenSubMenu(openSubMenu === text ? null : text);
  };

  // Navigation items
  const navItems: NavItem[] = [
    {
      text: 'Dashboard',
      icon: <DashboardIcon />,
      path: '/dashboard',
    },
    {
      text: 'Timetable',
      icon: <ScheduleIcon />,
      path: '/timetable',
      subItems: [
        {
          text: 'Generate',
          icon: <ScheduleIcon />,
          path: '/timetable/generate',
          allowedRoles: ['admin', 'scheduler'],
        },
        {
          text: 'View',
          icon: <ScheduleIcon />,
          path: '/timetable/view',
        },
        {
          text: 'Compare',
          icon: <CompareIcon />,
          path: '/timetable/compare',
        },
      ],
    },
    {
      text: 'Management',
      icon: <EventNoteIcon />,
      path: '/management',
      allowedRoles: ['admin', 'scheduler'],
      subItems: [
        {
          text: 'Classrooms',
          icon: <ClassIcon />,
          path: '/management/classrooms',
        },
        {
          text: 'Faculty',
          icon: <GroupIcon />,
          path: '/management/faculty',
        },
        {
          text: 'Subjects',
          icon: <MenuBookIcon />,
          path: '/management/subjects',
        },
        {
          text: 'Batches',
          icon: <PeopleIcon />,
          path: '/management/batches',
        },
      ],
    },
    {
      text: 'Schedules',
      icon: <EventNoteIcon />,
      path: '/schedules',
    },
    {
      text: 'Profile',
      icon: <PersonIcon />,
      path: '/profile',
    },
  ];

  // Check if the current location matches a nav item
  const isActive = (path: string) => {
    return location.pathname.startsWith(path);
  };

  // Filter nav items based on user role
  const filteredNavItems = navItems.filter((item) => {
    if (!item.allowedRoles) return true;
    if (!user) return false;
    return item.allowedRoles.includes(user.role);
  }).map((item) => ({
    ...item,
    subItems: item.subItems?.filter((subItem) => {
      if (!subItem.allowedRoles) return true;
      if (!user) return false;
      return subItem.allowedRoles.includes(user.role);
    }),
  }));

  const drawer = (
    <>
      <Toolbar sx={{ display: 'flex', justifyContent: 'flex-end' }}>
        {isMobile && (
          <IconButton onClick={handleDrawerToggle}>
            <ChevronLeftIcon />
          </IconButton>
        )}
      </Toolbar>
      <Divider />
      <List>
        {filteredNavItems.map((item) => (
          <React.Fragment key={item.text}>
            {item.subItems ? (
              <>
                <ListItem disablePadding>
                  <ListItemButton
                    onClick={() => handleSubMenuToggle(item.text)}
                    selected={isActive(item.path)}
                  >
                    <ListItemIcon>{item.icon}</ListItemIcon>
                    <ListItemText primary={item.text} />
                    {openSubMenu === item.text ? <ExpandLess /> : <ExpandMore />}
                  </ListItemButton>
                </ListItem>
                <Collapse
                  in={openSubMenu === item.text}
                  timeout="auto"
                  unmountOnExit
                >
                  <List component="div" disablePadding>
                    {item.subItems.map((subItem) => (
                      <ListItem key={subItem.text} disablePadding>
                        <ListItemButton
                          component={Link}
                          to={subItem.path}
                          selected={isActive(subItem.path)}
                          onClick={isMobile ? handleDrawerToggle : undefined}
                          sx={{ pl: 4 }}
                        >
                          <ListItemIcon>{subItem.icon}</ListItemIcon>
                          <ListItemText primary={subItem.text} />
                        </ListItemButton>
                      </ListItem>
                    ))}
                  </List>
                </Collapse>
              </>
            ) : (
              <ListItem disablePadding>
                <ListItemButton
                  component={Link}
                  to={item.path}
                  selected={isActive(item.path)}
                  onClick={isMobile ? handleDrawerToggle : undefined}
                >
                  <ListItemIcon>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.text} />
                </ListItemButton>
              </ListItem>
            )}
          </React.Fragment>
        ))}
      </List>
    </>
  );

  return (
    <>
      {/* Mobile drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{
          keepMounted: true, // Better open performance on mobile
        }}
        sx={{
          display: { xs: 'block', sm: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
        }}
      >
        {drawer}
      </Drawer>
      
      {/* Permanent drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', sm: 'block' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: drawerWidth,
          },
          width: drawerWidth,
          flexShrink: 0,
        }}
        open
      >
        {drawer}
      </Drawer>
    </>
  );
};

export default Sidebar;