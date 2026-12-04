import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { Grid, Typography, Box, Button } from '@mui/material';
import Layout from '../util/layout';
import { Card1 } from '../util/cards';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import AdminService from '../Services/AdminService'; // Make sure this exists

const AdminPatients = () => {
    const { doctorUserid } = useParams(); // doctor.user_id from route

  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
   const role = sessionStorage.getItem("Role");

  useEffect(() => {
    fetchPatients();
  }, [doctorUserid ]);
const effectiveDoctorId =
    doctorUserid && !isNaN(doctorUserid)
      ? parseInt(doctorUserid, 10)
      : null;


  // const fetchPatients = async () => {
  //   setIsLoading(true);
  //   try {
  //     const response = await AdminService.patients_by_doctor(doctorUserid );
  //      sessionStorage.setItem("DoctorUserId", doctorUserid);
  //     setPatients(response.data);
  //   } catch (error) {
  //     console.error("Error fetching users:", error);
  //     // toast.error("Failed to load patients");
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };
const fetchPatients = async () => {
  const effectiveDoctorId =
    doctorUserid || sessionStorage.getItem("DoctorUserId");

  if (!effectiveDoctorId || isNaN(effectiveDoctorId)) {
    console.warn("Invalid doctor id:", effectiveDoctorId);
    return;
  }

  setIsLoading(true);
  try {
    const response = await AdminService.patients_by_doctor(effectiveDoctorId);
    sessionStorage.setItem("DoctorUserId", effectiveDoctorId);
    setPatients(response.data);
  } catch (error) {
    console.error("Error fetching users:", error);
  } finally {
    setIsLoading(false);
  }
};

  return (
    <Layout title="Patients" role="admin">
      <ToastContainer />
      <Box sx={{ position: 'absolute', top: '80px', right: '20px', zIndex: 1 }}>
        <Button
          variant="contained"
          color="primary"
          onClick={() => navigate('/doctor/addpatient', {
              state: { doctorUserId: effectiveDoctorId } // ✅ PASS EXPLICITLY
            })}
          sx={{ textTransform: 'none', backgroundColor: '#009688', '&:hover': { backgroundColor: '#64dfdf' } }}
        >
          Add Patient
        </Button>
      </Box>


     <Box sx={{ width: '100%' }}>
        {isLoading ? (
          <Typography>Loading...</Typography>
        ) : patients.length === 0 ? (
          <Typography 
            variant="h6" 
            sx={{ 
              textAlign: 'center', 
              mt: 4, 
              color: 'gray', 
              opacity: 0.5, 
              fontSize: '2rem' 
            }}
          >
            No patients found
          </Typography>
        ) : (
          <Grid container spacing={{ xs: 2, md: 3 }} columns={{ xs: 4, sm: 8, md: 12 }}>
            {patients.map((patient) => (
              <Grid key={patient.id}>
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
            ))}
          </Grid>
        )}
      </Box>
    </Layout>
  );
};

export default AdminPatients;
