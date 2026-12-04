import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Grid,
  Paper,
  Typography,
  Box,
  TextField,
  Button,
  RadioGroup,
  FormControlLabel,
  Radio,
  FormLabel,
  FormControl,
  Select,
  MenuItem,
} from '@mui/material';
import Layout from '../util/layout';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AdminService from '../Services/AdminService';

const AddDevice = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    mac: '',
    type: '',
    userid: ''
  });

  const [errors, setErrors] = useState({
    mac: '',
    type: '',
    userid: '',
  });

  const [users, setUsers] = useState([]);

 useEffect(() => {
    AdminService.getAllPatients()
      .then(response => {
        console.log('Fetched users:', response.data); // Check the structure of the response
        setUsers(response.data); // Set users state
        console.log('Users state after setting:', response.data); // Log the state after setting
      })
      .catch(error => {
        console.error('Error fetching users:', error);
        toast.error('Failed to fetch users.'); // Notify user of the error
      });
  }, []);
  const formatMacAddress = (value) => {
  // Remove non-hex characters
  let cleaned = value.replace(/[^A-Fa-f0-9]/g, '').toUpperCase();

  // Add colon after every 2 chars
  return cleaned
    .match(/.{1,2}/g)
    ?.join(':')
    .substring(0, 17) || '';
};

  const validateField = (name, value) => {
    let error = '';
    switch (name) {
      case 'mac':
        if (!value.trim()) {
          error = 'MAC Address is required';
        } else if (!/^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/.test(value)) {
          error = 'Invalid MAC address format (XX:XX:XX:XX:XX:XX)';
        }
        break;
      case 'type':
        if (!value.trim()) {
          error = 'Device type is required';
        }
        break;
     case 'userid':
  if (!value) {
    error = 'User selection is required';
  }


        break;
      default:
        break;
    }
    return error;
  };
  
const handleInputChange = (e) => {
  let { name, value } = e.target;

  if (name === "mac") {
    value = formatMacAddress(value);
  }

  setFormData(prev => ({ ...prev, [name]: value }));

  const error = validateField(name, value);
  setErrors(prev => ({ ...prev, [name]: error }));
};

  const handleSubmit = (e) => {
    e.preventDefault();

    // Validate all fields
    const newErrors = {};
    Object.keys(formData).forEach(key => {
      const error = validateField(key, formData[key]);
      if (error) {
        newErrors[key] = error;
      }
    });

    setErrors(newErrors);

    // If there are errors, don't submit
    if (Object.keys(newErrors).length > 0) {
      toast.error('Please fill in all required fields correctly.');
      return;
    }

    AdminService.addDevice(formData)
      .then((res) => {
        if (res.status === 201) {
        toast.success('Device added successfully!');
        console.log(res.data);
        navigate('/admin/devices'); // Navigate to device management page
        setFormData({ mac: '', type: '', userid: '' });
      } else {
        toast.warn(`Unexpected response: ${res.status}`);
      }
      })
      .catch((err) => {
        console.error('Error adding device:', err);
         toast.error('Failed to add device.');
      });
  };

  return (
    <Layout title="Add Device" role="admin">
      <ToastContainer />
      <Box sx={{ padding: 2, maxWidth: '70%', margin: '0 auto' }}>
        <Paper elevation={3} sx={{ padding: 3, borderRadius: 1 }}>
          <Typography variant="h6" gutterBottom>
            Add New Device
          </Typography>

          <form onSubmit={handleSubmit}>
            <Grid container spacing={4}>
              {/* MAC Address Input */}
              <Grid size={6}>
              <TextField
  required
  fullWidth
  label="MAC Address"
  name="mac"
  value={formData.mac}
  onChange={handleInputChange}
  placeholder="XX:XX:XX:XX:XX:XX"
  inputProps={{ maxLength: 17 }}
  error={!!errors.mac}
  helperText={errors.mac}
/>

              </Grid>

              {/* Device Type Radio Buttons */}
              <Grid size={6}>
                <FormControl component="fieldset" sx={{ mb: 2 }}>
                  <FormLabel component="legend" sx={{ mb: 1 }}>
                    Device Type
                  </FormLabel>
                  <RadioGroup
                    row
                    name="type"
                    value={formData.type}
                    onChange={handleInputChange}
                  >
                    <FormControlLabel value="specs" control={<Radio />} label="Specs" />
                    <FormControlLabel value="patch" control={<Radio />} label="Patch" />
                  </RadioGroup>
                  {errors.type && <Typography color="error" variant="body2">{errors.type}</Typography>}
                </FormControl>
              </Grid>

              {/* Assign to User Select */}
              <Grid size={6}>
                <FormControl fullWidth error={!!errors.userid}>
                  <FormLabel sx={{ mb: 1 }}>Assign to User</FormLabel>
                  <Select
                    name="userid"
                    value={formData.userid}
                    onChange={handleInputChange}
                    displayEmpty
                    inputProps={{ 'aria-label': 'Assign to User' }}
                    size="small"
                  >
                    <MenuItem value="">
                      <em>None</em>
                    </MenuItem>
                    {Array.isArray(users) && users.length > 0 ? (
                      users.map((user) => (
                        <MenuItem key={user.id} value={user.id}>
                          {user.name} ({user.email})
                        </MenuItem>
                      ))
                    ) : (
                      <MenuItem disabled>No users available</MenuItem>
                    )}
                  </Select>
                  {errors.userid && <Typography color="error" variant="body2">{errors.userid}</Typography>}
                </FormControl>
              </Grid>

              {/* Submit Button */}
              <Grid size={6} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                >
                  Add Device
                </Button>
              </Grid>
            </Grid>
          </form>
        </Paper>
      </Box>
    </Layout>
  );
};

export default AddDevice;




