// StateAutocomplete.js
import React, { useEffect, useRef, useState } from 'react';
import { Autocomplete, TextField, CircularProgress } from '@mui/material';
import axios from 'axios';
import { useAuth } from '../../../../Context/AuthContext';
import CryptoJS from "crypto-js";
import { decryptData } from '../../../../Utilities/cryptoUtils';
const StateAutocomplete = ({ label, value, onChange, distCode, error, disabled }) => {
    const apiURL = process.env.REACT_APP_API_URL;
    const { authData } = useAuth();
  const [taluka, setTaluka] = useState([]);
  const [loading, setLoading] = useState(false);
  const [talukaPageIndex, setTalukaPageIndex] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const secretKey = CryptoJS.enc.Base64.parse(authData?.secret_key?.encoded);
  const openRef = useRef(false);

  const handleOpen = () => {
    if (!openRef.current && taluka.length === 0 && distCode) {
      openRef.current = true;
      setTalukaPageIndex(0); // Reset page index on open
      fetchTaluka(0); // Load first page
    }
  };

  const handleClose = () => {
    openRef.current = false; // Reset when closed
    setTaluka([]);
  };

  const handleScroll = (event) => {
    const bottom =
      event.target.scrollHeight - event.target.scrollTop ===
      event.target.clientHeight;
    if (!bottom && !loading && hasMore) {
      setTalukaPageIndex((prevPage) => prevPage + 1);
    }
  };

  useEffect(() => {
    if (talukaPageIndex > 0 && distCode) {
      fetchTaluka(talukaPageIndex);
    }
  }, [talukaPageIndex]);

  const fetchTaluka = async (pageIndex) => {
    setLoading(true);
    let token = authData.token;
    try {
      const response = await axios.get(
        apiURL + `locations/talukas?districtCode=${distCode}&page=${pageIndex}&size=10&sortBy=name`
      );
      const decryptedData = decryptData(response?.data?.encryptedResponse, secretKey);
      const resData = decryptedData;

      if (Array.isArray(resData.content)) {
        const existingTalukaCodes = new Set(taluka.map((d) => d.code));
        const newTaluka = resData.content.filter(
          (district) => !existingTalukaCodes.has(district.code)
        );

        if (newTaluka.length > 0) {
          setTaluka((prevOptions) => [...prevOptions, ...newTaluka]);
        }

        setHasMore(!resData.last);
      }
    } catch (error) {
      console.error('Error fetching taluka:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Autocomplete
    disabled={disabled}
      openOnFocus
      onChange={onChange}
      value={value}
      onOpen={handleOpen}
      onClose={handleClose}
      options={taluka}
      getOptionLabel={(option) => option.name || ''}
      loading={loading}
      ListboxProps={{ onScroll: handleScroll }}
      renderInput={(params) => (
        <TextField
autoComplete="off"
          {...params}
          label={label || 'Taluka'}
          required
          error={error}
          InputProps={{
            ...params.InputProps,
            endAdornment: (
              <>
                {loading ? <CircularProgress color="inherit" size={20} /> : null}
                {params.InputProps.endAdornment}
              </>
            ),
          }}
        />
      )}
      size='small'
    />
  );
};

export default StateAutocomplete;
