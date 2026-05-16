// src/theme.js
import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  typography: {
    fontFamily: "Rubik, sans-serif", // ✅ Set Global Font
    fontSize: 14,
    button: {
      textTransform: "none", // Prevent buttons from being uppercase
    },
  },
  palette: {
    primary: {
      main: "#FF9933", // Orange
    },
    secondary: {
      main: "#ff4500", // Red-orange
    },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: "12px", // Custom Button Radius
        },
      },
    },
  },
});

export default theme;
