import React from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  LinearScale,
  Title,
  Tooltip,
  CategoryScale,
  Legend,
} from 'chart.js';

ChartJS.register(LineElement, PointElement, LinearScale, Title, Tooltip, CategoryScale, Legend);

export default function LiveTrendChart({ data }) {
  const hasData = Array.isArray(data) && data.length > 0;

  const chartData = {
    labels: hasData
    ? data.map(d => {
        const t = new Date(d.timestamp);
        return `${t.toLocaleTimeString('en-GB')}.${t.getMilliseconds()}`;
      })
    : [],
    datasets: [
      {
        label: 'Angle (°)',
        data: hasData ? data.map(d => d.angle) : [],
        borderColor: '#4f46e5',
        backgroundColor: 'rgba(79, 70, 229, 0.2)',
        fill: false,
        tension: 0.4,
        pointRadius: 0,
        borderWidth: 2
      }
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      tooltip: {
        mode: 'nearest',
        intersect: false,
        callbacks: {
          label: (context) => {
            const index = context.dataIndex;
            const d = data[index];
            return [`Angle: ${d.angle}°`, `Posture: ${d.predicted_label}`, `Time: ${d.timestamp}`];
          }
        },
        backgroundColor: 'rgba(79, 70, 229, 0.8)',
        titleFont: { weight: 'bold' },
        padding: 8,
        cornerRadius: 6,
        displayColors: false,
      },
      legend: {
        display: false
      }
    },
    scales: {
      y: {
        min: -100,
        max: 100,
        grid: {
          color: '#e0e0e0',
          borderDash: [3, 3]
        },
        title: {
          display: true,
          text: 'Angle (°)',
          font: { size: 12, weight: '600' },
          color: '#333'
        },
        ticks: {
          font: { size: 10 },
          stepSize: 50,
        }
      },
      x: {
        grid: {
          display: false
        },
        title: {
          display: true,
          text: 'Time',
          font: { size: 12, weight: '600' },
          color: '#333'
        },
        ticks: {
          maxRotation: 45,
          minRotation: 30,
          autoSkip: true,
          font: { size: 10 }
        }
      }
    },
    elements: {
      line: {
        tension: 0.4
      }
    }
  };

  return (
    <div style={{ height: 200, width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {hasData ? (
        <Line data={chartData} options={options} />
      ) : (
        <div style={{ fontSize: 14, color: '#888' }}>No data available !!!</div>
      )}
    </div>
  );
}

