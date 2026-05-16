import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
} from "@mui/material";

const StatusModal = ({ open, message, onClose }) => {
  return (
    <Dialog
      open={open}
      PaperProps={{
        sx: {
          borderRadius: 3,
          padding: 2,
          background: "linear-gradient(135deg, #fff8e1, #ffe0b2)",
          textAlign: "center",
          minWidth: 350,
        },
      }}
    >
      <DialogTitle
        sx={{ fontSize: "1.8rem", color: "#d84315", fontWeight: "bold" }}
      >
        Jai Shree Ram
      </DialogTitle>

      <DialogContent>
        <Typography variant="h6" sx={{ color: "#4e342e", mt: 1 }}>
          {message}
        </Typography>
      </DialogContent>

      <DialogActions sx={{ justifyContent: "center", mt: 2 }}>
        <Button
          onClick={onClose}
          variant="contained"
          sx={{
            backgroundColor: "#d84315",
            "&:hover": { backgroundColor: "#bf360c" },
            fontWeight: "bold",
            px: 4,
            py: 1.5,
            borderRadius: 2,
            fontSize: "1rem",
          }}
        >
          OK
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default StatusModal;
