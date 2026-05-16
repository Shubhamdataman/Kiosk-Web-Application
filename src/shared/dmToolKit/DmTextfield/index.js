import React from "react";
import { TextField } from "@mui/material";

const DmTextfield = ({
  name,
  label,
  variant,
  fullWidth,
  sx,
  size,
  value,
  onChange,
  onBlur,
  error,
  helperText,
  onKeyDown,
  disabled,
  required,
  inputProps,
  InputProps,
  type,
  InputLabelProps,
  onClick,
  inputRef,
  placeholder,
  minRows,
  multiline,
}) => {
  return (
    <TextField
      label={label}
      placeholder={placeholder}
      name={name}
      type={type}
      variant={variant || "outlined"}
      fullWidth={true}
      sx={{
        // mb: 1,
        // "& .MuiOutlinedInput-root": {
        //   borderRadius: 2,
        //   transition: "all 0.2s ease-in-out",
        //   "&:hover .MuiOutlinedInput-notchedOutline": {
        //     borderColor: "#494368",
        //   },
        //   "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
        //     borderColor: "#494368",
        //   },
        //   "&.Mui-disabled": {
        //     backgroundColor: " #F2F6F7",
        //     borderColor: " #e0e0e0",
        //   },
        // },
        // "& .MuiInputLabel-root": {
        //   fontSize: 14,
        //   color: " #555",
        //   "&.Mui-focused": {
        //     color: " #555",
        //   },
        //   "&.Mui-disabled": {
        //     color: "#999",
        //   },
        // },
        // ...sx,
        sx,
      }}
      size={size}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      error={error}
      helperText={helperText}
      onKeyDown={onKeyDown}
      disabled={disabled}
      required={required}
      autoComplete="off"
      inputProps={inputProps}
      InputProps={InputProps}
      InputLabelProps={InputLabelProps}
      onClick={onClick}
      inputRef={inputRef}
      minRows={minRows}
      multiline={multiline}
    />
  );
};

export default DmTextfield;
