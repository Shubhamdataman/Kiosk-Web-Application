import React, { useEffect, useState } from "react";
// import DmLayout from "../../layout/DmLayout";
import DmTextField from "../../../../shared/dmToolKit/DmTextfield";
import DmButton from "../../../../shared/dmToolKit/DmButton";
import {
  Box,
  Card,
  CardActions,
  CardContent,
  Grid,
  TextField,
} from "@mui/material";
import { validation } from "./validation";

import { useFormContext } from "../../../../context/FormContext";
import { handleKeyDown } from "../../../../shared/handleKeydown";
import axios from "axios";
import DistrictAutocomplete from "../../../../components/Autocompletes/DistrictAutocomplete";
import DmAutocomplete from "../../../../shared/dmToolKit/DmAutocomplete";
import DonationConfirmation from "./confirmation";
import showToast from "../../../../shared/toastConfig";
import LoadingIndicator from "../../../../shared/LoadingIndicator";
import { decryptData } from "../../../../shared/cryptoUtils";
import CryptoJS from "crypto-js";
function DonationForm() {
  const baseURL = process.env.REACT_APP_BASE_URL;
  const { setFormData, formData } = useFormContext();
  // const { authData, setAuthData } = useAuth();
  // const secretKey = CryptoJS.enc.Base64.parse(authData?.secret_key?.encoded);
  const authData = {};
  const secretKey = "";
  const [countries, setCountries] = useState([
    { name: "INDIA", code: "100010001" },
  ]);
  const [states, setStates] = useState([]);

  const [modalOpen, setModalOpen] = useState(false);

  const [panError, setPanError] = useState(false);
  const [emailError, setEmailError] = useState(false);
  const [pincodeError, setPincodeError] = useState(false);
  const [mobileError, setMobileError] = useState(false);
  const [donationError, setDonationError] = useState(false);
  const [fullNameError, setFullNameError] = useState(false);
  const [addressError, setAddressError] = useState(false);
  const [countryError, setCountryError] = useState(false);
  const [stateError, setStateError] = useState(false);
  const [districtError, setDistrictError] = useState(false);
  const [taxError, setTaxError] = useState(false);
  const [loading, setLoading] = useState(false);

  const [isDonatedBefore, setIsDonatedBefore] = useState({
    isMobile: false,
    isEmail: false,
  });
  const options = [
    { name: "Yes", value: 1 },
    { name: "No", value: 0 },
  ];

  const [localData, setLocalData] = useState({
    fullName: "",
    panNumber: "",
    donationAmount: "",
    address1: "",
    address2: "",
    selectedCountry: countries[0],
    selectedState: null,
    selectedDistrict: null,
    pincode: "",
    email: "",
    mobile: "",
    isTaxExemption: null,
  });

  useEffect(() => {
    if (authData?.mobile) {
      setLocalData((prev) => ({ ...prev, mobile: authData?.mobile }));
      setIsDonatedBefore((prev) => ({ ...prev, isMobile: true }));
    }
    if (authData?.email) {
      setLocalData((prev) => ({ ...prev, email: authData?.email }));
      setIsDonatedBefore((prev) => ({ ...prev, isEmail: true }));
    }
  }, [authData]);
  const getData = async () => {
    try {
      const res = await axios.get(
        `${baseURL}getDonation?data="7295893340`,
        // ${authData.email || authData.mobile}
        {
          headers: { authKey: authData?.authKey },
        }
      );
      const newKey = res.headers["authkey"]?.toString();
      if (newKey && authData?.authKey !== newKey) {
        // setAuthData((prev) => ({ ...prev, authKey: newKey }));
      }

      const decryptedData = decryptData(res?.data?.data, secretKey);

      if (res.status === 200) {
        if (decryptedData) {
          setLocalData((prev) => ({
            ...prev,
            mobile: decryptedData.mobile || "",
            email: decryptedData.email || "",
          }));
          setIsDonatedBefore((prev) => ({
            ...prev,
            isMobile: decryptedData.email ? true : false,
            isEmail: decryptedData.mobile ? true : false,
          }));
        }
      } else {
        console.error("Failed to fetch data: ", res.statusText);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      showToast("success", "Welcome! Your kindness means the world");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    // getData();
  }, []);

  useEffect(() => {
    getCountries();
  }, []);
  useEffect(() => {
    console.log("errorindist", districtError);
  }, [districtError]);
  useEffect(() => {
    if (localData.selectedCountry) {
      getStates();
    }
  }, [localData.selectedCountry]);

  const getCountries = async () => {
    try {
      // let config = {
      //   headers: { authKey: authData?.authKey },
      // };
      const res = await axios.get(`${baseURL}countries`);

      // const newKey = res.headers["authkey"]?.toString();
      // if (newKey && authData?.authKey !== newKey) {
      //   setAuthData((prev) => ({ ...prev, authKey: newKey }));
      // }
      console.log("decryptedData", res);
      // const decryptedData = decryptData(res?.data?.data, secretKey);

      if (res.status === 200) {
        setCountries(res.data);
      } else {
        console.error("Failed to fetch countries: ", res.statusText);
      }
    } catch (error) {
      console.error("Error fetching countries:", error);
      showToast("error", "Failed to fetch countries");
    }
  };
  const getStates = async (countryId) => {
    try {
      // let config = {
      //   headers: { authKey: authData?.authKey },
      // };
      const res = await axios.get(`${baseURL}states`);
      // const newKey = res.headers["authkey"]?.toString();
      // if (newKey && authData?.authKey !== newKey) {
      //   setAuthData((prev) => ({ ...prev, authKey: newKey }));
      // }

      // const decryptedData = decryptData(res?.data?.data, secretKey);

      if (res.status === 200) {
        setStates(res.data);
      } else {
        console.error("Failed to fetch states: ", res.statusText);
      }
    } catch (error) {
      console.error("Error fetching states:", error);
      showToast("error", "Failed to fetch States");
    }
  };
  // const handleChange = (e) => {
  //   const { name, value } = e.target;

  //   setLocalData((prev) => ({
  //     ...prev,
  //     [name]: name === "panNumber" ? value.toUpperCase() : value, // Convert PAN to uppercase
  //   }));
  // };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setLocalData((prev) => ({
      ...prev,
      [name]: name === "panNumber" ? value.toUpperCase() : value,
    }));
  };

  const handleDonate = () => {
    const errors = validation(localData);
    
    setPanError(!!errors.panNumber);
    setEmailError(!!errors.email);
    setPincodeError(!!errors.pincode);
    setMobileError(!!errors.mobile);
    setDonationError(!!errors.donationAmount);
    setFullNameError(!!errors.fullName);
    setAddressError(!!errors.address1);
    setCountryError(!!errors.selectedCountry);
    setStateError(!!errors.selectedState);
    setDistrictError(!!errors.selectedDistrict);

    setTaxError(!!errors.isTaxExemption);

    if (Object.keys(errors).length === 0) {
      setFormData(localData);
      console.log("CONTEXT", localData);
      setModalOpen(true);
    } else {
      showToast("error", "Plese fill all required fileds");
      console.log("skk");
    }
  };
  // console.log(localData);

  const handleReset = () => {
    setLocalData((prev) => ({
      ...prev,
      fullName: "",
      panNumber: "",
      donationAmount: "",
      address1: "",
      address2: "",
      selectedCountry: prev?.selectedCountry,
      // state: "",
      selectedState: null,
      // district: "",
      selectedDistrict: null,
      pincode: "",
      email: isDonatedBefore?.isEmail ? prev?.email : "",
      mobile: isDonatedBefore?.isMobile ? prev?.mobile : "",
      isTaxExemption: null,
    }));
    setPanError(false);
    setEmailError(false);
    setPincodeError(false);
    setMobileError(false);
    setDonationError(false);
    setFullNameError(false);
    setAddressError(false);
    setCountryError(false);
    setStateError(false);
    setDistrictError(false);
    setTaxError(false);
  };
  const closeModal = () => {
    setModalOpen(false);
  };
  // if (loading) {
  //   return <LoadingIndicator />;
  // }
  return (
    // <DmLayout>
    <Box
      sx={{
        p: 2,

        width: "100%",
        height: "100%",
        // display: "flex",
        // flexDirection: "column",
      }}
    >
      {loading ? (
        <LoadingIndicator />
      ) : (
        <Card
          sx={{
            maxWidth: 1100,
            mb: 100,
            mx: "auto",
            p: 4,
            borderRadius: 4,
            background:
              "linear-gradient(135deg,rgb(246, 247, 250) 20%,rgb(237, 247, 250) 100%)",
            boxShadow: "0px 8px 20px rgba(0, 0, 0, 0.1)",
            border: "2px solid #4fafc9",
          }}
        >
          <CardContent>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 12 }}>
                <DmTextField
                  fullWidth
                  label="Full Name of Donor"
                  variant="outlined"
                  name="fullName"
                  size={"small"}
                  required
                  value={localData.fullName}
                  onChange={handleChange}
                  error={fullNameError}
                  helperText=""
                  inputProps={{ maxLength: 100 }}
                  onBlur={(e) => setFullNameError(!e.target.value.trim())}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 12 }}>
                <DmTextField
                  size={"small"}
                  fullWidth
                  label="Address Line 1"
                  variant="outlined"
                  required
                  name="address1"
                  value={localData.address1}
                  onChange={handleChange}
                  error={addressError}
                  helperText=""
                  inputProps={{ maxLength: 100 }}
                  onBlur={(e) => setAddressError(!e.target.value.trim())}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 12 }}>
                <DmTextField
                  size={"small"}
                  fullWidth
                  label="Address Line 2 (Optional)"
                  variant="outlined"
                  name="address2"
                  value={localData.address2}
                  onChange={handleChange}
                  inputProps={{ maxLength: 100 }}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 4 }}>
                <DmAutocomplete
                  size="small"
                  disabled
                  options={countries}
                  getOptionLabel={(option) => option.name}
                  value={localData.selectedCountry}
                  onChange={(event, newValue) =>
                    setLocalData((prev) => ({
                      ...prev,
                      selectedCountry: newValue,
                      selectedState: null,
                      selectedDistrict: null,
                    }))
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Select a Country"
                      variant="outlined"
                      error={countryError}
                      required
                      onBlur={() => setCountryError(!localData.selectedCountry)}
                    />
                  )}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 4 }}>
                <DmAutocomplete
                  size="small"
                  options={states}
                  getOptionLabel={(option) => option.name}
                  value={localData.selectedState}
                  onChange={(event, newValue) =>
                    setLocalData((prev) => ({
                      ...prev,
                      selectedState: newValue,
                      selectedDistrict: null,
                    }))
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Select a State"
                      variant="outlined"
                      error={stateError}
                      required
                      onBlur={() => setStateError(!localData.selectedState)}
                    />
                  )}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 4 }}>
                <DistrictAutocomplete
                  size="small"
                  value={localData.selectedDistrict}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
                  onChange={(event, newValue) =>
                    setLocalData((prev) => ({
                      ...prev,
                      selectedDistrict: newValue,
                    }))
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Select a District"
                      variant="outlined"
                      error={districtError}
                      required
                      onBlur={() =>
                        setDistrictError(!localData.selectedDistrict)
                      }
                    />
                  )}
                  stateCode={localData?.selectedState?.code}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 4 }}>
                <DmTextField
                  size={"small"}
                  fullWidth
                  label="Pincode"
                  variant="outlined"
                  required
                  name="pincode"
                  value={localData.pincode}
                  onChange={handleChange}
                  error={pincodeError}
                  helperText={pincodeError ? "Pincode must be 6 digits" : ""}
                  inputProps={{ maxLength: 6 }}
                  onBlur={(e) => {
                    const pincode = e.target.value.trim();
                    setPincodeError(pincode.length !== 6 || isNaN(pincode));
                  }}
                  onKeyDown={(event) => handleKeyDown(event, 6)}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
                />
              </Grid>

              {/* <Grid size={{ xs: 12, md: 4 }}>
                <DmTextField
                  size={"small"}
                  fullWidth
                  label="Email ID"
                  variant="outlined"
                  required
                  name="email"
                  disabled={isDonatedBefore?.isEmail}
                  value={localData.email}
                  onChange={handleChange}
                  error={emailError}
                  helperText={emailError ? "Invalid Email Address" : ""}
                  onBlur={(e) => {
                    const emailRegex =
                      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
                    setEmailError(
                      e.target.value ? !emailRegex.test(e.target.value) : false
                    );
                  }}
                  inputProps={{ maxLength: 50 }}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
                />
              </Grid> */}

              <Grid size={{ xs: 12, md: 4 }}>
                <DmTextField
                  size={"small"}
                  fullWidth
                  label="Mobile Number"
                  variant="outlined"
                  required
                  name="mobile"
                  value={localData.mobile}
                  disabled={isDonatedBefore?.isMobile}
                  onChange={handleChange}
                  error={mobileError}
                  helperText={
                    mobileError ? "Mobile number must be 10 digits" : ""
                  }
                  inputProps={{ maxLength: 10 }}
                  onBlur={(e) => {
                    const mobile = e.target.value.trim();
                    setMobileError(mobile.length !== 10 || isNaN(mobile));
                  }}
                  onKeyDown={(event) => handleKeyDown(event, 10)}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <DmTextField
                  size="small"
                  fullWidth
                  label="Donor PAN Number"
                  variant="outlined"
                  name="panNumber"
                  value={localData.panNumber}
                  onChange={handleChange}
                  required={localData.isTaxExemption === 1}
                  error={panError}
                  helperText={
                    panError ? "Invalid PAN number (e.g., ABCDE1234F)" : ""
                  }
                  inputProps={{
                    maxLength: 10,
                    style: { textTransform: "uppercase" },
                  }}
                  onBlur={(e) => {
                    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

                    if (localData.isTaxExemption === 1) {
                      if (!e.target.value.trim()) {
                        setPanError(true);
                      } else {
                        setPanError(!panRegex.test(e.target.value));
                      }
                    } else {
                      if (e.target.value.trim()) {
                        setPanError(!panRegex.test(e.target.value));
                      } else {
                        setPanError(false);
                      }
                    }
                  }}
                  // onBlur={(e) => {
                  //   if (e.target.value) {
                  //     const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
                  //     setPanError(!panRegex.test(e.target.value));
                  //   } else {
                  //     setPanError(false);
                  //   }
                  // }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "10px",
                    },
                  }}
                />
              </Grid>
              {/* <Grid size={{ xs: 12, md: 4 }}>
                <DmAutocomplete
                  size="small"
                  options={options}
                  getOptionLabel={(option) => option.name}
                  value={
                    options.find(
                      (opt) => opt.value === localData.isTaxExemption
                    ) || null
                  }
                  onChange={(event, newValue) =>
                    setLocalData((prev) => ({
                      ...prev,
                      isTaxExemption: newValue ? newValue.value : null,
                    }))
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      error={taxError}
                      helperText=""
                      required={true}
                      label="I wish to claim tax exemption"
                      variant="outlined"
                      onBlur={() => {
                        if (
                          localData.isTaxExemption === null ||
                          localData.isTaxExemption === undefined
                        ) {
                          setTaxError(true);
                        } else {
                          setTaxError(false);
                        }
                      }}
                    />
                  )}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "10px",
                    },
                  }}
                />
              </Grid> */}

              <Grid size={{ xs: 12, md: 4 }}>
                <DmTextField
                  size={"small"}
                  fullWidth
                  label="Donation Amount (₹)"
                  variant="outlined"
                  required
                  name="donationAmount"
                  value={localData.donationAmount}
                  onChange={handleChange}
                  error={donationError}
                  helperText={donationError ? "Amount must be at least ₹1" : ""}
                  inputProps={{ min: 1 }}
                  onBlur={(e) => {
                    const amount = e.target.value.trim();
                    setDonationError(isNaN(amount) || Number(amount) < 1);
                  }}
                  onKeyDown={(event) => handleKeyDown(event, 12)}
                  sx={{ "& .MuiOutlinedInput-root": { borderRadius: "10px" } }}
                />
              </Grid>
            </Grid>
          </CardContent>

          {/* Buttons */}
          <CardActions sx={{ px: 2, pb: 2, pt: 3 }}>
            <Grid container spacing={2}>
              <Grid
                item
                xs={12}
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                gap={2} // This adds spacing between buttons
              >
                <DmButton
                  variant="outlined"
                  color="secondary"
                  size="large"
                  sx={{
                    px: 4,
                    fontWeight: "bold",
                    borderRadius: "10px",
                    color: "#000",
                    borderColor: "#4fafc9",
                    "&:hover": { bgcolor: "#4fafc9", color: "white" },
                    mr: 2, // Adds margin to separate the buttons
                  }}
                  onClick={handleReset}
                >
                  RESET
                </DmButton>

                <DmButton
                  variant="contained"
                  size="large"
                  sx={{
                    px: 4,
                    fontWeight: "bold",
                    borderRadius: "10px",
                    background: "#4fafc9",
                    "&:hover": { background: "#30859c" },
                  }}
                  onClick={handleDonate}
                >
                  DONATE
                </DmButton>
              </Grid>
            </Grid>
          </CardActions>
        </Card>
      )}
      <DonationConfirmation
        modalOpen={modalOpen}
        closeModal={closeModal}
        userDetails={formData}
      />
    </Box>
    // </DmLayout>
  );
}

export default DonationForm;
