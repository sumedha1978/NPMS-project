
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  Typography,
  Paper,
  CircularProgress,
  Divider,
  Card,
  CardContent,
  Button,
  Box,
  useMediaQuery,
  useTheme,
  Grid

} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import TextField from '@mui/material/TextField';
import { Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import Layout from '../util/layout';
import AdminService from '../Services/AdminService';
import DoctorService from '../Services/DoctorService';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import LiveTrendChart from '../util/LiveTrendChart';
import LiveTrendChartAcc from '../util/LiveTrendChartAcc';
import BarChartForToday from '../util/BarChartLableCount';
import CriticalAlertsCard from '../util/CriticalAlertsCard';
import { useMqttBatchFlex, useMqttBatchAcc } from '../Services/useMqttBatch';
import 'react-datepicker/dist/react-datepicker.css';
import 'flatpickr/dist/themes/material_green.css';
import 'flatpickr/dist/flatpickr.css';
import { IconButton, Tooltip } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';

const AdminPatientDetails = () => {
  const { id } = useParams();

  const theme = useTheme();
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const isMediumScreen = useMediaQuery(theme.breakpoints.between('sm', 'md'));
  

  const [patient, setPatient] = useState(null);
  const [doctor, setDoctor] = useState(null);
  const [alerts, setAlerts] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [patientUserId, setPatientUserId] = useState(null);
  const [patientId, setPatientId] = useState(null);
  const [consultationData, setConsultationData] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [remarkError, setRemarkError] = useState(false);
  const [medicationError, setMedicationError] = useState(false);
  const [newEntry, setNewEntry] = useState({
    date: new Date(),
    medication: '',
    remark: ''
  });
  const [editEntry, setEditEntry] = useState({
    id: null,
    medication: '',
    remark: ''
  });

  const columns = [
    {
      field: 'consultation_date',
      headerName: 'Date',
      width: isSmallScreen ? 100 : 180,
      headerClassName: 'data-grid-header'
    },
    {
      field: 'medication',
      headerName: 'Medication',
      width: isSmallScreen ? 150 : 220,
      headerClassName: 'data-grid-header'
    },
    {
      field: 'doctors_remark',
      headerName: "Doctor's Remark",
      width: isSmallScreen ? 150 : 250,
      headerClassName: 'data-grid-header'
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: isSmallScreen ? 120 : 160,
      sortable: false,
      headerClassName: 'data-grid-header',
      renderCell: (params) => (
        <>
          <Tooltip title="Edit">
            <IconButton
              color="primary"
              onClick={() => handleEdit(params.row)}
              size={isSmallScreen ? "small" : "medium"}
            >
              <EditIcon fontSize={isSmallScreen ? "small" : "medium"} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete">
            <IconButton
              color="error"
              onClick={() => handleDelete(params.row.id)}
              size={isSmallScreen ? "small" : "medium"}
            >
              <DeleteIcon fontSize={isSmallScreen ? "small" : "medium"} />
            </IconButton>
          </Tooltip>
        </>
      )
    }
  ];
  const livedata = useMqttBatchFlex(patient?.user_id);
  const livedataacc = useMqttBatchAcc(patient?.user_id);

  useEffect(() => {
    fetchPatientDetails();
  }, [id]);

  useEffect(() => {
    if (patientUserId && patientId) {
      fetchAterts(patientUserId);
      fetchConsultationHistory(patientId);
    }
  }, [patientUserId, patientId]);

  useEffect(() => {
    fetchDoctor();
  }, []);

  const fetchPatientDetails = async () => {
    setIsLoading(true);
    try {
      const response = await AdminService.patients_details_by_id(id);
      setPatient(response.data);
      setPatientUserId(response.data.user_id);
      setPatientId(response.data.patient_id);
    } catch (error) {
      console.log('Error fetching patient details:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAterts = async (patientUserId) => {
    setIsLoading(true);
    try {
      const response = await DoctorService.getDoctorAlertsforUser(patientUserId);
      setAlerts(response.data);
    } catch (error) {
      console.log('Error fetching alerts', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchDoctor = async () => {
    const DoctorUserId = sessionStorage.getItem("DoctorUserId");
    const response = await DoctorService.getDoctorbyUserId(DoctorUserId);
    if (response?.data) {
      setDoctor(response.data);
      console.log("Doctor Id:", response.data.id);
    }
  };

  const fetchConsultationHistory = async (patientId) => {
    try {
      const res = await DoctorService.getConsultationsByPatient(patientId);
      setConsultationData(res.data);
    } catch (err) {
      console.error("Error fetching consultation history:", err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this consultation?')) return;
    try {
      await DoctorService.deleteConsultation(id);
      toast.success('Deleted successfully');
      await fetchConsultationHistory(patientId);
    } catch (error) {
      console.error('Delete failed:', error);
      toast.error('Delete failed');
    }
  };

  const handleRowUpdate = async (updatedRow, oldRow) => {
    try {
      const { id, ...dataToUpdate } = updatedRow;
      await DoctorService.updateConsultation(updatedRow.id, dataToUpdate);
      toast.success('Updated successfully');
      await fetchConsultationHistory(patientId);
      return updatedRow;
    } catch (error) {
      console.error('Update failed:', error);
      toast.error('Update failed');
      return oldRow;
    }
  };

  const handleAddConsultation = async () => {
    if (!newEntry.remark.trim()) {
      setRemarkError(true);
      // toast.error("Doctor's Remark is required");
      return;
    }
    setRemarkError(false);
    try {
      const payload = {
        patient_id: patient?.patient_id,
        doctor_id: doctor?.id,
        consultation_date: new Date(),
        medication: newEntry.medication,
        doctors_remark: newEntry.remark
      };

      console.log('Submitting:', payload);
      const res = await DoctorService.addConsultation(payload);
      console.log('API response:', res);

      setOpenDialog(false);
      setNewEntry({ date: new Date(), medication: '', remark: '' });
      await fetchConsultationHistory(patientId);
      toast.success('Entry added');
    } catch (err) {
      console.error('Add failed:', err);
      toast.error('Failed to add entry');
    }
  };

  const handleEdit = (row) => {
    setEditEntry({
      id: row.id,
      medication: row.medication,
      remark: row.doctors_remark
    });
    setOpenEditDialog(true);
    setMedicationError(false);
    setRemarkError(false);
  };

  const handleUpdateConsultation = async () => {
    let hasError = false;
    if (!editEntry.medication.trim()) {
      setMedicationError(true);
      hasError = true;
    }
    if (!editEntry.remark.trim()) {
      setRemarkError(true);
      hasError = true;
    }
    if (hasError) return;

    try {
      const dataToUpdate = {
        medication: editEntry.medication,
        doctors_remark: editEntry.remark
      };
      await DoctorService.updateConsultation(editEntry.id, dataToUpdate);
      toast.success('Updated successfully');
      setOpenEditDialog(false);
      setEditEntry({ id: null, medication: '', remark: '' });
      await fetchConsultationHistory(patientId);
    } catch (error) {
      console.error('Update failed:', error);
      toast.error('Update failed');
    }
  };

  return (
    <Layout title="Patient Details" role="admin">
      <ToastContainer />
      {isLoading ? (
        <Box display="flex" justifyContent="center" mt={4}>
          <CircularProgress />
        </Box>
      ) : patient ? (
        <Box sx={{ 
          display: 'flex', 
          flexDirection: 'column', 
          gap: 2, 
          mt: 2, 
          px: isSmallScreen ? 1 : 3,
          width: '100%',
          maxWidth: '100vw',
          overflowX: 'hidden'
        }}>
          {/* Main content container */}
          <Box sx={{ 
            display: 'flex', 
            flexDirection: isSmallScreen ? 'column' : 'row', 
            gap: 2,
            width: '100%'
          }}>
            {/* Left column - Patient info and consultation history */}
            <Box sx={{ 
              flex: 1, 
              minWidth: isSmallScreen ? '100%' : '300px',
              display: 'flex',
              flexDirection: 'column',
              gap: 2
            }}>
              {/* Patient Information */}
                       
                                    <Paper
                                          elevation={3}
                                          sx={{        
                                          p: 4,
                                          borderRadius: 2,
                                          backgroundColor: '#f0feff',
                                          width :"100%" ,
                                          }}
                                          >
                                          <Typography variant="h5" fontWeight="bold" gutterBottom>
                                          Patient Information
                                          </Typography>
                                          <Divider sx={{ mb: 3 }} />

                                          {/* Personal Info */}
                                            <Grid container spacing={2}>
                                            <Grid  size={{xs:12 ,sm:6}}>
                                            <Typography><strong>Patient ID:</strong> {patient.patient_id || 'N/A'}</Typography>
                                            </Grid>
                                            <Grid  size={{xs:12 ,sm:6}}>
                                            <Typography><strong>Name:</strong> {patient.name || 'N/A'}</Typography>
                                            </Grid>
                                            <Grid  size={{xs:12 ,sm:6}}>
                                            <Typography><strong>Age:</strong> {patient.age || 'N/A'}</Typography>
                                            </Grid>
                                            <Grid  size={{xs:12 ,sm:6}}>
                                            <Typography><strong>DOB:</strong> {patient.date_of_birth || 'N/A'}</Typography>
                                            </Grid>
                                            <Grid  size={{xs:12 ,sm:6}}>
                                            <Typography><strong>Gender:</strong> {patient.gender || 'N/A'}</Typography>
                                            </Grid>
                                            <Grid  size={{xs:12 ,sm:6}}>
                                            <Typography><strong>Blood Group:</strong> {patient.blood_group || 'N/A'}</Typography>
                                            </Grid>
                                            </Grid>

                                            {/* Contact Info */}
                                            <Divider sx={{ my: 3 }} />
                                            <Typography variant="h6" fontWeight="bold" gutterBottom>
                                            Contact Info
                                            </Typography>
                                            <Grid container spacing={2}>
                                            <Grid  size={{xs:12 ,sm:6}}>
                                            <Typography><strong>Email:</strong> {patient.email || 'N/A'}</Typography>
                                            </Grid>
                                            <Grid  size={{xs:12 ,sm:6}}>
                                            <Typography><strong>Mobile Number:</strong> {patient.mobile_number || 'N/A'}</Typography>
                                            </Grid>
                                            <Grid size = {{xs:12}}>
                                            <Typography><strong>Address:</strong> {patient.address || 'N/A'}</Typography>
                                            </Grid>
                                            </Grid>

                                            {/* Medical Info */}
                                            <Divider sx={{ my: 3 }} />
                                            <Typography variant="h6" fontWeight="bold" gutterBottom>
                                            Medical Info
                                            </Typography>
                                            <Grid container spacing={2}>
                                            <Grid  size={{xs:12 ,sm:6}}>
                                            <Typography><strong>Height (cm):</strong> {patient.height || 'N/A'}</Typography>
                                            </Grid>
                                            <Grid  size={{xs:12 ,sm:6}}>
                                            <Typography><strong>Weight (kg):</strong> {patient.weight || 'N/A'}</Typography>
                                            </Grid>
                                            </Grid>

                                            {/* Emergency Contact */}
                                            <Divider sx={{ my: 3 }} />
                                            <Typography variant="h6" fontWeight="bold" gutterBottom>
                                            Emergency Contact
                                            </Typography>
                                            <Grid container spacing={2}>
                                            <Grid  size={{xs:12 ,sm:6}}>
                                            <Typography><strong>Name:</strong> {patient.emergency_contact_name || 'N/A'}</Typography>
                                            </Grid>
                                            <Grid  size={{xs:12 ,sm:6}}>
                                            <Typography><strong>Number:</strong> {patient.emergency_contact_number || 'N/A'}</Typography>
                                            </Grid>
                                            <Grid  size={{xs:12 ,sm:6}}>
                                            <Typography><strong>Relation:</strong> {patient.relation_to_patient || 'N/A'}</Typography>
                                            </Grid>
                                            </Grid>

                                    </Paper>
                                 


              {/* Consultation history */}
              <Card elevation={3} sx={{ width: '100%', p: isSmallScreen ? 1 : 2 }}>
                <Box sx={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  mb: 2,
                  flexDirection: isSmallScreen ? 'column' : 'row',
                  gap: isSmallScreen ? 1 : 0
                }}>
                  <Typography variant="h6" fontWeight="bold">
                    📝 Consultation History
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => {
                      setOpenDialog(true);
                      setRemarkError(false);
                    }}
                    size={isSmallScreen ? "small" : "medium"}
                    sx={{ mt: isSmallScreen ? 1 : 0 }}
                  >
                    Add Entry
                  </Button>
                </Box>

                <Divider sx={{ mb: 2 }} />

                <Box sx={{ 
                  height: isSmallScreen ? 300 : 400,
                  width: '100%',
                  '& .data-grid-header': {
                    backgroundColor: theme.palette.mode === 'dark' ? '#1E1E1E' : '#f5f5f5',
                  }
                }}>
                  {consultationData ? (
                    <DataGrid
                      rows={consultationData ?? []}
                      columns={columns}
                      getRowId={(row) => row.id}
                      pageSize={5}
                      rowsPerPageOptions={[5]}
                      disableSelectionOnClick
                    />
                  ) : (
                    <CircularProgress />
                  )}
                </Box>
              </Card>

              {/* Dialog */}
              <Dialog 
                open={openDialog} 
                onClose={() => {
                  setOpenDialog(false);
                  setRemarkError(false);
                }}
                fullWidth
                maxWidth="sm"
              >
                <DialogTitle>Add Consultation Entry</DialogTitle>
                <DialogContent>
                  <TextField
                    label="Medication"
                    fullWidth
                    margin="normal"
                    multiline
                    minRows={3}
                    value={newEntry.medication}
                    onChange={(e) => setNewEntry({ ...newEntry, medication: e.target.value })}
                    required
                    error={remarkError}
                    helperText={remarkError ? "This field is required" : ""}
                  />
                  <TextField
                    label="Doctor's Remark"
                    fullWidth
                    margin="normal"
                    multiline
                    minRows={3}
                    value={newEntry.remark}
                    onChange={(e) => {
                      setNewEntry({ ...newEntry, remark: e.target.value });
                      if (remarkError) setRemarkError(false);
                    }}
                    required
                    error={remarkError}
                    helperText={remarkError ? "This field is required" : ""}
                  />
                </DialogContent>
                <DialogActions>
                  <Button onClick={() => {
                    setOpenDialog(false);
                    setRemarkError(false);
                  }}>Cancel</Button>
                  <Button variant="contained" onClick={handleAddConsultation}>Add</Button>
                </DialogActions>
              </Dialog>

              {/* Edit Dialog */}
              <Dialog
                open={openEditDialog}
                onClose={() => {
                  setOpenEditDialog(false);
                  setMedicationError(false);
                  setRemarkError(false);
                }}
                fullWidth
                maxWidth="sm"
              >
                <DialogTitle>Edit Consultation Entry</DialogTitle>
                <DialogContent>
                  <TextField
                    label="Medication"
                    fullWidth
                    margin="normal"
                    multiline
                    minRows={3}
                    value={editEntry.medication}
                    onChange={(e) => {
                      setEditEntry({ ...editEntry, medication: e.target.value });
                      if (medicationError) setMedicationError(false);
                    }}
                    required
                    error={medicationError}
                    helperText={medicationError ? "This field is required" : ""}
                  />
                  <TextField
                    label="Doctor's Remark"
                    fullWidth
                    margin="normal"
                    multiline
                    minRows={3}
                    value={editEntry.remark}
                    onChange={(e) => {
                      setEditEntry({ ...editEntry, remark: e.target.value });
                      if (remarkError) setRemarkError(false);
                    }}
                    required
                    error={remarkError}
                    helperText={remarkError ? "This field is required" : ""}
                  />
                </DialogContent>
                <DialogActions>
                  <Button onClick={() => {
                    setOpenEditDialog(false);
                    setMedicationError(false);
                    setRemarkError(false);
                  }}>Cancel</Button>
                  <Button variant="contained" onClick={handleUpdateConsultation}>Update</Button>
                </DialogActions>
              </Dialog>
            </Box>

            {/* Right column - Widgets */}
            <Box sx={{
              flex: 1,
              minWidth: isSmallScreen ? '100%' : '300px',
              display: 'flex',
              flexDirection: 'column',
              gap: 2
            }}>
              {/* Critical Alerts */}
              <Card elevation={3} sx={{ 
                height: isSmallScreen ? 'auto' : 300,
                minHeight: isSmallScreen ? 200 : 300,
                display: 'flex',
                flexDirection: 'column'
              }}>
                <CardContent sx={{ 
                  flex: '1 1 auto', 
                  overflow: 'hidden',
                  p: isSmallScreen ? 1 : 2
                }}>
                  <Typography variant="h6" fontWeight="bold" gutterBottom>
                    ⚠️ Critical Alerts
                  </Typography>
                  <Box sx={{ 
                    height: isSmallScreen ? 'auto' : 'calc(100% - 40px)',
                    maxHeight: isSmallScreen ? 300 : 'none',
                    overflowY: 'auto',
                    pr: 0.5
                  }}>
                    <CriticalAlertsCard alerts={alerts} />
                  </Box>
                </CardContent>
              </Card>

              {/* Live Trend Chart For Flex */}
              <Card elevation={3} sx={{ 
                flex: '1 1 auto',
                minHeight: isSmallScreen ? 250 : 300
              }}>
                <CardContent sx={{ 
                  height: '100%',
                  p: isSmallScreen ? 1 : 2
                }}>
                  <Typography variant="h6" fontWeight="bold" gutterBottom>
                    📈 Live Trend For Flex
                  </Typography>
                  <Box sx={{ 
                    height: isSmallScreen ? 200 : 'calc(100% - 40px)',
                    width: '100%'
                  }}>
                    <LiveTrendChart data={livedata} />
                  </Box>
                </CardContent>
              </Card>

              {/* Live Trend Chart For Specs */}
              <Card elevation={3} sx={{ 
                flex: '1 1 auto',
                minHeight: isSmallScreen ? 250 : 300
              }}>
                <CardContent sx={{ 
                  height: '100%',
                  p: isSmallScreen ? 1 : 2
                }}>
                  <Typography variant="h6" fontWeight="bold" gutterBottom>
                    📈 Live Trend For Specs
                  </Typography>
                  <Box sx={{ 
                    height: isSmallScreen ? 200 : 'calc(100% - 40px)',
                    width: '100%'
                  }}>
                    <LiveTrendChartAcc data={livedataacc} />
                  </Box>
                </CardContent>
              </Card>

              {/* Alert Bar Chart */}
              <Card elevation={3} sx={{ 
                height: isSmallScreen ? 'auto' : 400,
                minHeight: isSmallScreen ? 250 : 400,
                display: 'flex',
                flexDirection: 'column'
              }}>
                <CardContent sx={{ 
                  flex: '1 1 auto', 
                  overflow: 'hidden',
                  p: isSmallScreen ? 1 : 2
                }}>
                  <Typography variant="h6" fontWeight="bold" gutterBottom>
                    🚨 Alerts Summary
                  </Typography>
                  <Box sx={{ 
                    height: isSmallScreen ? 200 : 'calc(100% - 40px)',
                    width: '100%'
                  }}>
                    <BarChartForToday userId={patientUserId} />
                  </Box>
                </CardContent>
              </Card>
            </Box>
          </Box>
        </Box>
      ) : (
        <Typography variant="h6" color="text.secondary" align="center" sx={{ mt: 4 }}>
          No patient details found.
        </Typography>
      )}
    </Layout>
  );
};
export default AdminPatientDetails;