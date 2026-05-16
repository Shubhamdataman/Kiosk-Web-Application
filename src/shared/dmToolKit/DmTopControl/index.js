import {
  AppBar,
  Box,
  Menu,
  MenuItem,
  Toolbar,
  Typography,
} from '@mui/material';
import IconButton from '@mui/material/IconButton';
import MoreIcon from '@mui/icons-material/MoreVert';
import SaveIcon from '@mui/icons-material/Save';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import EditNoteIcon from '@mui/icons-material/EditNote';
import DeleteIcon from '@mui/icons-material/Delete';
import PrintIcon from '@mui/icons-material/Print';
import ShareIcon from '@mui/icons-material/Share';
import RefreshIcon from '@mui/icons-material/Refresh';
import { useEffect, useState } from 'react';
function DmTopControl({
  formName,
  permission,
  controlPermission,
  isDocId,
  isFormData,
  onAdd,
  OnEdit,
  onClose,
  onSave,
  onDelete,
  onRefresh,
  onPrint,
  onShare,
  onOther,
  onSearch,
}) {
  const [anchorEl, setAnchorEl] = useState(null);
  const [filteredOptions, setFilteredOptions] = useState([]);
  const open = Boolean(anchorEl);

  const handleMenuClick = (e) => {
    setAnchorEl(e.currentTarget);
  };
  const handleMenuClose = () => setAnchorEl(null);
  const handleClose = () => {
    setAnchorEl(null);
  };
  const baseOptions = [
    {
      id: 1,
      code: 'A',
      name: 'Add',
      icon: <AddIcon fontSize="small" />,
      action: onAdd,
    },
    {
      id: 2,
      code: 'E',
      name: 'Edit',
      icon: <EditNoteIcon fontSize="small" />,
      action: OnEdit,
    },
    {
      id: 3,
      code: 'D',
      name: 'Delete',
      icon: <DeleteIcon fontSize="small" />,
      action: onDelete,
    },
    {
      id: 4,
      code: 'P',
      name: 'Print',
      icon: <PrintIcon fontSize="small" />,
      action: onPrint,
    },
  ];

  const otherOptions = [
    {
      id: 5,
      code: 'S',
      name: 'Search',
      icon: <SearchIcon fontSize="small" />,
      action: onSearch,
    },
    {
      id: 6,
      code: 'O',
      name: 'Other',
      icon: <ShareIcon fontSize="small" />,
      action: onOther,
    },
  ];

  useEffect(() => {
    // Filter baseOptions based on isFormData
    let updatedOptions = baseOptions.filter((option) => {
      if (
        !isFormData &&
        (option.code === 'E' || option.code === 'D' || option.code === 'R')
      ) {
        return false; // Remove Edit, Delete, Refresh when isFormData is false
      }
      return true;
    });

    // Apply permission filtering
    updatedOptions = updatedOptions.filter((option) =>
      permission.includes(option.code)
    );

    setFilteredOptions([...updatedOptions, ...otherOptions]);
  }, [isFormData, permission]); // Run effect when isFormData or permission changes
  //filter base options according to permission
  // const filteredBaseOptions = baseOptions.filter((option) => {
  //   baseOptions.filter((item) => permission.includes(item.code));
  // });

  // useEffect(() => {
  //   setFilteredOptions([...baseOptions, ...otherOptions]);
  // }, []);

  // const handleAction = (action) => {
  //   switch (action) {
  //     case 'Add': {
  //       console.log("addddddd")
  //       onAdd();
  //       break;
  //     }
  //     case 'Refresh': {
  //       console.log("refresh clicked")
  //       onRefresh();
  //       break
  //     }
  //     // case 'Edit':
  //     //   break;
  //     // case 'Delete':
  //     //   break;
  //     // case 'Print':
  //     //   break;
  //     // case 'Search':
  //     //   break;
  //     // case 'Save':
  //     //   break;
  //     case 'Close':{
  //       onClose();
  //       break;}
  //     default:
  //       break;
  //   }
  //   handleMenuClose();
  // };

  return (
    <Box variant="gradient" borderRadius="lg" coloredShadow="info" mb={2}>
      {' '}
      <AppBar position="static" sx={{ bgcolor: '#202936' }}>
        <Toolbar variant="dense">
          <Typography fontWeight="bold" sx={{ flexGrow: 1 }}>
            {formName}
          </Typography>
          <Box ml="auto" display="flex" alignItems="center">
            {/* {isFormData && ( */}
              <IconButton onClick={onSave}>
                <SaveIcon fontSize="small" sx={{ color: 'white' }} />
              </IconButton>
            {/* // )} */}
            {isFormData && (
              <IconButton onClick={onRefresh}>
                <RefreshIcon fontSize="small" sx={{ color: 'white' }} />
              </IconButton>
            )}
            <IconButton onClick={onClose}>
              <CloseIcon fontSize="small" sx={{ color: 'white' }} />
            </IconButton>
            {/* <IconButton
              edge="end"
              onClick={(e) => setAnchorEl(e.currentTarget)}
            >
              <MoreIcon fontSize="small" sx={{ color: 'white' }} />
            </IconButton> */}
            <IconButton
              edge="end"
              id="basic-button"
              aria-permission={open ? 'basic-menu' : undefined}
              aria-haspopup="true"
              aria-expanded={open ? 'true' : undefined}
              onClick={handleMenuClick}
            >
              <MoreIcon fontSize="small" sx={{ color: 'white' }} />
            </IconButton>
          </Box>
          {/* Dropdown menu */}
          <Menu
            id="basic-menu"
            anchorEl={anchorEl}
            open={open}
            onClose={handleClose}
            MenuListProps={{
              'aria-labelledby': 'basic-button',
            }}
            sx={{ ml: -10, mt: 1 }}
          >
            {filteredOptions.map((option) => (
              <MenuItem key={option.id} onClick={()=>{handleClose();option.action()}}>
                {option?.icon} &nbsp; {option?.name}
              </MenuItem>
            ))}
          </Menu>
        </Toolbar>
      </AppBar>
    </Box>
  );
}

export default DmTopControl;
