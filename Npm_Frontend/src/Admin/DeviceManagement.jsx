import React, { useState, useEffect } from 'react';
import Layout from '../util/layout';
import AdminService from '../Services/AdminService';
import { toast, ToastContainer } from 'react-toastify';
import { 
  Box,
  Typography,
  FormControl,
  TextField,
  Button,
  Modal,
  Select,
  MenuItem,
  FormControlLabel,Radio,RadioGroup,
  FormLabel
} from '@mui/material';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { 
  DataGrid,
  GridActionsCellItem 
} from '@mui/x-data-grid';
import { useNavigate } from 'react-router-dom';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions
} from "@mui/material";


const DeviceManagement = () => {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [users, setUsers] = useState([]);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [currentRow, setCurrentRow] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [searchText, setSearchText] = useState("");
const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
const [deviceToDelete, setDeviceToDelete] = useState(null);

  useEffect(() => {
    fetchDevices();
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await AdminService.getAllPatients();
      setUsers(response.data);
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error("Failed to load users");
    }
  };

  const fetchDevices = async () => {
    setIsLoading(true);
    try {
      const response = await AdminService.getAllDevices();
      const devices = response.data;

      const updatedRows = await Promise.all(devices.map(async (device) => {
        if (device.userid) {
          try {
            const userResponse = await AdminService.getUserById(device.userid);
            const user = userResponse.data;
            return {
              ...device,
              username: `${user.name} (${user.email})`
            };
          } catch {
            return {
              ...device,
              username: 'User not found'
            };
          }
        }
        return {
          ...device,
          username: 'Not Assigned',
        };
      }));

      setRows(updatedRows);
    } catch (error) {
      console.error("Error fetching devices:", error);
      toast.error("Failed to load devices");
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditClick = (id) => {
    const rowToEdit = rows.find(row => row.id === id);
    setCurrentRow(rowToEdit);
    setEditModalOpen(true);
  };
const handleDeleteClick = (device) => {
  setDeviceToDelete(device);
  setDeleteDialogOpen(true);
};
const confirmDeleteDevice = async () => {
  try {
    await AdminService.deleteDevice(deviceToDelete.id);
    toast.success("Device deleted successfully");

    setRows(prev =>
      prev.filter(d => d.id !== deviceToDelete.id)
    );
  } catch (error) {
    toast.error(
      error?.response?.data?.error || "Failed to delete device"
    );
  } finally {
    setDeleteDialogOpen(false);
    setDeviceToDelete(null);
  }
};

  const handleModalClose = () => {
    if (!isSaving) {
      setEditModalOpen(false);
      setCurrentRow(null);
    }
  };

  const handleSaveChanges = async () => {
    if (!currentRow) return;
    setIsSaving(true);
    try {
      await AdminService.editDevice(currentRow.id, currentRow);
      toast.success("Device updated successfully");
      setEditModalOpen(false);
      setCurrentRow(null);
      fetchDevices();
    } catch (error) {
      console.error("Error updating device:", error);
      toast.error("Failed to update device");
    } finally {
      setIsSaving(false);
    }
  };

  const columns = [
    { field: "id", headerName: "Sr. No.", width: 100 },
    { field: "mac", headerName: "Mac Id", flex: 1 },
    { field: "type", headerName: "Device Type", flex: 1 },
    { field: "username", headerName: "Assigned To", flex: 1 , 
      renderCell: (params) => {
        const isNotAssigned = params.value === 'Not Assigned';
        return (
          <Typography
            sx={{
            
              fontWeight: isNotAssigned ? 'bold' : 'normal',
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              px: 1,
              borderRadius: 1,
              color: isNotAssigned ? 'error.main' : 'inherit',
            }}
          >
            {params.value}
          </Typography>
        );
      },
    },
{
  field: 'actions',
  type: 'actions',
  headerName: 'Actions',
  width: 120,
  getActions: (params) => [
    <GridActionsCellItem
      icon={<EditOutlinedIcon />}
      label="Edit"
      onClick={(e) => {
        e.stopPropagation();
        handleEditClick(params.id);
      }}
      color="primary"
      key={`edit-${params.id}`}
    />,
    <GridActionsCellItem
      icon={<DeleteOutlineIcon />}
      label="Delete"
      onClick={(e) => {
        e.stopPropagation();
        handleDeleteClick(params.row); // ✅ ROW COMES FROM PARAMS
      }}
      color="error"
      key={`delete-${params.id}`}
    />,
  ],
}


   

  ];

  const filteredRows = rows.filter((row) => {
    if (!searchText) return true;
    return Object.values(row).some(value =>
      value?.toString().toLowerCase().includes(searchText.toLowerCase())
    );
  });

  const handleSearchChange = (event) => {
    setSearchText(event.target.value);
  };

  return (
    <Layout title="Device Management" role="admin">
      <ToastContainer />
      <Box sx={{ display: "flex", alignItems: "center", marginBottom: "10px" }}>
        <Box sx={{ position: 'absolute', top: '80px', right: '20px', zIndex: 1 }}>
          <Button
            variant="contained"
            color="primary"
            onClick={() => navigate('/admin/adddevice')}
            sx={{ 
              textTransform: 'none', 
              backgroundColor: '#009688',
              '&:hover': { backgroundColor: '#64dfdf' }
            }}
          >
            Add Device
          </Button>
        </Box>

        <FormControl variant="standard" sx={{ m: 1, minWidth: 100 }}>
          <Typography variant="h6" sx={{ mr: 1 }}>Search:</Typography>
          <TextField
            variant="standard"
            value={searchText}
            onChange={handleSearchChange}
          />
        </FormControl>
      </Box>

      <div style={{ height: 'calc(100vh - 250px)', width: '100%', padding: '1%' }}>
        <DataGrid
          rows={filteredRows}
          columns={columns}
          loading={isLoading}
          disableRowSelectionOnClick
        />
      </div>

      <Modal
        open={editModalOpen}
        onClose={handleModalClose}
        aria-labelledby="edit-device-modal"
        aria-describedby="edit-device-description"
      >
        <Box 
          sx={{ 
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 400,
            bgcolor: 'background.paper',
            border: '2px solid #000',
            boxShadow: 24,
            p: 4,
            borderRadius: 2,
          }}
        >
          <Typography variant="h6" id="edit-device-modal">Edit Device</Typography>
          
          <TextField
            label="MAC ID"
            variant="outlined"
            fullWidth
            margin="normal"
            value={currentRow?.mac || ''}
            onChange={(e) => setCurrentRow({ ...currentRow, mac: e.target.value })}
            disabled={isSaving}
          />
           {/* Device Type Radio Buttons */}
          <FormControl component="fieldset" sx={{ mb: 2 }}>
            <FormLabel component="legend" sx={{ mb: 1 }}>
              Device Type
            </FormLabel>
            <RadioGroup
              row
              name="type"
              value={currentRow?.type || ''}
              onChange={(e) => setCurrentRow({ ...currentRow, type: e.target.value })}
            >
              <FormControlLabel value="specs" control={<Radio />} label="Specs" />
              <FormControlLabel value="patch" control={<Radio />} label="Patch" />
            </RadioGroup>
          </FormControl>
          
          <FormControl fullWidth margin="normal">
            <Typography variant="subtitle1" sx={{ mb: 1 }}>Assign to User (Optional)</Typography>
            <Select
              name="userid"
              value={currentRow?.userid || ''}
              onChange={(e) => setCurrentRow({ ...currentRow, userid: e.target.value })}
              displayEmpty
              inputProps={{ 'aria-label': 'Assign to User' }}
              size="small"
              disabled={isSaving}
            >
              <MenuItem value="">
                <em>None</em>
              </MenuItem>
              {Array.isArray(users) && users.length > 0 ? (
                users.map((user) => (
                  <MenuItem key={user.id} value={user.id}>
                    {user.name} ({user.email})
                  </MenuItem>
                ))
              ) : (
                <MenuItem disabled>No users available</MenuItem>
              )}
            </Select>
          </FormControl>



          <Button 
            variant="contained" 
            color="primary" 
            onClick={handleSaveChanges}
            sx={{ mt: 2 }}
            disabled={isSaving}
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>
        </Box>
      </Modal>
      <Dialog
  open={deleteDialogOpen}
  onClose={() => setDeleteDialogOpen(false)}
  maxWidth="xs"
  fullWidth
>
  <DialogTitle sx={{ textAlign: "center", fontWeight: 600 }}>
    Confirm Delete
  </DialogTitle>

  <DialogContent>
    <DialogContentText sx={{ textAlign: "center", mt: 1 }}>
      Are you sure you want to delete this device?
      <br />
      <strong>MAC:</strong> {deviceToDelete?.mac}
      <br />
      <strong>Type:</strong> {deviceToDelete?.type}
      <br />
      
    </DialogContentText>
  </DialogContent>

  <DialogActions sx={{ justifyContent: "center", pb: 2 }}>
    <Button
      variant="outlined"
      onClick={() => setDeleteDialogOpen(false)}
    >
      Cancel
    </Button>

    <Button
      variant="contained"
      color="error"
      onClick={confirmDeleteDevice}
    >
      Delete
    </Button>
  </DialogActions>
</Dialog>
    </Layout>
  );
};

export default DeviceManagement;

