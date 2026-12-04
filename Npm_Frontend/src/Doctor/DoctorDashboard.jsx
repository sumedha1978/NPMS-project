// src/pages/DoctorDashboard.jsx
import React from 'react'
import { Typography, Grid, Paper } from '@mui/material'
import Layout from '../util/layout'

const DoctorDashboard = () => {
  return (
    <Layout title="Doctor Dashboard" role="doctor">
      <Typography variant="h5" gutterBottom>
        Welcome, Doctor
      </Typography>

     
    </Layout>
  )
}

export default DoctorDashboard
