import React, { useState,useEffect } from 'react';
import Layout from '../util/layout';
import AdminService from '../Services/AdminService';
import { toast, ToastContainer } from 'react-toastify'
import {  Box,
  Typography,
  useTheme,
  Fab,
  Select,
  MenuItem,
  InputLabel,
  FormControl,
  Modal,
  TextField,
  Button,
  Paper,
  CircularProgress,
  Grid,
  IconButton,
} from '@mui/material'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';

import { DataGrid } from "@mui/x-data-grid";


const UserManagement1 = () => {

  const [rows, setRows] = useState([]);
  const [filterRole, setFilterRole] = useState("All");
  const [searchText, setSearchText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [openEditModal, setOpenEditModal] = useState(false);

  const handleOpenModal = () => {
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
  };

  const [user, setUser] = useState({
    name: "",
    mobile_number: "",
    email: "",
    password: "",
    role: "patient", // Default role
  });

  const [editUser, setEditUser] = useState({
    id: "",
    name: "",
    mobile_number: "",
    email: "",
    password: "",
    role: "patient", // Default role
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUser((prevUser) => ({
      ...prevUser,
      [name]: value,
    }));
  };
  

  // ---------------------------------table-------------------------------

  const columns = [
    { field: "id", headerName: "Sr. No.", width: 100 },
    {
      field: "name",
      headerName: "Name",
      flex: 1,
      cellClassName: "name-column--cell",
    },
    { field: "mobile_number", headerName: "Mobile Number", flex: 1 },

    { field: "email", headerName: "Email", flex: 1 },
    { 
      field: "role",
      headerName: "Role",
      flex: 1,
    
    },
     
    {
      field: "edit",
      headerName: "Edit",
      width: 120,
      renderCell: ({ row }) => (
        <Button
          variant="outlined"
          // onClick={() => handleEdit(row.id)}
          startIcon={<EditOutlinedIcon />}
          size="small"
          // sx={{
          //   backgroundColor: colors.blueAccent[600],
          //   color: colors.grey[100],
          //   fontSize: "14px",
          //   fontWeight: "bold",
          //   padding: "10px 20px",
          //   "&:hover": {
          //     // Apply styles on hover
          //     bgcolor: colors.blueAccent[600], // Change background color
          //     boxShadow: "0 0 10px 5px rgba(255, 255, 255, 0.5)", // Apply box shadow
          //   },
          // }}
        >
          Edit
        </Button>
      ),
    },
  ];


    useEffect(() => {
      setIsLoading(true);
      AdminService.getAllUsers()
        .then((response) => {
          setRows(response.data);
          setIsLoading(false); // Set isLoading to false after data is fetched
        })
        .catch((error) => {
          console.error("Error fetching users:", error);
          setIsLoading(false); // Ensure isLoading is set to false even on error
        });
    }, [openModal,openEditModal]);
  
    //const filteredRows = filterRole === 'All' ? rows : rows.filter(row => row.role === filterRole);
    const filteredRows = rows.filter((row) => {
      if (filterRole !== "All" && row.role !== filterRole) {
        return false;
      }
      if (
        searchText &&
        Object.values(row).some(
          (value) =>
            value &&
            value.toString().toLowerCase().includes(searchText.toLowerCase())
        )
      ) {
        return true;
      }
      return !searchText;
    });
  
    const handleFilterChange = (event) => {
      setFilterRole(event.target.value);
    };
  
    const handleSearchChange = (event) => {
      setSearchText(event.target.value);
    };


  
  

  return (
    <Layout title="User  Management" role="admin">
      <Box
              sx={{
                display: "flex",
                alignItems: "center",
                marginBottom: "10px",
              }}
            >
              {/* Role Select */}
              <FormControl variant="standard" sx={{ m: 1, minWidth: 100 }}>
                <Typography variant="h6" sx={{ mr: 1 }}>
                  Role:
                </Typography>
                <Select
                  labelId="demo-simple-select-label"
                  id="demo-simple-select"
                  label="Role"
                  value={filterRole}
                  onChange={handleFilterChange}
                  sx={{
                    ml: 1,
                    minWidth: "120px",
                    "& .MuiInputBase-root": {
                      color: "inherit", // Maintain text color
                    },
                    "& .MuiInput-underline:before": {
                      borderBottomColor: "currentColor", // Maintain underline color
                    },
                    "& .MuiInput-underline:hover:not(.Mui-disabled):before": {
                      borderBottomColor: "currentColor", // Maintain underline color on hover
                    },
                    "& .MuiInput-underline:after": {
                      borderBottomColor: "currentColor", // Maintain underline color after typing
                    },
                  }}
                >
                  <MenuItem value="All">All</MenuItem>
                  <MenuItem value="ADMIN">Admin</MenuItem>
                  <MenuItem value="PATIENT">Patient</MenuItem>
                  <MenuItem value="DOCTOR">Doctor</MenuItem>
                  <MenuItem value="TRAINER">Trainer</MenuItem>
                </Select>
              </FormControl>

              {/* Search TextField */}
              <FormControl variant="standard" sx={{ m: 1, minWidth: 100 }}>
                <Typography variant="h6" sx={{ mr: 1 }}>
                  Search:
                </Typography>
                <TextField
                  variant="standard"
                  value={searchText}
                  onChange={handleSearchChange}
                  sx={{
                    ml: 1,
                    "& .MuiInputBase-root": {
                      color: "inherit", // Maintain text color
                    },
                    "& .MuiInput-underline:before": {
                      borderBottomColor: "currentColor", // Maintain underline color
                    },
                    "& .MuiInput-underline:hover:not(.Mui-disabled):before": {
                      borderBottomColor: "currentColor", // Maintain underline color on hover
                    },
                    "& .MuiInput-underline:after": {
                      borderBottomColor: "currentColor", // Maintain underline color after typing
                    },
                  }}
                />
              </FormControl>
            </Box>

              {/* Table */}
              
            <div
              style={{
                height: `calc(100vh - 250px)`,
                width: "100%",
                padding: "1%",
              }}
            >
              <DataGrid
                rows={filteredRows}
                columns={columns}
                stickyHeader
                
              />
            </div>
      
    </Layout>
  );
};

export default UserManagement1;
