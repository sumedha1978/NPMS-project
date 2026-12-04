// src/App.jsx
import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider, CssBaseline } from '@mui/material'

import LoginPage from './Login/LoginPage'
import AdminDashboard from './Admin/AdminDashboard'
import UserManagement from './Admin/UserManagement'
import UserManagement1 from './Admin/UserManagement1'
import DeviceManagement from './Admin/DeviceManagement'
import AddUser from './Admin/AddUser'
import AddDevice from './Admin/AddDevice'
import AdminPatients  from './Admin/AdminPatients'
import AdminPatientDetails from './Admin/AdminPatientDetails'
import DoctorDashboard from './Doctor/DoctorDashboard'
import Patients from './Doctor/Patients'
import PatientDetails from './Doctor/PatientDetails'
import AddPatient from './Doctor/AddPatient'
import AlertHistory from './Doctor/AlertHistory'
import theme from './util/theme'  // Import the fixed theme (not getTheme)
import Protected from './Protected/Protected'

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/login" element={<LoginPage />} />


        
          <Route exact path="/admin/dashboard" element={<Protected cmp={AdminDashboard} role="admin" />}></Route>
          <Route exact path="/admin/users" element={<Protected cmp={UserManagement} role="admin" />}></Route>
          <Route exact path="/admin/usersdemo" element={<Protected cmp={UserManagement1} role="admin" />}></Route>
          <Route exact path="/admin/adduser" element={<Protected cmp={AddUser} role="admin" />}></Route>
          <Route exact path="/admin/devices" element={<Protected cmp={DeviceManagement} role="admin" />}></Route>
          <Route exact path="/admin/adddevice" element={<Protected cmp={AddDevice} role="admin" />}></Route>
          <Route path="/admin/patients/:doctorUserid?" element={<Protected cmp={AdminPatients} role="admin" />}> </Route>
          <Route path="/admin/patientdetails/:id" element={<Protected cmp={AdminPatientDetails} role="admin" />} />



          <Route path="/doctor/dashboard" element={<Protected cmp={DoctorDashboard} role="doctor" />}> </Route>
           <Route path="/doctor/patient" element={<Protected cmp={Patients} role="doctor" />}> </Route>
           <Route path="/doctor/patients/:id" element={<Protected cmp={PatientDetails} role="doctor" />} />
       

          <Route path="/doctor/addpatient" element={<Protected cmp={AddPatient} role={['doctor', 'admin']}/>}> </Route>
          <Route path="/doctor/alerthistory" element={<Protected cmp={AlertHistory} role="doctor" />}> </Route>



          <Route path="*" element={<Navigate to="#" replace />} />
        </Routes>
      </Router>
    </ThemeProvider>
  )
}

export default App
