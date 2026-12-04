
import React, { useEffect, useState } from 'react';
import { Grid, Paper, Typography, Box,TextField, MenuItem, Button ,CircularProgress} from '@mui/material';
import Layout from '../util/layout';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import AdminService from '../Services/AdminService';
import DoctorService from '../Services/DoctorService';
import { format } from 'date-fns';



const AlertHistory = () => {
 const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState('');
  const [selectedDate, setSelectedDate] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  

  const doctor_user_id = sessionStorage.getItem("UserId");

  useEffect(() => {
    fetchPatients();
    fetchDoctorAlerts(); // default: fetch all alerts for doctor
  }, []);

  const fetchPatients = async () => {
    setIsLoading(true);
    try {
      const response = await AdminService.patients_by_doctor(doctor_user_id);
      setPatients(response.data);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchDoctorAlerts = async (selectedDate) => {
  setIsLoading(true);
  setMessage('');
  let formattedDate = '';
  if (selectedDate) {
    formattedDate = format(new Date(selectedDate), 'dd-MM-yyyy');
  }

  try {
    const res = await DoctorService.getDoctorAlertsByDoctor(formattedDate);

    const alertData = res.data.alerts || [];
    setAlerts(alertData);

    if (alertData.length === 0) {
      setMessage('No alerts found.');
    }

  } catch (error) {
    console.error("Error fetching doctor alerts:", error);

    if (error.response) {
      if (error.response.status === 404) {
        const backendMessage = error.response.data?.message || "No alerts found.";
        setAlerts([]);
        setMessage(backendMessage);
      } else {
        setMessage(`Server error: ${error.response.status}`);
      }
    } else {
      setMessage("Failed to fetch alerts.");
    }
  } finally {
    setIsLoading(false);
  }
};



  const handleSearch = async () => {
  setIsLoading(true);
  setMessage('');

  try {
    let formattedDate = '';
    
    // Defensive date validation
    if (selectedDate) {
      const date = new Date(selectedDate);
      if (!isNaN(date.getTime())) {
        formattedDate = format(date, 'dd-MM-yyyy');
      } else {
        throw new RangeError("Invalid selectedDate value");
      }
    }

    let res;

    if (selectedPatient) {
      
      res = await DoctorService.getAlertsByUserId(selectedPatient, formattedDate);

      if (res.data.alerts) {
        setAlerts(res.data.alerts);
        if (res.data.alerts.length === 0) {
          setMessage('No alerts found for the selected criteria.');
        }
      } else if (res.data.message) {
        setAlerts([]);
        setMessage(res.data.message);
      }

    } else {
      console.log("No patient selected – fetching doctor alerts");
      await fetchDoctorAlerts(selectedDate);
      return;
    }

  } catch (error) {
    console.error("Error fetching filtered alerts:", error);

    if (error instanceof RangeError) {
      setMessage("Invalid date selected.");
    } else if (error.response) {
      if (error.response.status === 404) {
        const backendMessage = error.response.data?.message || "No alerts found.";
        setAlerts([]);
        setMessage(backendMessage);
      } else {
        setMessage(`Server error: ${error.response.status}`);
      }
    } else {
      setMessage("Failed to fetch alerts.");
    }

  } finally {
    setIsLoading(false);
  }
};


  return (
    <Layout title="Alert History" role="doctor">
      <Box p={2}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{xs:12 ,sm:3}}>
            <TextField
              select
              label="Select Patient"
              value={selectedPatient}
              onChange={(e) => setSelectedPatient(e.target.value)}
              fullWidth
            >
              <MenuItem value="">All Patients</MenuItem>
              {patients.map((patient) => (
                <MenuItem key={patient.id} value={patient.id}>
                  {patient.name} ({patient.email})
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid size={{xs:12 ,sm:3}}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DatePicker
                label="Select Date (optional)"
                value={selectedDate}
                onChange={(newDate) => setSelectedDate(newDate)}
                format="dd-MM-yyyy"
                slotProps={{ textField: { fullWidth: true } }}
              />
            </LocalizationProvider>
          </Grid>

          <Grid item xs={12} sm={2}>
            <Button
              variant="contained"
              onClick={handleSearch}
              fullWidth
              sx={{ height: '100%' }}
            >
              Search
            </Button>
          </Grid>
        </Grid>

        <Box mt={4} px={2} maxWidth="800px" mx="auto">
          {isLoading ? (
            <Box display="flex" justifyContent="center" mt={4}>
              <CircularProgress />
            </Box>
          ) : message ? (
            <Typography variant="h6" color="text.secondary" align="center" mb={2}>
              {message}
            </Typography>
          ) : (
            alerts.map((alert) => {
              const severityColor = {
    1: 'green',    // Mild
    2: 'orange',   // Moderate
    3: 'red',      // Severe
  }[alert.alertcode] || 'grey';

  const alertId = alert.alert_id;
  let datePart = 'N/A';
  let timePart = 'N/A';

  if (alertId && alertId.length >= 26) {
    datePart = `${alertId.slice(6, 10)}-${alertId.slice(3, 5)}-${alertId.slice(0, 2)}`;
    timePart = `${alertId.slice(11, 13)}:${alertId.slice(14, 16)}:${alertId.slice(17, 19)}.${alertId.slice(20, 26)}`;
  }

  return (
    <Paper key={alertId} sx={{ p: 3, mb: 3, borderRadius: 2, boxShadow: 2 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Typography variant="h6">{alert.alerttitle}</Typography>
        <Typography variant="body2" sx={{ color: severityColor, fontWeight: 'bold' }}>
          Severity: {alert.severity}
        </Typography>
      </Box>

      <Typography sx={{ mt: 1 }}>{alert.description}</Typography>

      <Box display="flex" justifyContent="space-between" alignItems="center" mt={2}>
                  {alert.alert_username && (
            <Typography variant="body2">Patient: {alert.alert_username}</Typography>
          )}
        <Typography variant="body2">Date: {datePart}</Typography>
        <Typography variant="body2">Time: {timePart}</Typography>
      </Box>
                </Paper>
              );
            })
          )}
        </Box>
      </Box>
    </Layout>
  );
};

export default AlertHistory;
