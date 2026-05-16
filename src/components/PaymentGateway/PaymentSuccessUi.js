import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  Typography,
  Button,
  IconButton,
  Snackbar,
  Box,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckIcon from "@mui/icons-material/Check";
// import DmLayout from "../../layout/DmLayout";

const PaymentSuccessUi = () => {
  const location = useLocation();
  const paymentId = location.state?.paymentId || "N/A";
  const [copied, setCopied] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    const timer = setTimeout(() => {
      // window.location.href = "https://sceh.net/";
      navigate("/");
    }, 10000); // 10 seconds (10000ms)

    return () => clearTimeout(timer); // Cleanup if user navigates away early
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(paymentId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Box>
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
          <CheckCircleIcon color="success" sx={{ fontSize: 70, mb: 1 }} />

          <Typography variant="h5" sx={{ fontWeight: "bold", mb: 1 }}>
            Payment Successful!
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Thank you for your payment. Your transaction was successful.
          </Typography>

          {/* Payment ID Section */}
          <CardContent
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mt: 3,
              p: 1.5,
              bgcolor: "#ffffff",
              borderRadius: 2,
              boxShadow: "0px 2px 10px rgba(0, 0, 0, 0.1)",
            }}
          >
            <Typography
              variant="body2"
              sx={{ fontFamily: "monospace", fontWeight: "bold", fontSize: 14 }}
            >
              {paymentId}
            </Typography>
            <IconButton onClick={handleCopy}>
              {copied ? <CheckIcon color="success" /> : <ContentCopyIcon />}
            </IconButton>
          </CardContent>

          {/* Buttons */}
          <Button
            variant="contained"
            color="success"
            fullWidth
            sx={{ mt: 3, borderRadius: 2, fontWeight: "bold", py: 1 }}
            // onClick={() => (window.location.href = "https://sceh.net/")}
            onClick={() => {
              navigate("/");
            }}
          >
            Back to Site
          </Button>
        </Card>
      </Box>

      {/* Copy Success Snackbar */}
      <Snackbar
        open={copied}
        message="Payment ID copied!"
        autoHideDuration={2000}
        // onClose={() => setCopied(false)}
      />
    </Box>
  );
};

export default PaymentSuccessUi;
