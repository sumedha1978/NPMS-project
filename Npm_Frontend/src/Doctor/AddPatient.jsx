import React, { useState } from 'react';
import { useNavigate , useLocation } from 'react-router-dom';
import {
  Grid, Paper, Typography, Box, TextField, Button, Autocomplete,
  FormLabel, RadioGroup, FormControlLabel, Radio ,Divider
} from '@mui/material';
import Layout from '../util/layout';
import AdminService from '../Services/AdminService';
import EncryptionManager from '../Services/encrypt';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// const roles = ['ADMIN', 'DOCTOR', 'PATIENT', 'TRAINER'];
// const current_doctor_user_id =sessionStorage.getItem("UserId");


const AddPatient = () => {
    const navigate = useNavigate();
const location = useLocation();
  const doctorUserId =
  location.state?.doctorUserId ||
  sessionStorage.getItem("UserId");
  if (!doctorUserId) {
    return (
      <Layout title="Add Patient" role={['doctor', 'admin']}>
        <Typography color="error" sx={{ p: 3 }}>
          Doctor context missing. Please open this page from Doctor → Patients.
        </Typography>
      </Layout>
    );
  }
  const [formData, setFormData] = useState({
    name: '',
    mobileNumber: '',
    email: '',
    password: '',
    reenterPassword: '',
    role: 'patient',
    dateOfBirth: '',     
    gender: '',
    bloodGroup: '',
    address: '',
    emergencyContactName: '',
    emergencyContactNumber: '',
    relationToPatient: '',
    healthInsuranceNumber: '',
    // doctor_id: current_doctor_user_id,
  });

  const [errors, setErrors] = useState({
    name: '',
    mobileNumber: '',
    email: '',
    password: '',
    reenterPassword: '',
    dateOfBirth: '',
    gender: '',
    address: '',
    bloodGroup: '',
    height: '',
    weight: '',
    healthInsuranceNumber: '',
  });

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

//   const handleSubmit = async (e) => {
//   e.preventDefault();

//   // Validate all fields
//   const newErrors = {};
//   Object.keys(formData).forEach(key => {
//     const error = validateField(key, formData[key]);
//     if (error) {
//       newErrors[key] = error;
//     }
//   });

//   setErrors(newErrors);

//   // If there are errors, don't submit
//   if (Object.keys(newErrors).length > 0) {
//     toast.error('Please fill in all required fields correctly.');
//     return;
//   }

//     const encryptedpassword = EncryptionManager.encryptData(formData.password);
//     const role = formData.role.trim().toLowerCase();
//     console.log("Normalized role:", role);

//   const mappedUserData = {
//     name: formData.name,
//     mobile_number: formData.mobileNumber,
//     email: formData.email,
//     password: encryptedpassword, // Make sure this is already encrypted if needed
//     role: formData.role.toLowerCase(),
//     date_of_birth: formData.dateOfBirth,
//     gender: formData.gender,
//     blood_group: formData.bloodGroup,
//     address: formData.address,
//     emergency_contact_name: formData.emergencyContactName,
//     emergency_contact_number: formData.emergencyContactNumber,
//     relation_to_patient: formData.relationToPatient,
//     health_insurance_number: formData.healthInsuranceNumber,
//     ...(formData.height && { height: parseFloat(formData.height) }),
//     ...(formData.weight && { weight: parseFloat(formData.weight) }),
//     doctor_id: current_doctor_user_id
    
//   };
//   console.log("Final payload:", mappedUserData);
//   try {
//     const response = await AdminService.addUser(mappedUserData);

//     if (response.status === 201) {
//       toast.success('Patient added successfully!');
//       console.log('Patient added successfully');
//       navigate('/doctor/patient'); // Navigate to patients page

//       setFormData({
//         name: '',
//         mobileNumber: '',
//         email: '',
//         password: '',
//         reenterPassword: '',
//         role: 'patient',
//         medicalSpecialization: '',
//         dateOfBirth: '',
//         gender: '',
//         bloodGroup: '',
//         address: '',
//         emergencyContactName: '',
//         emergencyContactNumber: '',
//         relationToPatient: '',
//         healthInsuranceNumber: '',
//         height: '',
//         weight: '',
//         doctor_id: current_doctor_user_id,
//       });
//     } else {
//       toast.warn(`Unexpected response: ${response.status}`);
//     }
//   } catch (error) {
//     console.error('Error adding patient:', error.response || error.message);
//     toast.error('Failed to add patient. Please check the input and try again.');
//   }
// };
  const handleSubmit = async (e) => {
    e.preventDefault();

    // 🔥 CRITICAL GUARD
    if (!doctorUserId) {
      toast.error('Doctor context missing. Please go via Doctor → Patients.');
      return;
    }

    const newErrors = {};
    Object.keys(formData).forEach(key => {
      const err = validateField(key, formData[key]);
      if (err) newErrors[key] = err;
    });

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      toast.error('Please fix validation errors');
      return;
    }

    const payload = {
      name: formData.name,
      mobile_number: formData.mobileNumber,
      email: formData.email,
      password: EncryptionManager.encryptData(formData.password),
      role: 'patient',
      date_of_birth: formData.dateOfBirth,
      gender: formData.gender,
      blood_group: formData.bloodGroup,
      address: formData.address,
      emergency_contact_name: formData.emergencyContactName,
      emergency_contact_number: formData.emergencyContactNumber,
      relation_to_patient: formData.relationToPatient,
      health_insurance_number: formData.healthInsuranceNumber,
      height: parseInt(formData.height, 10),
      weight: parseInt(formData.weight, 10),
      doctor_id: doctorUserId // ✅ CORRECT FK
    };

    console.log('Final payload:', payload);

    try {
      const res = await AdminService.addUser(payload);
      if (res.status === 201) {
        toast.success('Patient added successfully');
        navigate(-1); // back to patients list
      }
    } catch (err) {
      const msg = err?.response?.data?.error;
      if (msg?.includes('duplicate')) {
        toast.error('Email or mobile already exists');
      } else {
        toast.error('Failed to add patient');
      }
    }
  };


  return (
    <Layout title="Add Patient" role={['doctor', 'admin']}>
       <ToastContainer />
      <Box sx={{ padding: 2, maxWidth: '80%', margin: '0 auto' }}>
        <Paper elevation={3} sx={{ padding: 3, borderRadius: 1 }}>
          <Typography variant="h6" gutterBottom>
            Add New Patient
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
                        <FormLabel component="legend">Gender</FormLabel>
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
                          required
                          fullWidth
                          label="Health Insurance Number"
                          name="healthInsuranceNumber"
                          value={formData.healthInsuranceNumber}
                          onChange={handleInputChange}
                          error={!!errors.healthInsuranceNumber}
                          helperText={errors.healthInsuranceNumber}
                        />
                      </Grid>
                      
                   

              <Grid size={12} sx={{ textAlign: 'right' }}>
                <Button
                  type="submit"
                  variant="contained"
                  color="primary"
                  // disabled={
                  //   formData.password !== formData.reenterPassword ||
                  //   !formData.name ||
                  //   !formData.mobileNumber ||
                  //   !formData.email ||
                  //   !formData.password
                  // }
                >
                  Add Patient
                </Button>
              </Grid>
            </Grid>
          </form>
        </Paper>
      </Box>
    </Layout>
  );
};

export default AddPatient;
