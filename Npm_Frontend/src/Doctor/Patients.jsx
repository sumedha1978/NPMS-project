import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Grid, Typography, Box, Button } from '@mui/material';
import Layout from '../util/layout';
import { Card1 } from '../util/cards';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AdminService from '../Services/AdminService'; // Make sure this exists

const Patients = () => {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
   const role = sessionStorage.getItem("Role");

  useEffect(() => {
    fetchPatients();
  }, []);

  const doctor_user_id = sessionStorage.getItem("UserId");
 
  const fetchPatients = async () => {
    setIsLoading(true);
    try {
      const response = await AdminService.patients_by_doctor(doctor_user_id);
      setPatients(response.data);
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error("Failed to load patients");
    } finally {
      setIsLoading(false);
    }
  };

  return (
     <Layout title="Doctor Dashboard" role="doctor">
      <Typography variant="h5" gutterBottom>
        Welcome, Doctor
      </Typography>
      
      <ToastContainer />

      {/* <Box sx={{ position: 'absolute', top: '80px', right: '20px', zIndex: 1 }}>
        <Button
          variant="contained"
          color="primary"
          onClick={() => navigate('/AddPatient')}
          sx={{ textTransform: 'none', backgroundColor: '#009688', '&:hover': { backgroundColor: '#64dfdf' } }}
        >
          Add Patient
        </Button>
      </Box> */}


     <Box sx={{ width: '100%' }}>
     <Grid container spacing={{ xs: 2, md: 3 }} columns={{ xs: 4, sm: 8, md: 12 }}   >
        {isLoading ? (
          <Typography>Loading...</Typography>
        ) : (
          patients.map((patient) => (
            <Grid  key={patient.id}>
              <Card1
                id={patient.id}
                name={patient.name}
                age={patient.age}
                mobile_number={patient.mobile_number}
                email={patient.email}
                gender={patient.gender}
                blood_group={patient.blood_group}
              />
            </Grid>
          ))
        )}
      </Grid>
      </Box>
    </Layout>
  );
};

export default Patients;
