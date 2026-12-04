import React, { useState, useEffect } from 'react';
import Layout from '../util/layout';
import { Card2 } from '../util/cards';
import AdminService from '../Services/AdminService';
import { Box, Typography, CircularProgress } from '@mui/material';
import { DataGrid } from "@mui/x-data-grid";
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import Button from '@mui/material/Button';
import { useNavigate } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import EditUserModal from './EditUserModal';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions
} from "@mui/material";


const UserManagement = () => {
  const navigate = useNavigate();

  const [rows, setRows] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState('ADMIN');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [currentRow, setCurrentRow] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [doctors, setDoctors] = useState([]);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
const [deleteUserId, setDeleteUserId] = useState(null);

  const [roleCounts, setRoleCounts] = useState({
    ADMIN: 0,
    PATIENT: 0,
    DOCTOR: 0,
    TRAINER: 0,
  });


  useEffect(() => {
  fetchUsers();
  fetchDoctors();
}, []);


const fetchUsers = async () =>{
    setIsLoading(true);
    AdminService.getAllUsers()
      .then((response) => {
        const userData = response.data;
        setRows(userData);
        
        // Debugging: Log the user data to check its structure
        console.log("Fetched user data:", userData);
        // Initialize counts
        const counts = {
          ADMIN: 0,
          PATIENT: 0,
          DOCTOR: 0,
          TRAINER: 0,
        };
        // Count users by role
        userData.forEach(user => {
          if (user.role in counts) {
            counts[user.role]++;
          } else {
            console.warn(`Unexpected role: ${user.role}`); // Log unexpected roles
          }
        });
        console.log("Role counts:", counts); // Debugging line
        setRoleCounts(counts);
        setIsLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching users:", error);
        setIsLoading(false);
      });
  };
const fetchDoctors = async () => {
  try {
    console.log("🔍 LOADING DOCTORS...");
    const response = await AdminService.getDoctorsAndDetails();
    
    console.log("🔥 RAW API:", response.data); // SEE YOUR ACTUAL DATA
    
    // Handle ALL possible backend formats
    const mappedDoctors = response.data
      .map(doctor => ({
        user_id: doctor.doctor_user_id || doctor.user_id || doctor.id || doctor.doctor_id,
        name: doctor.name || doctor.doctor_name || 'Unknown',
        email: doctor.email || doctor.doctor_email || ''
      }))
      .filter(d => d.user_id !== undefined && d.user_id !== null); // VALID ONLY
    
    console.log("✅ DOCTORS READY:", mappedDoctors);
    setDoctors(mappedDoctors);
  } catch (error) {
    console.error("💥 DOCTORS FAILED:", error);
    setDoctors([]); // Prevents crash
  }
};
const handleEditClick = async (id) => {
  const rowToEdit = rows.find(row => row.id === id);

  if (!rowToEdit) return;

  if (rowToEdit.role === 'PATIENT') {
    try {
      const res = await AdminService.patients_details_by_id(id);

      const patientData = res.data;

      setCurrentRow({
        ...rowToEdit,
        ...patientData,
        role: 'PATIENT',
        patient_id: patientData.patient_id,   // STRICT
       doctor_id: patientData.doctor_id
  ? patientData.doctor_id.toString()
  : ""

      });

    } catch (err) {
      console.error("❌ Failed loading patient:", err);
      toast.error("Failed loading patient details");
    }
  } else {
    setCurrentRow(rowToEdit);
  }

  setEditModalOpen(true);
};
const handleDeleteClick = (userId) => {
  const user = rows.find(r => r.id === userId);

  if (user?.role === "ADMIN") {
    toast.error("Admin users cannot be deleted");
    return;
  }

  setDeleteUserId(userId);
  setIsDeleteDialogOpen(true);
};



const handleModalClose = () => {
  if (!isSaving) {
    setEditModalOpen(false);
    setCurrentRow(null);
  }
};
const confirmDelete = async () => {
  const userToDelete = rows.find(row => row.id === deleteUserId);

  if (userToDelete?.role === "ADMIN") {
    toast.error("Admin users cannot be deleted");
    setIsDeleteDialogOpen(false);
    return;
  }

  try {
    // Find role BEFORE deleting
    const userToDelete = rows.find(row => row.id === deleteUserId);
    const role = userToDelete?.role || "User";

    await AdminService.deleteUser(deleteUserId);

    toast.success(`${role.charAt(0) + role.slice(1).toLowerCase()} deleted successfully`);

    setRows(prev => prev.filter(row => row.id !== deleteUserId));
  } catch (error) {
    toast.error(
      error?.response?.data?.error || "Failed to delete user"
    );
  } finally {
    setIsDeleteDialogOpen(false);
    setDeleteUserId(null);
  }
};


const handleEditChange = (field, value) => {
  console.log(`📝 ${field} updated to:`, value);
  setCurrentRow(prev => ({
    ...prev,
    [field]: value
  }));
};
const cleanNumber = (val) => {
  if (val === undefined || val === null || val === "" || isNaN(val)) {
    return null;
  }
  return Number(val);
};

const handleSaveChanges = async () => {
  if (!currentRow) return;

  setIsSaving(true);

  try {
    if (currentRow.role === 'PATIENT') {
      const payload = {
        gender: currentRow.gender || null,
        blood_group: currentRow.blood_group || null,
        address: currentRow.address || null,
        emergency_contact_name: currentRow.emergency_contact_name || null,
        emergency_contact_number: currentRow.emergency_contact_number || null,
        relation_to_patient: currentRow.relation_to_patient || null,
        date_of_birth: currentRow.date_of_birth || null,
        height: cleanNumber(currentRow.height),
        weight: cleanNumber(currentRow.weight),
        doctor_id: cleanNumber(currentRow.doctor_id) // ✅ doctor.user_id ONLY
      };

      console.log("✅ FINAL PATIENT PAYLOAD:", payload);

      await AdminService.editPatient(currentRow.patient_id, payload);

    } else {
      await AdminService.editUser(currentRow.id, {
        name: currentRow.name,
        mobile_number: currentRow.mobile_number,
        email: currentRow.email,
        role: currentRow.role
      });
    }

    toast.success("Updated successfully");
    setEditModalOpen(false);
    setCurrentRow(null);
    fetchUsers();

  } catch (err) {
    console.error("❌ Update failed:", err.response?.data || err.message);
    toast.error(err.response?.data?.error || "Update failed");
  } finally {
    setIsSaving(false);
  }
};
  const baseColumns = [
    { field: "id", headerName: "Id", flex: 1 ,},
    { field: "name", headerName: "Name", flex: 2 , editable: true},
    { field: "mobile_number", headerName: "Mobile Number", flex: 2, editable: true },
    { field: "email", headerName: "Email", flex: 2 ,editable: true},
    { field: "role", headerName: "Role", flex: 2 ,editable: true},
    {
      field: "edit",
      headerName: "Edit",
      width: 120,
      renderCell: ({ row }) => (
        <Button
          variant="outlined"
          startIcon={<EditOutlinedIcon />}
          size="small"
          onClick={() => handleEditClick(row.id)}
          key={`edit-${row.id}`}
        >
          Edit
        </Button>
      ),
    },
//    {
//   field: "delete",
//   headerName: "Delete",
//   width: 120,
//   renderCell: ({ row }) =>
//     row.role === "ADMIN" ? null : (
//       <Button
//         variant="outlined"
//         color="error"
//         startIcon={<DeleteOutlineIcon />}
//         size="small"
//         onClick={() => handleDeleteClick(row.id)}
//       >
//         Delete
//       </Button>
//     ),
// }

  ];
const deleteColumn = {
  field: "delete",
  headerName: "Delete",
  width: 120,
  renderCell: ({ row }) => (
    <Button
      variant="outlined"
      color="error"
      startIcon={<DeleteOutlineIcon />}
      size="small"
      onClick={() => handleDeleteClick(row.id)}
    >
      Delete
    </Button>
  ),
};

  const columns =
  selectedRole === "ADMIN"
    ? baseColumns
    : [...baseColumns, deleteColumn];

  // Filter rows based on the selected role
  const filteredRows = rows.filter(row => row.role === selectedRole);

  const cards = [
    { title: 'ADMIN', content: roleCounts.ADMIN, bgColor: '#6930c3' },
    { title: 'PATIENT', content: roleCounts.PATIENT, bgColor: '#3f51b5' },
    { title: 'DOCTOR', content: roleCounts.DOCTOR, bgColor: '#64dfdf' },
    { title: 'TRAINER', content: roleCounts.TRAINER, bgColor: '#48bfe3' },
  ];

  return (
    <Layout title="User Management" role="admin">
       <ToastContainer />
      <Box display="flex" gap={1} padding={2} width="100%" minHeight="100%">
      {/* Add User Button */}
      <Box sx={{ position: 'absolute', top: '80px', right: '20px', zIndex: 1 }}>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={() => navigate('/admin/adduser')}
                  sx={{ textTransform: 'none' , backgroundColor: '#009688',
                    '&:hover': {
                      backgroundColor: '#64dfdf' // Darker shade for hover
                    }
                  }}
                >
                  Add User
                </Button>
              </Box>

        {/* Left Column: Role Selection Cards */}
        <Box
          display="flex"
          flexDirection="column"
          gap={1} // Reduced gap between cards
          sx={{
            width: '10%',
            position: 'relative',
            alignItems: 'flex-start',
            marginRight: 1, // Reduced margin from 2 to 1
            minHeight: '100%'
          }}
        >
          {cards.map((card) => (
            <div
              key={card.title}
              onClick={() => setSelectedRole(card.title)}
              style={{ cursor: 'pointer' }}
            >
              <Card2
                title={card.title}
                content={card.content}
                sx={{
                  backgroundColor: card.bgColor,
                  border: selectedRole === card.title ? '3px solid #000000' : 'none',
                  boxShadow: selectedRole === card.title ? '0 0 10px rgba(0, 0, 0, 0.3)' : 'inherit',
                  height: '120px', // Set a fixed height for all cards
                  width: '120px',
                  display: 'flex', // Use flexbox for alignment
                  flexDirection: 'column', // Align content vertically
                  justifyContent: 'center', // Center content vertically
                  alignItems: 'center', // Center content horizontally
                }}
                titleColor="#fff"
                contentColor="#fff"
                isSelected={selectedRole === card.title}
              />
            </div>
          ))}
        </Box>

        {/* Right Column: DataGrid */}
        <Box
          sx={{
            flexGrow: 1,
            minWidth: 300,
            maxWidth: '80%',
            padding: 2,
            overflowY: 'auto',
            marginRight: 2,
            display: 'flex', // Add this line
            flexDirection: 'column', // Add this line
            height: 'calc(100vh - 64px)', // Adjust this value based on your layout (e.g., header height)
          }}
        >
          <Typography variant="h6" gutterBottom >
            {selectedRole} LIST
          </Typography>
          <Box sx={{ flexGrow: 1, width: '100%' }}> {/* Change height to flexGrow */}
            
            <DataGrid
              rows={filteredRows}
              columns={columns}
              loading={isLoading}
              stickyHeader
              rowsPerPageOptions={[10, 20, 50, 100]}
              pagination
              paginationMode="client"
              rowsPerPage={50}
              density="comfortable"
              sx={{
                '& .MuiDataGrid-columnHeaders': {
                  backgroundColor: 'primary.main',
                  color: '#009688',
                },
                '& .MuiDataGrid-pagination': {
                  display: 'flex',
                  justifyContent: 'flex-end',
                  padding: '16px',
                },
                '& .MuiDataGrid-paginationItem': {
                  color: 'primary.main',
                },
              }}
              components={{
                LoadingOverlay: () => (
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.1)' }}>
                    <CircularProgress color="primary" />
                  </div>
                ),
              }}
            />
          </Box>
        </Box>
      </Box>
<Dialog
  open={isDeleteDialogOpen}
  onClose={() => setIsDeleteDialogOpen(false)}
  maxWidth="xs"
  fullWidth
>
  <DialogTitle sx={{ textAlign: "center", fontWeight: 600 }}>
    Confirm Delete
  </DialogTitle>

  <DialogContent>
    <DialogContentText
      sx={{ textAlign: "center", mt: 1 }}
    >
      Are you sure you want to delete this user?
      <br />

    </DialogContentText>
  </DialogContent>

  <DialogActions sx={{ justifyContent: "center", pb: 2 }}>
    <Button
      variant="outlined"
      onClick={() => setIsDeleteDialogOpen(false)}
    >
      Cancel
    </Button>

    <Button
      variant="contained"
      color="error"
      onClick={confirmDelete}
    >
      Delete
    </Button>
  </DialogActions>
</Dialog>

      <EditUserModal
        open={editModalOpen}
        onClose={handleModalClose}
        currentRow={currentRow}
        isSaving={isSaving}
        doctors={doctors}
        onSave={handleSaveChanges}
        onChange={handleEditChange}
      />
    </Layout>
  );
};

export default UserManagement;
