import { Autocomplete } from "@mui/material";
import React from "react";

const DmAutocomplete = ({
  size,
  options,
  getOptionLabel,
  value,
  onChange,
  renderInput,
  required,
  sx,
  error,
  disabled,
  InputProps
}) => {
  return (
    <Autocomplete
      size={size}
      sx={sx}
      options={options}
      getOptionLabel={getOptionLabel}
      value={value}
      onChange={onChange}
      renderInput={renderInput}
      required={required}
      error={error}
      disabled={disabled}
      InputProps={InputProps}
    />
  );
};

export default DmAutocomplete;
