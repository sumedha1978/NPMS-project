import React, { useState } from 'react'
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Box,
  Avatar,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  CircularProgress,
  Grid
} from '@mui/material'

import NotificationsIcon from '@mui/icons-material/Notifications'
import PersonIcon from '@mui/icons-material/Person';
import LogoutIcon from '@mui/icons-material/Logout';
import AuthService from '../Services/AuthService'
import DoctorService from '../Services/DoctorService';
import AdminService from '../Services/AdminService';

function Topbar({ title = 'Admin Dashboard' }) {

  const [openProfile, setOpenProfile] = useState(false)
  const [loading, setLoading] = useState(false)
  const [doctorData, setDoctorData] = useState(null)

  const handleLogout = () => {
    window.location.href = '/login';
    AuthService.logout();
    
  };

 const handleProfileClick = async () => {
  const userId = sessionStorage.getItem('UserId');
  const role = sessionStorage.getItem('Role');

  if (!userId) return;

  setOpenProfile(true);
  setLoading(true);

  try {
    let response;

    if (role === 'doctor') {
      response = await DoctorService.getDoctorDetailsbyUserId(userId);
    } else {
      // fallback → general user info
      response = await AdminService.getUserById(userId);
    }

    setDoctorData(response.data);

  } catch (error) {
    console.error('Failed to fetch profile', error);
    setDoctorData(null);
  } finally {
    setLoading(false);
  }
};

  const getInitials = (name) => {
    if (!name) return ''
    return name
      .split(' ')
      .map((word) => word[0])
      .join('')
      .toUpperCase()
  }



  return (
    <>
    <AppBar
      position="fixed"
      color="default"
      sx={{
        zIndex: (theme) => theme.zIndex.drawer + 1,
        backgroundColor: (theme) => theme.palette.background.paper,
        boxShadow: 1,
      }}
    >
      <Toolbar>
        {/* Left section: logo and title */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 8, flexGrow: 1 }}>
          <img
            src="../../../../logo.png"
            alt="Logo"
            width={150}
            height={250}
            style={{ maxWidth: '100%', height: 'auto' }}
          />
          <Typography variant="h6" noWrap>
            {title}
          </Typography>
        </Box>

        {/* Right section: notification and avatar */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
         
         {/* <Tooltip title="Notification">
          <IconButton color="inherit">
            <NotificationsIcon />
         </IconButton>
          </Tooltip> */}


          <Tooltip title="Profile">
            <IconButton color="inherit"  onClick={handleProfileClick}>
            <PersonIcon/>
            </IconButton>
          </Tooltip>
          
        <Tooltip title="Logout">
          <IconButton color="inherit" onClick={handleLogout}>
            <LogoutIcon />
          </IconButton>
          </Tooltip>
        </Box>
      </Toolbar>
    </AppBar>

    // /* Profile Dialog */
     <Dialog open={openProfile} onClose={() => setOpenProfile(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ textAlign: 'center', pb: 0 }}>Doctor Profile</DialogTitle>
        <DialogContent>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
              <CircularProgress />
            </Box>
          ) : doctorData ? (
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2, mb: 3 }}>
                <Avatar sx={{ bgcolor: '#1976d2', width: 72, height: 72, fontSize: 32 }}>
                  {getInitials(doctorData.name)}
                </Avatar>
              </Box>

              <Grid container spacing={2}>
                <Grid  size={{xs:6 }} >
                  <Typography variant="subtitle2" color="textSecondary">
                    Name
                  </Typography>
                  <Typography variant="body1">{doctorData.name}</Typography>
                </Grid>
                <Grid size={{xs:6 }}>
                  <Typography variant="subtitle2" color="textSecondary">
                    Email
                  </Typography>
                  <Typography variant="body1">{doctorData.email}</Typography>
                </Grid>

                <Grid size={{xs:6 }}>
                  <Typography variant="subtitle2" color="textSecondary">
                    Mobile Number
                  </Typography>
                  <Typography variant="body1">{doctorData.mobile_number}</Typography>
                </Grid>
                <Grid size={{xs:6 }}>
                  <Typography variant="subtitle2" color="textSecondary">
                    Role
                  </Typography>
                  <Typography variant="body1" sx={{ textTransform: 'capitalize' }}>
                    {doctorData.role}
                  </Typography>
                </Grid>

               {doctorData.specialization && (
  <Grid size={{ xs: 6 }}>
    <Typography variant="subtitle2">Specialization</Typography>
    <Typography>{doctorData.specialization}</Typography>
  </Grid>
)}

              </Grid>
            </Box>
          ) : (
            <DialogContentText>No profile data found.</DialogContentText>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenProfile(false)} variant="outlined">
            Close
          </Button>
        </DialogActions>
      </Dialog>
      </>

    
  )
}

export default Topbar
