import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
} from '@mui/material';
import { useEffect } from 'react';

const DmConfirmationModal = ({
  state = 'close',
  openCloseModal,
  handleCloseModal,
}) => {
  useEffect(() => {
    console.log('Modal Open State:', openCloseModal);
  }, [openCloseModal]);

  return (
    <Dialog
      open={openCloseModal}
      // onClose={handleCloseModal}
      PaperProps={{
        sx: {
          borderRadius: 3, // Smooth rounded corners
          p: 1,
          boxShadow: 24, // Enhanced shadow for better depth
          minWidth: 250, // Slightly wider modal
          backgroundColor: '#f9f9f9', // Light background for contrast
          border: '2px solid black',
        },
      }}
      sx={{
        backdropFilter: 'blur(5px)', // Apply backdrop blur effect
        backgroundColor: 'rgba(0, 0, 0, 0.2)', // Dimmed overlay effect
      }}
    >
      <DialogTitle
        sx={{
          textAlign: 'center',
          fontWeight: 'bold',
          fontSize: '1.1rem',
          color: '#333',
        }}
      >
        Are you sure? {state}
      </DialogTitle>

      <Divider sx={{ height: 1, backgroundColor: 'black', mb: 1 }} />
      <DialogActions sx={{ justifyContent: 'center', pb: 2 }}>
        <Button
          onClick={() => handleCloseModal(true)}
          sx={{
            color: '#fff',
            backgroundColor: '#1976d2',
            fontWeight: 'bold',
            textTransform: 'uppercase',
            '&:hover': { backgroundColor: '#1565c0' },
          }}
        >
          Yes
        </Button>
        <Button
          onClick={() => handleCloseModal(false)}
          sx={{
            color: '#fff',
            backgroundColor: '#d32f2f',
            fontWeight: 'bold',
            textTransform: 'uppercase',
            '&:hover': { backgroundColor: '#b71c1c' },
          }}
        >
          No
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DmConfirmationModal;
