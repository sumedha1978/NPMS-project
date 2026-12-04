import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Grid, Paper, Typography, Box, TextField, Button, Autocomplete,
  FormLabel, RadioGroup, FormControlLabel, Radio ,Divider, Select,
  MenuItem,
  FormControl, FormHelperText,
} from '@mui/material';
import Layout from '../util/layout';
import AdminService from '../Services/AdminService';
import EncryptionManager from '../Services/encrypt';
const roles = ['ADMIN', 'DOCTOR', 'PATIENT', 'TRAINER'];

import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';



const AddUser = () => {
  const navigate = useNavigate();

const [doctors, setDoctors] = useState([]);

useEffect(() => {
    AdminService.getAllDoctor()
      .then(response => {
        console.log('Fetched doctors:', response.data); // Check the structure of the response
        setDoctors(response.data); // Set users state
        console.log('doctors state after setting:', response.data); // Log the state after setting
      })
      .catch(error => {
        console.error('Error fetching users:', error);
        toast.error('Failed to fetch users.'); // Notify user of the error
      });
  }, []);


  const [formData, setFormData] = useState({
    name: '',
    mobileNumber: '',
    email: '',
    password: '',
    reenterPassword: '',
    role: '',
    medicalSpecialization: '',
    dateOfBirth: '',     
    gender: '',
    bloodGroup: '',
    address: '',
    emergencyContactName: '',
    emergencyContactNumber: '',
    relationToPatient: '',
    healthInsuranceNumber: '',
    height: '',
    weight: '',
    doctor_id:''
  });

  const [errors, setErrors] = useState({
    name: '',
    mobileNumber: '',
    email: '',
    password: '',
    reenterPassword: '',
    role: '',
    medicalSpecialization: '',
    dateOfBirth: '',
    gender: '',
    bloodGroup: '',
    address: '',
    emergencyContactNumber: '',
    height: '',
    weight: '',
    doctor_id: '',
  });
  const [showAdditionalFields, setShowAdditionalFields] = useState(false);
 
  const validateField = (name, value, data = formData) => {
    let error = '';
    switch (name) {
      case 'name':
        if (!value.trim()) {
          error = 'Name is required';
        } else if (!/^[a-zA-Z\s]+$/.test(value)) {
          error = 'Name can only contain letters and spaces';
        }
        break;
      case 'mobileNumber':
        if (!value.trim()) {
          error = 'Mobile number is required';
        } else if (!/^\d{10}$/.test(value)) {
          error = 'Mobile number must be 10 digits';
        }
        break;
      case 'email':
        if (!value.trim()) {
          error = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          error = 'Invalid email format';
        }
        break;
      case 'password':
        if (!value) {
          error = 'Password is required';
        }
        break;
      case 'reenterPassword':
        if (value !== data.password) {
          error = "Passwords don't match";
        }
        break;
      case 'role':
        if (!value.trim()) {
          error = 'Role is required';
        }
        break;
      case 'medicalSpecialization':
        if (data.role.toLowerCase() === 'doctor' && !value.trim()) {
          error = 'Medical specialization is required for doctors';
        }
        break;
      case 'dateOfBirth':
        if (data.role.toLowerCase() === 'patient') {
          if (!value) { 
            error = 'Date of birth is required for patients';
          } else {
            const today = new Date();
            const dob = new Date(value);
            if (dob > today) {
              error = 'Date of birth cannot be in the future';
            }
          }
        }
        break;
      case 'gender':
        if (data.role.toLowerCase() === 'patient' && !value) {
          error = 'Gender is required for patients';
        }
        break;
      case 'emergencyContactNumber':
        if (value && !/^\d{10}$/.test(value)) {
          error = 'Emergency contact number must be 10 digits';
        }
        break;
      case 'bloodGroup':
        if (data.role.toLowerCase() === 'patient' && !value.trim()) {
          error = 'Blood group is required for patients';
        }
        break;
      case 'height':
        if (data.role.toLowerCase() === 'patient') {
          if (!value) {
            error = 'Height is required for patients';
          } else if (isNaN(value) || value <= 0) {
            error = 'Height must be a positive number';
          }
        } else if (value && (isNaN(value) || value <= 0)) {
          error = 'Height must be a positive number';
        }
        break;
      case 'weight':
        if (data.role.toLowerCase() === 'patient') {
          if (!value) {
            error = 'Weight is required for patients';
          } else if (isNaN(value) || value <= 0) {
            error = 'Weight must be a positive number';
          }
        } else if (value && (isNaN(value) || value <= 0)) {
          error = 'Weight must be a positive number';
        }
        break;
      case 'doctor_id':
        if (data.role.toLowerCase() === 'patient' && !value) {
          error = 'Attending doctor is required for patients';
        }
        break;
      case 'address':
        if (data.role.toLowerCase() === 'patient' && !value.trim()) {
          error = 'Address is required for patients';
        }
        break;
      default:
        break;
    }
    return error;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    console.log("Field changed:", name, "Value:", value); // 👀 Log this
    const updatedData = { ...formData, [name]: value };
    setFormData(updatedData);
    
    // Re-validate the field and update error
    const error = validateField(name, value, updatedData);
    setErrors(prev => ({ ...prev, [name]: error }));

    // Auto-validate password match
    if (name === 'password' || name === 'reenterPassword') {
      const reenterError = validateField('reenterPassword', updatedData.reenterPassword, updatedData);
      setErrors(prev => ({ ...prev, reenterPassword: reenterError }));
    }
  };

  const handleRoleChange = (e, value) => {
    setFormData((prev) => ({
      ...prev,
      role: value || '',
    }));
    // setShowAdditionalFields(value === 'DOCTOR' || value === 'PATIENT');
    setShowAdditionalFields(value?.toLowerCase() === 'doctor' || value?.toLowerCase() === 'patient');
    
    // Clear role error when user selects
    setErrors(prev => ({ ...prev, role: '' }));
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  // Reset all errors
  setErrors({});

  let validationErrors = {};
  const fieldsToValidate = ['name', 'mobileNumber', 'email', 'password', 'reenterPassword', 'role'];

  if (formData.role.toLowerCase() === 'doctor') {
    fieldsToValidate.push('medicalSpecialization');
  }

  if (formData.role.toLowerCase() === 'patient') {
    fieldsToValidate.push('dateOfBirth', 'gender', 'bloodGroup', 'address', 'emergencyContactNumber', 'height', 'weight', 'doctor_id');
  }

  fieldsToValidate.forEach(field => {
    const error = validateField(field, formData[field], formData);
    if (error) {
      validationErrors[field] = error;
    }
  });

  setErrors(validationErrors);

  if (Object.keys(validationErrors).length > 0) {
    return;
  }

    const encryptedpassword = EncryptionManager.encryptData(formData.password);
    const role = formData.role.trim().toLowerCase();
    console.log("Normalized role:", role);

  const mappedUserData = {
    name: formData.name,
    mobile_number: formData.mobileNumber,
    email: formData.email,
    password: encryptedpassword, // Make sure this is already encrypted if needed
    role: formData.role.toLowerCase(),
    // Add additional fields conditionally if needed
    ...(formData.role.toLowerCase() === 'doctor' && {
      specialization: formData.medicalSpecialization,
      // license_number:
      // years_of_experience
    }),
    ...(formData.role.toLowerCase() === 'patient' && {
      date_of_birth: formData.dateOfBirth,
      gender: formData.gender,
      blood_group: formData.bloodGroup,
      address: formData.address,
      emergency_contact_name: formData.emergencyContactName,
      emergency_contact_number: formData.emergencyContactNumber,
      relation_to_patient: formData.relationToPatient,
      health_insurance_number: formData.healthInsuranceNumber,
      ...(formData.height && { height: parseFloat(formData.height) }),
      ...(formData.weight && { weight: parseFloat(formData.weight) }),
      doctor_id: formData.doctor_id === '' ? null : formData.doctor_id,
    })
  };
  console.log("Final payload:", mappedUserData);
  try {
    const response = await AdminService.addUser(mappedUserData);

    if (response.status === 201) {
      toast.success('User added successfully!');
      console.log('User added successfully');
      navigate('/admin/users'); // Navigate to user management page

      setFormData({
        name: '',
        mobileNumber: '',
        email: '',
        password: '',
        reenterPassword: '',
        role: '',
        medicalSpecialization: '',
        dateOfBirth: '',
        gender: '',
        bloodGroup: '',
        address: '',
        emergencyContactName: '',
        emergencyContactNumber: '',
        relationToPatient: '',
        healthInsuranceNumber: '',
        height: '',
        weight: '',
        doctor_id:'',
      });
    } else {
      toast.warn(`Unexpected response: ${response.status}`);
    }
  } catch (error) {
    console.error('Error adding user:', error.response || error.message);
    toast.error('Failed to add user. Please check the input and try again.');
  }
};


  return (
    <Layout title="Add User" role="admin">
       <ToastContainer />
      <Box sx={{ padding: 2, maxWidth: '80%', margin: '0 auto' }}>
        <Paper elevation={3} sx={{ padding: 3, borderRadius: 1 }}>
          <Typography variant="h6" gutterBottom>
            Add New User
          </Typography>

          <form onSubmit={handleSubmit}>
            <Grid container spacing={4}>
              <Grid size={8}>
                <TextField
                  required
                  fullWidth
                  label="Name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  error={!!errors.name}
                  helperText={errors.name}
                />
              </Grid>

              <Grid size={5}>
                <TextField
                  required
                  fullWidth
                  label="Mobile Number"
                  name="mobileNumber"
                  value={formData.mobileNumber}
                  onChange={handleInputChange}
                  error={!!errors.mobileNumber}
                  helperText={errors.mobileNumber}
                />
              </Grid>

              <Grid size={5}>
                <TextField
                  required
                  fullWidth
                  label="Email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  error={!!errors.email}
                  helperText={errors.email}
                />
              </Grid>

              <Grid size={5}>
                <TextField
                  required
                  fullWidth
                  label="Password"
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  error={!!errors.password}
                  helperText={errors.password}
                />
              </Grid>

              <Grid size={5}>
                <TextField
                  required
                  fullWidth
                  label="Reenter Password"
                  type="password"
                  name="reenterPassword"
                  value={formData.reenterPassword}
                  onChange={handleInputChange}
                  error={!!errors.reenterPassword}
                  helperText={errors.reenterPassword}
                />
              </Grid>

              <Grid size={5}>
                <Autocomplete
                  options={roles}
                  value={formData.role}
                  onChange={handleRoleChange}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      required
                      label="Role"
                      name="role"
                      error={!!errors.role}
                      helperText={errors.role}
                    />
                  )}
                />
              </Grid>

              {showAdditionalFields && (
                <>
                  {formData.role === 'DOCTOR' && (
                    <Grid size={5}>
                      <TextField
                        fullWidth
                        label="Medical Specialization"
                        name="medicalSpecialization"
                        value={formData.medicalSpecialization}
                        onChange={handleInputChange}
                        error={!!errors.medicalSpecialization}
                        helperText={errors.medicalSpecialization}
                      />
                    </Grid>
                  )}

                  {formData.role === 'PATIENT' && (
                    <>
                      <Grid size={5}>
                        <FormLabel component="legend" required>Gender</FormLabel>
                        <RadioGroup
                        
                          row
                          name="gender"
                          value={formData.gender}
                          onChange={handleInputChange}
                        >
                          <FormControlLabel value="male" control={<Radio />} label="Male" />
                          <FormControlLabel value="female" control={<Radio />} label="Female" />
                          <FormControlLabel value="other" control={<Radio />} label="Other" />
                        </RadioGroup>
                        {errors.gender && <Typography color="error" variant="body2">{errors.gender}</Typography>}
                      </Grid>

                      <Grid size={5}>
                        <TextField
                          required
                          fullWidth
                          label="Date of Birth"
                          name="dateOfBirth"
                          type="date"
                          value={formData.dateOfBirth}
                          onChange={handleInputChange}
                          slotProps={{
                            inputLabel: {
                              shrink: true, // This will control the floating label behavior
                            },
                          }}
                          error={!!errors.dateOfBirth}
                          helperText={errors.dateOfBirth}
                        />
                      </Grid>

                      

                      <Grid size={5}>
                        <TextField
                          required
                          fullWidth
                          label="Address"
                          name="address"
                          multiline
                          rows={4}
                          value={formData.address}
                          onChange={handleInputChange}
                          error={!!errors.address}
                          helperText={errors.address}
                        />
                      </Grid>

                      <Grid size={12}>
                      <Divider> Emergency Contact</Divider>
                    
                      </Grid>

                      <Grid size={5}>
                        <TextField
                          fullWidth
                          label="Name"
                          name="emergencyContactName"
                          value={formData.emergencyContactName}
                          onChange={handleInputChange}
                        />
                      </Grid>

                      <Grid size={5}>
                        <TextField
                          fullWidth
                          label="Mobile No."
                          name="emergencyContactNumber"
                          value={formData.emergencyContactNumber}
                          onChange={handleInputChange}
                          error={!!errors.emergencyContactNumber}
                          helperText={errors.emergencyContactNumber}
                        />
                      </Grid>

                      <Grid size={5}>
                        <TextField
                          fullWidth
                          label="Relation to Patient"
                          name="relationToPatient"
                          value={formData.relationToPatient}
                          onChange={handleInputChange}
                        />
                      </Grid>

                      <Grid size={12}>
                      <Divider>  Medical Information</Divider>
                      </Grid>

                      <Grid size={5}>
                        <TextField
                          required
                          fullWidth
                          label="Blood Group"
                          name="bloodGroup"
                          value={formData.bloodGroup}
                          onChange={handleInputChange}
                          error={!!errors.bloodGroup}
                          helperText={errors.bloodGroup}
                        />
                      </Grid>

                      <Grid size={5}>
                        <TextField
                          required
                          fullWidth
                          label="Height(cm)"
                          name="height"
                          value={formData.height}
                          onChange={handleInputChange}
                          error={!!errors.height}
                          helperText={errors.height}
                        />
                      </Grid>

                      <Grid size={5}>
                        <TextField
                          required
                          fullWidth
                          label="Weigh (kg)"
                          name="weight"
                          value={formData.weight}
                          onChange={handleInputChange}
                          error={!!errors.weight}
                          helperText={errors.weight}
                        />
                      </Grid>

                      <Grid size={5}>
                        <TextField
                          fullWidth
                          label="Health Insurance Number"
                          name="healthInsuranceNumber"
                          value={formData.healthInsuranceNumber}
                          onChange={handleInputChange}
                        />
                      </Grid>

                      <Grid size={6}>
                        <FormControl fullWidth error={!!errors.doctor_id}>
                          <FormLabel sx={{ mb: 1 }}>Attending Doctor:</FormLabel>
                          <Select
                            name="doctor_id"
                            value={formData.doctor_id}
                            onChange={handleInputChange}
                            displayEmpty
                            inputProps={{ 'aria-label': 'Attending Doctor' }}
                            size="small"
                          >
                            <MenuItem value="">
                              <em>None</em>
                            </MenuItem>
                            {Array.isArray(doctors) && doctors.length > 0 ? (
                              doctors.map((doctor) => (
                                <MenuItem key={doctor.id} value={doctor.id}>
                                  {doctor.name} ({doctor.email})
                                </MenuItem>
                              ))
                            ) : (
                              <MenuItem disabled>No doctors available</MenuItem>
                            )}
                          </Select>
                          {errors.doctor_id && <FormHelperText>{errors.doctor_id}</FormHelperText>}
                        </FormControl>
                      </Grid>
                      
                    </>
                  )}
                </>
              )}

              <Grid size={12} sx={{ textAlign: 'right' }}>
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                >
                  Add User
                </Button>
              </Grid>
            </Grid>
          </form>
        </Paper>
      </Box>
    </Layout>
  );
};

export default AddUser;
