"use client";

import { useEffect, useRef, useState } from "react";
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  Avatar,
  Grid,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Tooltip,
  Backdrop,
  CircularProgress,
  DialogActions,
  useMediaQuery,
} from "@mui/material";
import { Close, CurrencyRupee, Language } from "@mui/icons-material";
import {
  Phone,
  Person,
  Home,
  CreditCard,
  LocationPin,
} from "@mui/icons-material";

import { handleKeyDown } from "../../../shared/handleKeydown";
import showToast from "../../../shared/toastConfig";
import axios from "axios";
import DistrictAutocomplete from "../../../components/Autocompletes/DistrictAutocomplete";
import DmAutocomplete from "../../../shared/dmToolKit/DmAutocomplete";
import { getUnixTimestamp } from "../../../shared/dateUtils";
import { useNavigate } from "react-router-dom";
import DmTextfield from "../../../shared/dmToolKit/DmTextfield";
import { t } from "i18next";
import donateIcon from "../../../assets/images/donate-icon.png";
import CryptoJS from "crypto-js";
import { useAuth } from "../../../context/AuthContext";
import { encryptData, decryptData } from "../../../shared/cryptoUtils";

export default function DonationForm1() {
  const [requiredFields, setRequiredFields] = useState(["mobile", "amount"]);
  const paymentCheckInterval = useRef(null);
  const [timeLeft, setTimeLeft] = useState(120);
  console.log(timeLeft);
  const baseURL = process.env.REACT_APP_BASE_URL;
  const unixTimestamp = getUnixTimestamp();
  const [loading, setLoading] = useState(false);
  const { authData, setAuthdata } = useAuth();
  const secretKey = CryptoJS.enc.Base64.parse(authData?.secret_key?.encoded);

  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [docId, setDocId] = useState("");
  const navigate = useNavigate();

  const [paymentDetails, setPaymentDetails] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [openCloseModal, setOpenCloseModal] = useState(false);
  useEffect(() => {
    let timer;

    if (openDialog) {
      setTimeLeft(120);

      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            handleClose();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => clearInterval(timer);
  }, [openDialog]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const handleClose = async () => {
    const payload = {
      docId: docId,
      cancelledDt: unixTimestamp,
    };
    try {
      setLoading(true);
      await axios.post(`${baseURL}cancel-donation`, null, {
        params: payload,
      });
      if (paymentCheckInterval.current) {
        clearInterval(paymentCheckInterval.current);
      }

      navigate("/");

      showToast("info", "Transaction  Cancelled");
    } catch (error) {
      console.log("error in Cancellation");
    } finally {
      setLoading(false);
    }
  };

  const [countries, setCountries] = useState([
    { name: "INDIA", code: "100010001" },
  ]);
  const [states, setStates] = useState([]);
  const [formData, setFormData] = useState({
    amount: "",
    mobile: "",
    name: "",
    panNumber: "",
    address1: "",
    address2: "",
    selectedCountry: countries[0],
    selectedState: null,
    selectedDistrict: null,
    pincode: "",
  });
  useEffect(() => {
    return () => {
      if (paymentCheckInterval.current) {
        clearInterval(paymentCheckInterval.current);
      }
    };
  }, []);

  useEffect(() => {
    if (parseFloat(formData.amount) > 49000) {
      setRequiredFields([
        "mobile",
        "amount",
        "name",
        "panNumber",
        "address1",
        "selectedState",
        "selectedDistrict",
        "pincode",
      ]);
    } else {
      setRequiredFields(["mobile", "amount"]);
    }
  }, [formData.amount]);
  const validateForm = () => {
    for (let field of requiredFields) {
      if (!formData[field] || formData[field].toString().trim() === "") {
        showToast("error", `${field} is required`);
        return false;
      }
    }
    return true;
  };

  const showDetailsForm = parseFloat(formData.amount) > 49000;
  const handlePrint = async (docID) => {
    try {
      const res = await axios.get(`${baseURL}donation-recpte?docId=${docID}`);
      const decryptedData = decryptData(res?.data?.data, secretKey);
      const receiptData = decryptedData || {};
      // const receiptData = res?.data || {};
      const headerRes = await axios.get(`${baseURL}report-header`);
      const decryptedData1 = decryptData(headerRes?.data?.data, secretKey);
      const headerData = decryptedData1 || {};
      console.log("HD", headerData);
      // const headerData = headerRes?.data || {};

      navigate("/print/donation", { state: { receiptData, headerData } });
    } catch (error) {
      console.error("Printing error:", error);
      showToast("error", "Failed to print receipt");
    }
  };
  const checkPaymentStatus = async (orderId, docID) => {
    paymentCheckInterval.current = setInterval(async () => {
      try {
        const response = await axios.post(
          `${baseURL}verify?orderId=${orderId}`
        );
        const decryptedData = decryptData(response?.data?.data, secretKey);
        if (decryptedData.status === "captured") {
          // setPaymentStatus("success");
          setOpenDialog(false);
          showToast("success", "Payment Success");
          handlePrint(docID);
          setPaymentDetails({
            paymentId: decryptedData.paymentId,
            orderId: orderId,
          });
          clearInterval(paymentCheckInterval.current);
          setTimeout(() => {
            navigate("/");
          }, 3000);

          // setIsCheckingPayment(false);
        }
      } catch (error) {
        console.error("Error checking payment status:", error);
      }
    }, 2000);
  };
  // const isValidMobile = (mobile) => /^[0-9]{10}$/.test(mobile);

  const isValidPAN = (pan) => /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan);
  const finalSubmit = async () => {
    if (!validateForm()) return;

    // if (!isValidMobile(formData.mobile)) {
    //   showToast("error", "Enter a valid 10-digit mobile number");
    //   return;
    // }
    if (showDetailsForm && !isValidPAN(formData.panNumber)) {
      showToast("error", "Enter a valid PAN number (e.g., ABCDE1234F)");
      return;
    }
    let sendData = {
      preparedDt: unixTimestamp,
      fullName: showDetailsForm ? formData.name : "",
      panNumber: showDetailsForm ? formData.panNumber : "",
      donationAmount: formData.amount,
      address1: showDetailsForm ? formData.address1 : "",
      address2: showDetailsForm ? formData.address2 : "",
      selectedCountry: formData.selectedCountry,
      selectedState: showDetailsForm
        ? formData.selectedState
        : {
            name: "",
            code: null,
          },
      selectedDistrict: showDetailsForm
        ? formData.selectedDistrict
        : {
            name: "",
            code: null,
          },
      pincode: showDetailsForm ? formData.pincode : "",
      mobile: formData.mobile,
    };
    let encryptedData = encryptData(sendData, secretKey);
    let payload = { data: encryptedData };
    try {
      setLoading(true);
      const response = await axios.post(`${baseURL}donations`, payload);
      if (response.status === 200) {
        const decryptedData = decryptData(response?.data?.data, secretKey);
        setQrCodeUrl(decryptedData.qrCode);
        setDocId(decryptedData.DocId);
        setOpenDialog(true);
        checkPaymentStatus(decryptedData.orderId, decryptedData.DocId);
      }
    } catch (error) {
      showToast("error", "Failed to submit donation. Please try again.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    getCountries();
  }, []);

  useEffect(() => {
    if (formData.selectedCountry) {
      getStates();
    }
  }, [formData.selectedCountry]);

  const getCountries = async () => {
    try {
      const res = await axios.get(`${baseURL}countries`);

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
      const res = await axios.get(`${baseURL}states`);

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
  const isSmallScreen = useMediaQuery("(max-width:768px)");
  return (
    <Paper
      elevation={5}
      sx={{
        p: 4,
        paddingTop: "10px",
        borderRadius: 5,
        background: "rgba(255,255,255,0.5)",
        display: "inline-table",
        height: "max-content",
        width: isSmallScreen ? "calc(100% - 100px)" : "614px",
        marginBottom: "110px",
      }}
    >
      <Backdrop open={loading} sx={{ color: "#000", zIndex: 10 }}>
        <CircularProgress color="inherit" size="8rem" />
      </Backdrop>
      <Tooltip title={t("mainModal.title2")} arrow>
        <IconButton sx={{ color: "black" }} onClick={() => navigate("/")}>
          <Home />
        </IconButton>
      </Tooltip>
      <Box textAlign="center" mb={4}>
        <Avatar
          sx={{
            m: "auto",
            bgcolor: "transparent",
            width: 111,
            height: 111,
            overflow: "visible",
          }}
        >
          {/* <VolunteerActivism fontSize="large" /> */}

          <Box
            component="img"
            src={donateIcon}
            alt="Donation"
            sx={{
              width: "5em",

              height: "5em",

              fontSize: "inherit",
            }}
          />
        </Avatar>
        <Typography variant="h4" fontWeight="bold" mt={2} color="#E65100">
          {t("dashboardContent.card1.title")}
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          {t("dashboardContent.card1.summary")}
        </Typography>
      </Box>

      <Box sx={{ p: 2 }}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6, md: 6 }}>
            <DmTextfield
              required
              fullWidth
              label={t("donation.mobileNum.label")}
              placeholder={t("donation.mobileNum.placeholder")}
              value={formData.mobile}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  mobile: e.target.value,
                }))
              }
              onKeyDown={(event) => handleKeyDown(event, 15)}
              type="number"
              sx={{ mb: 2 }}
              InputProps={{
                startAdornment: <Phone sx={{ mr: 1 }} />,
              }}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 6 }}>
            <DmTextfield
              required
              fullWidth
              label={t("donation.amount.label")}
              placeholder={t("donation.amount.placeholder")}
              value={formData.amount}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  amount: e.target.value,
                }))
              }
              type="number"
              onKeyDown={(event) => handleKeyDown(event, 12)}
              sx={{ mb: 2 }}
              InputProps={{
                startAdornment: <CurrencyRupee sx={{ mr: 1 }} />,
              }}
            />
          </Grid>
          {showDetailsForm && (
            <>
              <Grid size={{ xs: 12, sm: 6, md: 6 }}>
                <DmTextfield
                  required
                  fullWidth
                  label={t("donation.name.label")}
                  placeholder={t("donation.name.placeholder")}
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      name: e.target.value,
                    }))
                  }
                  sx={{ mb: 2 }}
                  InputProps={{
                    startAdornment: <Person sx={{ mr: 1 }} />,
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 6 }}>
                <DmTextfield
                  required
                  fullWidth
                  label={t("donation.pan.label")}
                  placeholder={t("donation.pan.placeholder")}
                  inputProps={{
                    maxLength: 10,
                  }}
                  value={formData.panNumber}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      panNumber: e.target.value.toUpperCase(),
                    }))
                  }
                  sx={{
                    mb: 2,
                    "& input": {
                      textTransform: "uppercase",
                    },
                    "& input::placeholder": {
                      textTransform: "none",
                    },
                  }}
                  InputProps={{
                    startAdornment: <CreditCard sx={{ mr: 1 }} />,
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 6 }}>
                <DmTextfield
                  required
                  fullWidth
                  label={t("donation.address1.label")}
                  placeholder={t("donation.address1.placeholder")}
                  //   multiline
                  //   rows={2}
                  value={formData.address1}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      address1: e.target.value,
                    }))
                  }
                  sx={{ mb: 2 }}
                  InputProps={{
                    startAdornment: <Home sx={{ mr: 1 }} />,
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 6 }}>
                <DmTextfield
                  fullWidth
                  label={t("donation.address2.label")}
                  placeholder={t("donation.address2.label")}
                  value={formData.address2}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      address2: e.target.value,
                    }))
                  }
                  sx={{ mb: 2 }}
                  InputProps={{
                    startAdornment: <Home sx={{ mr: 1 }} />,
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4, md: 4 }}>
                <DmAutocomplete
                  disabled
                  options={countries}
                  getOptionLabel={(option) => option.name}
                  value={formData.selectedCountry}
                  onChange={(event, newValue) =>
                    setFormData((prev) => ({
                      ...prev,
                      selectedCountry: newValue,
                      selectedState: null,
                      selectedDistrict: null,
                    }))
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label={t("donation.country")}
                      InputProps={{
                        startAdornment: <Language sx={{ mx: 1 }} />,
                      }}
                      variant="outlined"
                      //   error={countryError}
                      required
                      //   onBlur={() =>
                      //     setCountryError(!localData.selectedCountry)
                      //   }
                    />
                  )}
                  sx={{
                    mb: 2,
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4, md: 4 }}>
                <DmAutocomplete
                  options={states}
                  getOptionLabel={(option) => option.name}
                  value={formData.selectedState}
                  onChange={(event, newValue) =>
                    setFormData((prev) => ({
                      ...prev,
                      selectedState: newValue,
                      selectedDistrict: null,
                    }))
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label={t("donation.state")}
                      variant="outlined"
                      //  error={stateError}
                      required
                      //   onBlur={() =>
                      //     setStateError(!localData.selectedState)
                      //   }
                    />
                  )}
                  sx={{
                    mb: 2,
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4, md: 4 }}>
                <DistrictAutocomplete
                  value={formData.selectedDistrict}
                  sx={{
                    mb: 2,
                  }}
                  onChange={(event, newValue) =>
                    setFormData((prev) => ({
                      ...prev,
                      selectedDistrict: newValue,
                    }))
                  }
                  label={t("donation.district")}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      variant="outlined"
                      //   error={districtError}
                      required
                      //   onBlur={() =>
                      //     setDistrictError(!localData.selectedDistrict)
                      //   }
                    />
                  )}
                  stateCode={formData?.selectedState?.code}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4, md: 4 }}>
                <DmTextfield
                  required
                  fullWidth
                  label={t("donation.pincode.label")}
                  placeholder={t("donation.pincode.placeholder")}
                  value={formData.pincode}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      pincode: e.target.value,
                    }))
                  }
                  InputProps={{
                    startAdornment: <LocationPin sx={{ mr: 1 }} />,
                  }}
                  onKeyDown={(event) => handleKeyDown(event, 6)}
                  type="number"
                />
              </Grid>
            </>
          )}
        </Grid>
        <Box display="flex" justifyContent="center" mt={8}>
          <Button
            onClick={finalSubmit}
            variant="contained"
            disabled={parseFloat(formData.amount) === 0}
            sx={{
              backgroundColor: "#EA580C",
              "&:hover": {
                backgroundColor: "#C2410C",
              },
              color: "#fff",
              px: 8,
              py: 2,
              borderRadius: "9999px",
            }}
          >
            {t("donation.button")}
          </Button>
        </Box>
      </Box>

      <Dialog
        className="dm-himmu"
        open={openDialog}
        // onClose={() => setOpenDialog(false)}
        maxWidth="xs"
        fullWidth
        sx={{ backdropFilter: "blur(4px)", bgcolor: "transparent" }}
      >
        {/* ✅ Dialog Header */}
        <DialogTitle
          sx={{
            bgcolor: "#ffa64d",
            color: "white",
            // textAlign: "center",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "5px 15px",
          }}
        >
          <Typography sx={{ fontSize: "1.15rem" }} variant="h6">
            {t("mainModal.title")}
          </Typography>
          <IconButton
            sx={{ color: "white" }}
            onClick={() => setOpenCloseModal(true)}
          >
            <Close />
          </IconButton>
        </DialogTitle>

        {/* ✅ QR Code Display */}
        <DialogContent
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            p: 0,
            m: 0,
            borderRadius: "0px !important",
            backgroundColor: "rgba(255,255,255,0.9)",
          }}
        >
          {qrCodeUrl ? (
            <Box
              sx={{
                width: 290,
                height: 290,
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                borderRadius: 0,
                boxShadow: 3,
                overflow: "hidden",
                bgcolor: "transparent",
                p: 1,
                m: 0,
              }}
            >
              <img src={qrCodeUrl} alt="UPI QR Code" width="315" />
            </Box>
          ) : (
            <Typography variant="body2" color="error">
              Invalid QR Code URL
            </Typography>
          )}
          <Typography sx={{ p: "6px 0px" }}>
            {" "}
            QR code valid for:{" "}
            <span style={{ color: "#4caf50", fontWeight: "600" }}>
              {formatTime(timeLeft)}
            </span>
          </Typography>
        </DialogContent>
      </Dialog>

      <Dialog
        open={openCloseModal}
        // onClose={onClose}
        disableEscapeKeyDown
        sx={{
          "& .MuiBackdrop-root": {
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            pointerEvents: "none",
          },
        }}
      >
        <Backdrop open={loading} sx={{ color: "#000", zIndex: 10 }}>
          <CircularProgress color="inherit" size="8rem" />
        </Backdrop>
        {/* Modal Container */}
        <div style={{ width: "350px", overflow: "hidden" }}>
          {/* Header */}
          <div
            style={{
              backgroundColor: "#fb9d50",

              padding: "53px",
              position: "relative",
              textAlign: "center",
            }}
          >
            <div
              style={{
                width: "80px",
                height: "80px",
                backgroundColor: "white",
                borderRadius: "50%",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                fontSize: "24px",
                color: "#fb9d50",
                margin: "auto",
                border: "2px solid #ddd",
              }}
            >
              ?
            </div>
          </div>

          {/* Body */}
          <DialogTitle
            sx={{
              textAlign: "center",
              fontWeight: "bold",
              fontSize: "18px",
              mt: 1,
            }}
          >
            {t("mainModal.title1")}
          </DialogTitle>

          {/* Buttons */}
          <DialogActions
            sx={{
              justifyContent: "center",
              gap: "16px",
              paddingBottom: "16px",
            }}
          >
            <Button
              variant="contained"
              sx={{
                backgroundColor: "#4A90E2",
                color: "white",
                borderRadius: "20px",
                padding: "8px 24px",
                "&:hover": { backgroundColor: "#357ABD" },
              }}
              onClick={handleClose}
            >
              {t("mainModal.btn1")}
            </Button>
            <Button
              variant="contained"
              sx={{
                backgroundColor: "#D9534F",
                color: "white",
                borderRadius: "20px",
                padding: "8px 24px",
                "&:hover": { backgroundColor: "#C9302C" },
              }}
              onClick={() => setOpenCloseModal(false)}
            >
              {t("mainModal.btn2")}
            </Button>
          </DialogActions>
        </div>
      </Dialog>
    </Paper>
  );
}
