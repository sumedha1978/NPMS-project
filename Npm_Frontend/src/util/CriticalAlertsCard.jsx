import React, { useState, useEffect } from 'react';
import { Alert, AlertTitle, IconButton, Box , Typography,Tooltip} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import axios from 'axios';
import DataService from '../Services/DataService';

const CriticalAlertsCard = ({ alerts }) => {
  const [visibleAlerts, setVisibleAlerts] = useState([]);

  // ✅ Sync visibleAlerts when alerts prop changes
  useEffect(() => {
    if (Array.isArray(alerts)) {
      setVisibleAlerts(alerts);
    }
  }, [alerts]);

  const getSeverity = (code) => {
    switch (code) {
      case 1: return 'error';   // Critical
      case 2: return 'warning'; // Moderate
      case 3: return 'info';    // Mild
      default: return 'info';
    }
  };

  const handleClose = async (alertId) => {
    try {
      DataService.markAlertAsReadForDoctor(alertId);
      setVisibleAlerts(prev => prev.filter(alert => alert.id !== alertId));
    } catch (error) {
      console.error('Failed to mark alert as read:', error);
    }
  };

  const formatAlertIdToDateTime = (id) => {
  if (!id || typeof id !== 'string') return 'Invalid Date';

  // Expecting format: dd-mm-yyyy_hh-mm-ss-mmmmmm
  const [datePart, timePart] = id.split('_');
  if (!datePart || !timePart) return 'Invalid Date';

  const [day, month, year] = datePart.split('-').map(Number);
  const [hour, minute, second, micro] = timePart.split('-').map(Number);

  // JavaScript only supports up to milliseconds, so ignore microsecond detail
  const date = new Date(year, month - 1, day, hour, minute, second);

  // Format to readable string
  return date.toLocaleString('en-GB');  // or use 'en-US' if preferred
};


  if (!Array.isArray(visibleAlerts)) {
    return (
      <Alert severity="warning">
        <AlertTitle>Error</AlertTitle>
        Invalid data format for alerts.
      </Alert>
    );
  }

  if (visibleAlerts.length === 0) {
    return (
        <Box textAlign="center" py={3}>
  <Typography
    variant="h6"
    fontWeight="600"
        color="text.primary"

    sx={{ fontSize: '1.25rem', mb: 1 }}
  >
    ✅ No Critical Alerts
  </Typography>
  <Typography
    variant="body2"
    color="text.secondary"
    sx={{ fontStyle: 'italic', fontSize: '0.95rem' }}
  >
    Everything looks good. Stay consistent!
  </Typography>
</Box>
    );
  }

  return (
    <div>
      {visibleAlerts.map((alert) => (
        <Alert
          severity={getSeverity(alert.alertcode)}
          key={alert.id}
          style={{ marginBottom: '10px' }}
          action={
            <Tooltip title="Mark as read">
            <IconButton
              aria-label="close"
              color="inherit"
              size="small"
              onClick={() => handleClose(alert.id)}
            >
              <CloseIcon fontSize="inherit" />
            </IconButton>
            </Tooltip>
          }
        >
          <AlertTitle>{alert.alerttitle || alert.severity}</AlertTitle>
           Date Time: {formatAlertIdToDateTime(alert.id)}
        </Alert>
      ))}
    </div>
  );
};

export default CriticalAlertsCard;
