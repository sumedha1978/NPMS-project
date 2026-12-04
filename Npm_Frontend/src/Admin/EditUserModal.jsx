import React from 'react';
import { Box, Typography, Modal, TextField, Select, MenuItem, FormControl, InputLabel, Button, Grid , FormLabel} from '@mui/material';
import { useEffect } from 'react';

const EditUserModal = ({ open, onClose, currentRow, isSaving, doctors, onSave, onChange }) => {
  const handleFieldChange = (field, value) => {
    onChange(field, value);
  };
// const EditUserModal = ({ open, onClose, currentRow, isSaving, doctors, onSave, onChange }) => {
//   const [localRow, setLocalRow] = React.useState(null);

//   React.useEffect(() => {
//     setLocalRow(currentRow);
//   }, [currentRow]);

useEffect(() => {
  console.log("currentRow updated:", currentRow);
}, [currentRow]);

  return (
    <Modal
      open={open}
      onClose={onClose}
      aria-labelledby="edit-user-modal"
      aria-describedby="edit-user-description"
    >
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 700,
          maxHeight: '90vh',
          overflowY: 'auto',
          bgcolor: 'background.paper',
          border: '2px solid #000',
          boxShadow: 24,
          p: 3,
          borderRadius: 2,
        }}
      >
        <Typography variant="h6" id="edit-user-modal" sx={{ mb: 2 }}>Edit User</Typography>

        <Typography variant="subtitle1" sx={{ mb: 1 }}>Basic Information</Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Name"
              variant="outlined"
              fullWidth
              value={currentRow?.name || ''}
              onChange={(e) => handleFieldChange('name', e.target.value)}
              disabled={isSaving}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Mobile Number"
              variant="outlined"
              fullWidth
              value={currentRow?.mobile_number || ''}
              onChange={(e) => handleFieldChange('mobile_number', e.target.value)}
              disabled={isSaving}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              label="Email"
              variant="outlined"
              fullWidth
              value={currentRow?.email || ''}
              onChange={(e) => handleFieldChange('email', e.target.value)}
              disabled={isSaving}
            />
          </Grid>
        </Grid>

        {currentRow?.role === 'PATIENT' && (
          <>
            <Typography variant="h6" sx={{ mt: 3, mb: 1 }}>
              Patient Details
            </Typography>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={4}>
                <TextField
                  label="Gender"
                  fullWidth
                  value={currentRow?.gender || ''}
                  onChange={(e) => handleFieldChange('gender', e.target.value)}
                  disabled={isSaving}
                />
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField
                  label="Blood Group"
                  fullWidth
                  value={currentRow?.blood_group || ''}
                  onChange={(e) => handleFieldChange('blood_group', e.target.value)}
                  disabled={isSaving}
                />
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField
                  label="Date of Birth"
                  type="date"
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  value={currentRow?.date_of_birth || ''}
                  onChange={(e) => handleFieldChange('date_of_birth', e.target.value)}
                  disabled={isSaving}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="Height (cm)"
                  type="number"
                  fullWidth
                  value={currentRow?.height || ''}
                  onChange={(e) => handleFieldChange('height', e.target.value)}
                  disabled={isSaving}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="Weight (kg)"
                  type="number"
                  fullWidth
                  value={currentRow?.weight || ''}
                  onChange={(e) => handleFieldChange('weight', e.target.value)}
                  disabled={isSaving}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  label="Address"
                  fullWidth
                  multiline
                  rows={2}
                  value={currentRow?.address || ''}
                  onChange={(e) => handleFieldChange('address', e.target.value)}
                  disabled={isSaving}
                />
              </Grid>
            </Grid>

          {/* ================= Emergency Contact ================= */}
<Typography variant="h6" sx={{ mt: 3, mb: 1 }}>
  Emergency Contact
</Typography>

<Grid container spacing={2}>
  <Grid item xs={12} sm={6}>
    <TextField
      label="Contact Name"
      fullWidth
      value={currentRow?.emergency_contact_name || ""}
      onChange={(e) =>
        handleFieldChange("emergency_contact_name", e.target.value)
      }
      disabled={isSaving}
    />
  </Grid>

  <Grid item xs={12} sm={6}>
    <TextField
      label="Contact Number"
      fullWidth
      value={currentRow?.emergency_contact_number || ""}
      onChange={(e) =>
        handleFieldChange("emergency_contact_number", e.target.value)
      }
      disabled={isSaving}
    />
  </Grid>
</Grid>
{/* ================= Attending Doctor ================= */}
<Typography variant="h6" sx={{ mt: 4, mb: 1 }}>
  Attending Doctor
</Typography>

<Grid >
  <Grid item xs={12}>  
    <FormControl fullWidth>
      <InputLabel id="doctor-label">
        Assigned Doctor
      </InputLabel>

      <Select
        labelId="doctor-label"
        label="Assigned Doctor"
        value={
          currentRow?.doctor_id
            || currentRow.doctor_id.toString()
            
        }
        onChange={(e) =>
          onChange("doctor_id", e.target.value)
        }
      >
        <MenuItem value="">
          <em>No Doctor Assigned</em>
        </MenuItem>

        {doctors.map((doctor) => (
          <MenuItem
            key={doctor.user_id}
            value={doctor.user_id.toString()}
          >
            {doctor.name}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  </Grid>
</Grid>

          </>
        )}

        <Button
          variant="contained"
          color="primary"
          onClick={onSave}
          sx={{ mt: 2 }}
          disabled={isSaving}
        >
          {isSaving ? 'Saving...' : 'Save Changes'}
        </Button>
      </Box>
    </Modal>
  );
};

export default EditUserModal;