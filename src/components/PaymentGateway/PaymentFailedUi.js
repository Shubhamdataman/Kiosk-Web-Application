import React, { useEffect } from "react";
// import DmLayout from "../../layout/DmLayout";
import { Box, Button, Card, CardContent, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import ErrorIcon from "@mui/icons-material/Error";
const PaymentFailedUi = () => {
  const navigate = useNavigate();
  useEffect(() => {
    const timer = setTimeout(() => {
      // window.location.href = "https://sceh.net/";
      navigate("/");
    }, 10000); // 10 seconds (10000ms)

    return () => clearTimeout(timer); // Cleanup if user navigates away early
  }, []);
  return (
    // <DmLayout>
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        mt: 2,
      }}
    >
      <Card
        sx={{
          p: 4,
          maxWidth: 400,
          textAlign: "center",
          boxShadow: 6,
          borderRadius: 3,
          background: "linear-gradient(135deg, #e0f7fa 30%, #ffffff 90%)",
        }}
      >
        <CardContent>
          <ErrorIcon color="error" sx={{ fontSize: 60, mb: 2 }} />
          <Typography variant="h5" fontWeight="bold">
            Payment Failed
          </Typography>
          <Typography variant="body2" sx={{ mt: 1, color: "gray" }}>
            Your payment could not be processed. Please try again.
          </Typography>
          <Box mt={3}>
            <Button
              variant="contained"
              sx={{
                backgroundColor: "#cc0000", // Custom Button Color
                color: "white",
                "&:hover": { backgroundColor: "#b30000" }, // Hover Color
              }}
              onClick={() => {
                navigate("/");
              }}
            >
              Back To Site
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
    // </DmLayout>
  );
};

export default PaymentFailedUi;
