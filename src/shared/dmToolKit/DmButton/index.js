import { Button } from "@mui/material";
import React from "react";

function DmButton({
  variant,
  fullWidth,
  sx,
  type,
  onClick,
  size,
  children,
  disabled,
}) {
  return (
    <Button
      variant={variant}
      fullWidth={fullWidth}
      sx={{
        borderRadius: 2,
        textTransform: 'none',
        fontWeight: 500,
        letterSpacing: 0.4,
        padding:
          size === 'small'
            ? '4px 12px'
            : size === 'large'
            ? '10px 24px'
            : '6px 16px',
        transition: 'all 0.2s ease-in-out',
        borderColor: '#494368',
        color: '#494368',
        '&:hover': {
          backgroundColor: variant === 'contained' ? ' #1565c0' : ' #e3f2fd',
        },
        '&:active': {
          transform: 'scale(0.98)',
        },
        '&.Mui-disabled': {
          backgroundColor: variant === 'contained' ? '#bdbdbd' : '#e0e0e0',
          color: '#9e9e9e',
          cursor: 'not-allowed',
        },
        ...sx,
      }}
      type={type}
      onClick={onClick}
      size={size}
      disabled={disabled}
    >
      {children}
    </Button>
  );
}

export default DmButton;
