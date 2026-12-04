import React, { useEffect, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import DataService from '../Services/DataService';
import { ThreeDots } from 'react-loader-spinner';
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend
} from 'chart.js';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { Box, Typography } from '@mui/material';
import { format } from 'date-fns';

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const SEVERITY_LABELS = [
  "NU-Severe", "NU-Moderate", "NU-Mild",
  "NM-Neutral",
  "ND-Mild", "ND-Moderate", "ND-Severe"
];

const SEVERITY_COLORS = [
  "#e74c3c", "#e67e22", "#f1c40f",
  "#2ecc71", "#3498db", "#9b59b6", "#34495e"
];

const BarChartForToday = ({ userId }) => {
  const [labelCounts, setLabelCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(new Date());

  useEffect(() => {
  if (!userId || !selectedDate) return;

  const formattedDate = format(selectedDate, 'dd-MM-yyyy');

  setLoading(true);

  // Reset chart while loading (prevents stale data)
  const emptyCounts = {};
  SEVERITY_LABELS.forEach(label => emptyCounts[label] = 0);
  setLabelCounts(emptyCounts);

  DataService.getSeverityCountByDate(userId, formattedDate)
    .then((res) => {
      const responseData = res.data;

      if (responseData.message === 'No record found') {
        setLabelCounts(emptyCounts); // ✅ Clear counts
        setLoading(false);
        return;
      }

      const counts = { ...emptyCounts };
      responseData.data.forEach(item => {
        counts[item.severity] = item.count;
      });

      setLabelCounts(counts);
      setLoading(false);
    })
    .catch((err) => {
      console.error('Error fetching severity data:', err);
      setLabelCounts(emptyCounts); // ✅ Ensure it clears on error too
      setLoading(false);
    });
}, [userId, selectedDate]);


  const data = {
    labels: SEVERITY_LABELS,
    datasets: [
      {
        label: 'Alert Count',
        data: SEVERITY_LABELS.map(label => labelCounts[label] || 0),
        backgroundColor: SEVERITY_COLORS,
        borderRadius: 4,
        barThickness: 20
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => `Count: ${context.raw}`
        }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 10 } }
      },
      y: {
        grid: { display: false },
        beginAtZero: true,
        ticks: {
          stepSize: 1,
          precision: 0,
          font: { size: 10 },
          callback: (value) => {
            if (value === 0) return '0';
            const formatter = new Intl.NumberFormat('en', { notation: 'compact' });
            return formatter.format(value);
          }
        }
      }
    }
  };

  return (
    <Box sx={{ width: '100%' }}>
      <Box
        sx={{
          mb: 2,
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center'
        }}
      >
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <DatePicker
            label="Select Date"
            value={selectedDate}
            onChange={(newDate) => setSelectedDate(newDate || new Date())}
            inputFormat="dd-MM-yyyy"
            slotProps={{
              textField: {
                size: 'small',
                sx: { width: 180 }
              }
            }}
            disableFuture
          />
        </LocalizationProvider>
      </Box>

      <Box
        sx={{
          height: 250,
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        {loading ? (
          <ThreeDots height={60} width={60} color="#2ecc71" ariaLabel="loading" />
        ) : Object.values(labelCounts).every(count => count === 0) ? (
          <Typography variant="body2" color="text.secondary">
            No alerts for selected date.
          </Typography>
        ) : (
          <Bar data={data} options={options} />
        )}
      </Box>
    </Box>
  );
};

export default BarChartForToday;
