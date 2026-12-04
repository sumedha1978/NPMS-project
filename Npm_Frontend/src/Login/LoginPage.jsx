import React, { useState } from 'react';
import {
  Button, TextField, Typography, Container, Box, Paper, Link
} from '@mui/material';
import AuthService from '../Services/AuthService';
import { toast, ToastContainer } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const LoginPage = () => {
  let navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const handleClickShowPassword = () => setShowPassword((show) => !show);
  const handleMouseDownPassword = (event) => event.preventDefault();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const onChangeUsername = (e) => setUsername(e.target.value);
  const onChangePassword = (e) => setPassword(e.target.value);

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!username.trim() && !password.trim()) {
      toast.warning('Please Enter Credentials!');
    } else if (!username.trim()) {
      toast.warning('Please Enter Username!');
    } else if (!password.trim()) {
      toast.warning('Please Enter Password!');
    } else {
      try {
        AuthService.login(username, password).then(
          () => {
            const role = (sessionStorage.getItem('Role') || '').toLowerCase();
            if (role === 'admin') {
              navigate('/admin/dashboard');
            } else if (role === 'doctor') {             
             
              navigate('/doctor/patient');
            } else if (role === 'patient') {
              toast.info('Please use the mobile app to sign in.');
            } else {
              toast.error('Invalid Role!');
            }
          },
          (error) => {
            console.error('Login error:', error);
            toast.error('Invalid Credentials!');
          }
        );
      } catch (error) {
        toast.info('Unexpected Error!');
      }
    }
  };

  return (
    <Box
  sx={{
    minHeight: '100vh', // keep viewport height reasonable
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    backgroundColor: 'background.default',
    px: 2,
    py: 6, // increased vertical padding to push content down
  }}
>
  {/* Logo at Top Center */}
  <Box sx={{ display: 'flex', justifyContent: 'center', mb: 6 }}>
    <img
      src="../../../../logo_cropped.png"
      alt="Logo"
      width={300}
      height="auto"
      style={{ maxWidth: '100%' }}
    />
  </Box>

  {/* Main Content Section */}
  <Box
    sx={{
      display: 'flex',
      flexDirection: { xs: 'column', md: 'row' },
      justifyContent: 'center',
      alignItems: 'center',
      gap: { md: 12 },
      width: '100%',
      maxWidth: 1400,
      mt: 6, // adds top margin to push content down
    }}
  >
    {/* Illustration */}
    <Box
      sx={{
        flex: 1,
        display: 'flex',
        justifyContent: 'center',
        mb: { xs: 4, md: 0 },
      }}
    >
      <img
        src="../../../../clipart2.webp"
        alt="Doctor Illustration"
        width={500} // increased width
        height={600} // increased height
        style={{ maxWidth: '100%', height: 'auto' }}
      />
    </Box>

        {/* Login Form */}
        <Container maxWidth="sm" sx={{ flex: 1 }}>
          <Paper elevation={4} sx={{ p: 6 }}>
            <Typography variant="h5" fontWeight={700} align="center" mb={4}>
              Sign In
            </Typography>

            <TextField
              label="Username"
              variant="outlined"
              fullWidth
              margin="normal"
              placeholder="Username or Email or Phone"
              value={username}
              onChange={onChangeUsername}
              required
            />

            <TextField
              label="Password"
              variant="outlined"
              fullWidth
              margin="normal"
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={onChangePassword}
              required
            />

            <Button
              variant="contained"
              onClick={handleSubmit}
              fullWidth
              sx={{
                mt: 3,
                backgroundColor: '#2f7f4e',
                borderRadius: 9999,
                fontSize: '0.75rem',
                fontWeight: 600,
                textTransform: 'none',
                '&:hover': {
                  backgroundColor: '#27663f',
                },
              }}
            >
              Sign In
            </Button>

            <Box textAlign="center" mt={2}>
              <Link href="#" underline="none" sx={{ fontSize: '0.75rem' }}>
                Forgot Password?
              </Link>
            </Box>
          </Paper>
        </Container>
      </Box>
      <ToastContainer />
    </Box>
  );
};

export default LoginPage;
