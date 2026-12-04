import React from 'react';
import {
  Card,
  CardHeader,
  CardContent,
  CardActions,
  Typography,
  Button,
  Avatar,
  Divider,
  Box
} from '@mui/material';
import { Email, Phone } from '@mui/icons-material'; // Import icons
import { useNavigate } from 'react-router-dom';

const Card1 = ({ id, name, age, mobile_number,email, gender, blood_group }) => {
  const navigate = useNavigate();
  const role = sessionStorage.getItem('Role');

  const handleViewDetails = () => {
    if (role === 'doctor') {
      navigate(`/doctor/patients/${id}`);
    } else if (role === 'admin') {
      navigate(`/admin/patientdetails/${id}`);
    }
  };


  const nameInitial = name ? name.charAt(0).toUpperCase() : '?';

  return (
      <Card
      sx={{
    width: '100%',
    height: '100%',
    borderRadius: 2,
    boxShadow: 3,
    padding: 2,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    transition: '0.3s',
    '&:hover': {
      boxShadow: 6,
      transform: 'scale(1.02)',
    },
  }}
    >
      <CardHeader
        avatar={<Avatar sx={{ bgcolor: '#009688' }}>{nameInitial}</Avatar>}
        title={
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            {name.toUpperCase()}
          </Typography>
        }
        subheader={
          <Box>
            <Typography variant="body2" color="text.secondary">
              <Email sx={{ fontSize: 'small', verticalAlign: 'middle', marginRight: 0.5 }} />
              {email ?? 'No Email'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              <Phone sx={{ fontSize: 'small', verticalAlign: 'middle', marginRight: 0.5 }} />
              {mobile_number ?? 'No Mobile'}
            </Typography>
          </Box>
        }
      />
      <CardContent>
        <Typography variant="body2">
          <strong>Age:</strong> {age ?? 'N/A'}
        </Typography>
        <Typography variant="body2">
          <strong>Gender:</strong> {gender ?? 'N/A'}
        </Typography>
        <Typography variant="body2">
          <strong>Blood Group:</strong> {blood_group ?? 'N/A'}
        </Typography>
      </CardContent>
      <CardActions>
        <Button size="small" color="primary" onClick={handleViewDetails}>
          View Details
        </Button>
      </CardActions>
    </Card>
  );
};





const Card2 = ({
  title,
  content,
  sx = {},
  titleColor = '#fff',
  contentColor = '#fff',
  isSelected = false,
}) => {
  return (
    <Card 
      sx={{ 
         width: '100%',
         height: '100%',
        borderRadius: 2, 
        boxShadow: 3,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        p: 2,
        transition: 'all 0.3s ease',
        '&:hover': {
          backgroundColor: '#e0f7fa',
          transform: 'translateY(-2px) scale(1.02)',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
          '& .MuiCardHeader-title': {
            color: '#00796b !important',
          },
          '& .MuiTypography-body1': {
            color: '#00796b !important',
          }
        },
        ...sx 
      }}
    >
      <CardHeader 
        title={title} 
        sx={{ 
          color: titleColor,
          py: 0.5,
          transition: 'color 0.3s ease',
          '& .MuiCardHeader-title': {
            fontSize: '0.95rem',
            fontWeight: 900
          }
        }}
      />
      <CardContent sx={{ p: 1, mt: 0.5 }}>
        <Typography 
          variant="body1" 
          sx={{ 
            color: contentColor,
            transition: 'color 0.3s ease',
            '&.MuiTypography-body1': {
              fontSize: '0.90rem',
              fontWeight: 600
            }
          }}
        >
          {content}
        </Typography>
      </CardContent>
    </Card>
  );
};

const Card3 = ({ Doctor_userid, doctor_id, email, mobile_number, name, specialization }) => {
  const navigate = useNavigate();
  const doctorUserid = Doctor_userid
  const handleViewDetails = () => {
    navigate(`/admin/patients/${doctorUserid}`); // Or change path based on your routing structure
  
  };

  const nameInitial = name ? name.charAt(0).toUpperCase() : '?';

  return (
    <Card
      sx={{ 
         width: '100%',
         height: '100%',
        borderRadius: 2, 
        boxShadow: 3,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        p: 2,
        transition: 'all 0.3s ease',
        '&:hover': {
          backgroundColor: '#e0f7fa',
          transform: 'translateY(-2px) scale(1.02)',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
          '& .MuiCardHeader-title': {
            color: '#00796b !important',
          },
          '& .MuiTypography-body1': {
            color: '#00796b !important',
          }
        }
        
      }}
    >
      <CardHeader
        avatar={<Avatar sx={{ bgcolor: '#1976d2' }}>{nameInitial}</Avatar>}
        title={
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            {name.toUpperCase()}
          </Typography>
        }
        subheader={
          <Box>
            <Typography variant="body2" color="text.secondary">
              <Email sx={{ fontSize: 'small', verticalAlign: 'middle', marginRight: 0.5 }} />
              {email ?? 'No Email'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              <Phone sx={{ fontSize: 'small', verticalAlign: 'middle', marginRight: 0.5 }} />
              {mobile_number ?? 'No Mobile'}
            </Typography>
          </Box>
        }
      />
      <CardContent>
        <Typography variant="body2">
          <strong>Specialization:</strong> {specialization ?? 'N/A'}
        </Typography>
        {/* <Typography variant="body2">
          <strong>Doctor ID:</strong> {doctor_id}
        </Typography>
        <Typography variant="body2">
          <strong> Doctor User ID:</strong> {Doctor_userid}
        </Typography> */}
      </CardContent>
      <CardActions>
        <Button size="small" color="primary" onClick={handleViewDetails}>
          View Details
        </Button>
      </CardActions>
    </Card>
  );
};


export { Card1, Card2 ,Card3 };

