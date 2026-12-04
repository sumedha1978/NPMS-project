// theme.js
import { createTheme } from '@mui/material/styles'
import '@fontsource/roboto/300.css';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';


const customPalette = {
  deepViolet: '#7400b8',
  purple: '#6930c3',
  softPurple: '#5e60ce',
  steelBlue: '#5390d9',
  skyBlue: '#4ea8de',
  aqua: '#48bfe3',
  cyan: '#56cfe1',
  lightCyan: '#64dfdf',
  mint: '#72efdd',
  paleMint: '#80ffdb',
}

const theme = createTheme({
  palette: {
    primary: {
      main: customPalette.steelBlue, // e.g., buttons
      light: customPalette.skyBlue,
      dark: customPalette.purple,
      contrastText: '#fff',
    },
    secondary: {
      main: customPalette.paleMint, // e.g., accent buttons
      light: customPalette.mint,
      dark: customPalette.lightCyan,
      contrastText: '#000',
    },
    background: {
      default: '#f5faff', // optional background base
      paper: '#ffffff',
    },
    text: {
      primary: '#212121',
      secondary: '#616161',
    },
    custom: customPalette, // Optional: access entire palette from theme
  },
  shape: {
    borderRadius: 12,
  },
  typography: {
    fontFamily: "'Roboto', 'Helvetica', 'Arial', sans-serif",
    button: {
      textTransform: 'none',
    },
  },
})

export default theme
