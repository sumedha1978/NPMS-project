import React from 'react'
import {
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Toolbar,
  Tooltip,
} from '@mui/material'
import DashboardIcon from '@mui/icons-material/Dashboard'
import SettingsIcon from '@mui/icons-material/Settings'
import PeopleIcon from '@mui/icons-material/People'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import AccountBoxIcon from '@mui/icons-material/AccountBox'
import ImportantDevicesIcon from '@mui/icons-material/ImportantDevices';
import { Link, useLocation } from 'react-router-dom'


const drawerWidth = 240

const sidebarItems = {
  admin: [
    { label: 'Dashboard', icon: <DashboardIcon />, path: '/admin/dashboard' },
    { label: 'User Management', icon: <PeopleIcon />, path: '/admin/users' },
    { label: 'Devices', icon: <ImportantDevicesIcon />, path: '/admin/devices' },
    // { label: 'Patients', icon: <PeopleIcon />, path: '/admin/patient' },
    
  ],
  doctor: [
    // { label: 'Appointments', icon: <CalendarMonthIcon />, path: '#' },
    { label: 'Dashboard', icon: <DashboardIcon />, path: '/doctor/patient' },
    { label: 'Add Patients', icon: <PeopleIcon />, path: '/doctor/addpatient' },
    { label: 'Alert History', icon: <CalendarMonthIcon />, path: '/doctor/alerthistory' },
  ],
}

const Sidebar = ({ role }) => {
  const userRole = sessionStorage.getItem("Role")?.toLowerCase() || 'admin';
  const items = sidebarItems[userRole] || []
  const location = useLocation()

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          backgroundColor: (theme) => theme.palette.background.paper,
        },
      }}
    >
      <Toolbar />
      <Divider />
      <List>
        {items.map((item, index) => {
          const isSelected = location.pathname === item.path

          return (
            <Tooltip title={item.label} placement="right" key={index}>
              <ListItem
                component={Link}
                to={item.path}
                selected={isSelected}
                sx={{
                  color: isSelected ? '#004d40' : '#555', // text color
                  backgroundColor: isSelected ? '#b2dfdb' : 'transparent',
                  fontWeight: isSelected ? 'bold' : 'normal',
                  '& .MuiListItemIcon-root': {
                    color: isSelected ? '#004d40' : '#555', // icon color
                  },
                  '&:hover': {
                    backgroundColor: '#e0f7fa', // hover color
                    color: '#00796b',
                    '& .MuiListItemIcon-root': {
                      color: '#00796b',
                    },
                  },
                }}
              >
                <ListItemIcon
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItem>
            </Tooltip>
          )
        })}
      </List>
    </Drawer>
  )
}

export default Sidebar
