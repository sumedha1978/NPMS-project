

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Grid, Typography, Box, Button } from '@mui/material';
import Layout from '../util/layout';
import { Card3 } from '../util/cards';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AdminService from '../Services/AdminService';


const AdminDashboard = () => {

   const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
      fetchDoctors();
    }, []);
  
   
   
    const fetchDoctors = async () => {
      setIsLoading(true);
      try {
        const response = await AdminService.getDoctorsAndDetails();
        setDoctors(response.data);
      } catch (error) {
        console.error("Error fetching doctors:", error);
        toast.error("Failed to load Doctors");
      } finally {
        setIsLoading(false);
      }
    };


  return (
    <Layout title="Admin Dashboard" role="admin">
      <Typography variant="h5" gutterBottom>
        Welcome, Admin
      </Typography>

      <Box sx={{ width: '100%' }}>
     <Grid container spacing={{ xs: 2, md: 3 }} columns={{ xs: 4, sm: 8, md: 12 }}   >
        {isLoading ? (
          <Typography>Loading...</Typography>
        ) : (
          doctors.map((doctor) => (
            <Grid  key={doctor.Doctor_userid}>
              <Card3
                Doctor_userid={doctor.Doctor_userid}
                doctor_id={doctor.doctor_id}
                email={doctor.email}
                mobile_number={doctor.mobile_number}
                name={doctor.name}
                specialization={doctor.specialization}
              />

            </Grid>
          ))
        )}
      </Grid>
      </Box>

      
    </Layout>
  )
}

export default AdminDashboard
