// DistrictAutocomplete.js
import React, { useEffect, useRef, useState } from "react";
import { Autocomplete, TextField, CircularProgress } from "@mui/material";
import axios from "axios";
import { decryptData } from "../../shared/cryptoUtils";
// import { useAuth } from "../../../../Context/AuthContext";
import CryptoJS from "crypto-js";
// import { decryptData } from "../../../../Utilities/cryptoUtils";
// import { useAuth } from "../../context/AuthContext";
const DistrictAutocomplete = ({
  label,
  value,
  onChange,
  error,
  disabled,
  stateCode,
  onBlur,
  sx,
  newValue,
  size,
  required,
}) => {
  const apiURL = process.env.REACT_APP_BASE_URL;

  // const { authData, setAuthData } = useAuth();
  const [districts, setDistricts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [districtPageIndex, setDistrictPageIndex] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  // const secretKey = CryptoJS.enc.Base64.parse(authData?.secret_key?.encoded);
  const secretKey = "";
  const openRef = useRef(false);
  const handleOpen = () => {
    if (!openRef.current && districts.length === 0) {
      openRef.current = true;
      setDistrictPageIndex(0); // Reset page index on ope n
      fetchDistricts(0); // Load first page
    }
  };
  // const {event, newValue} = onChange;

  const handleClose = () => {
    openRef.current = false; // Reset when closed
    setDistricts([]);
  };

  const handleScroll = (event) => {
    const bottom =
      event.target.scrollHeight - event.target.scrollTop ===
      event.target.clientHeight;
    if (!bottom && !loading && hasMore) {
      setDistrictPageIndex((prevPage) => prevPage + 1);
    }
  };

  useEffect(() => {
    if (districtPageIndex > 0) {
      fetchDistricts(districtPageIndex);
    }
  }, [districtPageIndex]);

  const fetchDistricts = async (pageIndex, target) => {
    setLoading(true);
    // let token = authData.token;
    try {
      const response = await axios.get(
        // apiURL + `cities?stateCode=${stateCode}&page=${pageIndex}&size=10`
        apiURL +
          `cities-name?stateCode=${stateCode}&namePrefix=${
            target || ""
          }&page=${pageIndex}&size=10`
        // {
        //   headers: { authKey: authData?.authKey },
        // }
      );
      // const newKey = response.headers["authkey"]?.toString();
      // if (newKey && authData?.authKey !== newKey) {
      //   setAuthData((prev) => ({ ...prev, authKey: newKey }));
      // }
      // const decryptedData = decryptData(response?.data?.data, secretKey);
      // console.log(decryptedData);
      // const resData = response?.data;

      if (Array.isArray(response.data.content)) {
        const existingDistrictCodes = new Set(districts.map((d) => d.code));
        const newDistricts = response.data.content.filter(
          (district) => !existingDistrictCodes.has(district.code)
        );

        if (newDistricts.length > 0) {
          setDistricts((prevOptions) => [...prevOptions, ...newDistricts]);
        }

        setHasMore(!response.data.last);
      }
    } catch (error) {
      console.error("Error fetching districts:", error);
    } finally {
      setLoading(false);
    }
  };
  const checkError = () => {
    return error;
  };

  return (
    <Autocomplete
      disabled={disabled}
      openOnFocus
      sx={sx}
      onChange={onChange}
      value={value}
      onOpen={handleOpen}
      onClose={handleClose}
      options={districts}
      getOptionLabel={(option) => option.name || ""}
      loading={loading}
      ListboxProps={{ onScroll: handleScroll }}
      renderInput={(params) => (
        <TextField
          autoComplete="off"
          {...params}
          label={label || "District"}
          required={required}
          helperText=""
          error={error ? true : false}
          onBlur={onBlur}
          InputProps={{
            ...params.InputProps,
            endAdornment: (
              <>
                {loading ? (
                  <CircularProgress color="inherit" size={20} />
                ) : null}
                {params.InputProps.endAdornment}
              </>
            ),
          }}
        />
      )}
      size="medium"
      onKeyDown={(e) => {
        fetchDistricts(districtPageIndex, e.target.value);
      }}
    />
  );
};

export default DistrictAutocomplete;
