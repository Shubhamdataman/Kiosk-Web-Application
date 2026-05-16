import {
  Close,
  CurrencyRupee,
  Groups,
  Home,
  Language,
  Person,
  Phone,
  Wc,
} from "@mui/icons-material";
import {
  Avatar,
  Backdrop,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  InputAdornment,
  Paper,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import poojaIcon from "../../../assets/images/pooja-icon.png";
import TrusteeIcon from "../../../assets/images/trustee-icon.png";
import dayjs from "dayjs";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { FaHandsPraying } from "react-icons/fa6";
import { useNavigate, useParams } from "react-router-dom";
import DmTextfield from "../../../shared/dmToolKit/DmTextfield";
import axios from "axios";
import showToast from "../../../shared/toastConfig";
import DmAutocomplete from "../../../shared/dmToolKit/DmAutocomplete";
import DistrictAutocomplete from "../../../components/Autocompletes/DistrictAutocomplete";
import { handleKeyDown } from "../../../shared/handleKeydown";
import {
  convertDateToUnixTimestamp,
  getUnixTimestamp,
} from "../../../shared/dateUtils";
import { PickersDay } from "@mui/x-date-pickers";
import { t } from "i18next";
import {
  getCountries,
  getGenders,
  getPujaList,
  getStates,
} from "../Services/api";
import CryptoJS from "crypto-js";
import { useAuth } from "../../../context/AuthContext";
import { encryptData, decryptData } from "../../../shared/cryptoUtils";
import StatusModal from "./StatusModal";
const PoojaBooking = () => {
  const { type } = useParams();
  const baseUrl = process.env.REACT_APP_BASE_URL;
  const { authData, setAuthdata } = useAuth();
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const showStatusModal = (message) => {
    setStatusMessage(message);
    setStatusModalOpen(true);
  };
  const handleModalClose = () => {
    setStatusModalOpen(false);
    navigate("/");
  };
  const secretKey = CryptoJS.enc.Base64.parse(authData?.secret_key?.encoded);
  const navigate = useNavigate();
  const unixTimestamp = getUnixTimestamp();
  const [loading, setLoading] = useState(false);
  const paymentCheckInterval = useRef(null);
  const [timeLeft, setTimeLeft] = useState(120);
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [docId, setDocId] = useState("");
  const [paymentDetails, setPaymentDetails] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [openCloseModal, setOpenCloseModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [countries, setCountries] = useState([
    { name: "INDIA", code: "100010001" },
  ]);
  const [advdate, setAdvdate] = useState(0);
  const [remainingSlots, setRemainingSlots] = useState(null);
  const [limit, setLimit] = useState(0);
  const [states, setStates] = useState([]);
  const [genderName, setGenderName] = useState([]);
  const [pujaOptions, setPujaOptions] = useState([]);
  const [formData, setFormData] = useState({
    pujaType: "",
    name: "",
    gender: "",
    mobile: "",
    noOfPersons: "",
    address: "",
    selectedCountry: countries[0],
    selectedState: null,
    selectedDistrict: null,
    amount: 0,
  });
  const [selectedPuja, setSelectedPuja] = useState(null);
  const [data, setData] = useState(null);
  useEffect(() => {
    console.log("Selected", selectedPuja);

    if (selectedPuja && remainingSlots) {
      console.log(
        "selectedPuja",
        selectedPuja,
        " remainingSlots",
        remainingSlots
      );
      let maxPersonAllowed = selectedPuja.allowedPersonPerBooking;
      if (selectedPuja.serviceType === "P") {
        if (remainingSlots < maxPersonAllowed) {
          setLimit(remainingSlots);
        } else {
          setLimit(maxPersonAllowed);
        }
      }
      if (selectedPuja.serviceType === "I") {
        setLimit(maxPersonAllowed);
      }
    }
  }, [remainingSlots, selectedPuja]);

  useEffect(() => {
    if (selectedPuja) {
      if (selectedPuja.serviceEvalShortName === "PU" && formData.noOfPersons) {
        let amount = formData.noOfPersons * selectedPuja.rate;
        setFormData((prevFormData) => ({ ...prevFormData, amount: amount }));
      }
      if (selectedPuja.serviceEvalShortName === "FX" && formData.noOfPersons) {
        let amount = selectedPuja.rate;
        setFormData((prevFormData) => ({ ...prevFormData, amount: amount }));
      }
    }
  }, [selectedPuja, formData.noOfPersons]);

  const isFormValid = () => {
    return (
      formData.pujaType &&
      selectedDate &&
      formData.mobile &&
      formData.noOfPersons &&
      formData.noOfPersons <= limit &&
      formData.noOfPersons > 0 &&
      (!formData.selectedState ||
        (formData.selectedState && formData.selectedDistrict))
    );
  };
  const fetchData = async () => {
    const payload = {
      itemCode: selectedPuja.code,
      startDate: unixTimestamp,
    };

    try {
      setLoading(true);
      const response = await axios.get(`${baseUrl}summary`, {
        params: payload,
      });
      const decryptedData = decryptData(response?.data?.data, secretKey);
      console.log("dsdsdsdsdsds", decryptedData);
      if (response.status === 200) {
        // console.log(response.data);
        setData(decryptedData);
      }
    } catch (error) {
      showToast("error", "Error in fetching summary");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    return () => {
      if (paymentCheckInterval.current) {
        clearInterval(paymentCheckInterval.current);
      }
    };
  }, []);
  //timer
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
  //gender
  useEffect(() => {
    const fetchGender = async () => {
      const data = await getGenders();
      if (data) {
        setGenderName(data);
      }
    };
    fetchGender();
  }, []);
  //puja
  useEffect(() => {
    const fetchPujaList = async () => {
      const data = await getPujaList(type);
      const decryptedData = decryptData(data?.data, secretKey);

      if (decryptedData) {
        setPujaOptions(decryptedData);
      }
    };
    fetchPujaList();
  }, []);
  //country
  useEffect(() => {
    const fetchCountries = async () => {
      const data = await getCountries();
      if (data) {
        setCountries(data);
      }
    };
    fetchCountries();
  }, []);
  //state
  useEffect(() => {
    const fetchStates = async () => {
      const data = await getStates();
      if (data) {
        setStates(data);
      }
    };
    if (formData.selectedCountry) {
      fetchStates();
    }
  }, [formData.selectedCountry]);

  const handlePrint = async (docID, type) => {
    try {
      const res = await axios.get(`${baseUrl}booking-receipt?docId=${docID}`);
      const decryptedData = decryptData(res?.data?.data, secretKey);
      console.log("Decryted", decryptedData);

      const receiptData = decryptedData || {};
      // const receiptData = res?.data || {};
      const headerRes = await axios.get(`${baseUrl}report-header`);
      const decryptedData1 = decryptData(headerRes?.data?.data, secretKey);
      const headerData = decryptedData1 || {};
      // const headerData = headerRes?.data || {};
      navigate("/print/puja", { state: { receiptData, headerData, type } });
    } catch (error) {
      console.error("Printing error:", error);
      showToast("error", "Failed to print receipt");
    }
  };

  const checkPaymentStatus = async (orderId, docID) => {
    paymentCheckInterval.current = setInterval(async () => {
      try {
        const response = await axios.post(
          `${baseUrl}verify?orderId=${orderId}`
        );
        const decryptedData = decryptData(response?.data?.data, secretKey);
        console.log("Decrypted Data", decryptedData);
        if (decryptedData.status === "captured") {
          // setPaymentStatus("success");
          setOpenDialog(false);
          showToast("success", "Payment Success");
          handlePrint(docID, type);
          setPaymentDetails({
            paymentId: response.data.paymentId,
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
    }, 5000);
  };
  // const isValidMobile = (mobile) => /^[0-9]{10}$/.test(mobile);
  const finalSubmit = async () => {
    if (!isFormValid()) {
      showToast("error", "Please fill all required fields.");
      return;
    }
    // if (formData.mobile.length < 10) {
    //   showToast("error", "Enter a valid  mobile number");
    //   return;
    // }

    const updatedFormData = {
      preparedDt: unixTimestamp,
      preparedBy: formData.name,
      itemCode: selectedPuja.code,
      noOfPerson: formData.noOfPersons,

      serviceDate: convertDateToUnixTimestamp(selectedDate),
      rate: selectedPuja.rate,
      amount: formData.amount,
      isdCode: "+91",
      mobile: formData.mobile,

      serviceBookingDetails: [
        {
          v_Sno: null,
          name: formData.name,
          genderCode: formData.genderCode || null,
          address: formData.address,
          countryCode: formData.selectedState
            ? formData.selectedCountry.code
            : null,

          stateCode: formData.selectedState?.code || null,
          cityCode: formData.selectedDistrict?.code || null,
          isMainDevotee: "1",
          isdCode: "+91",
          mobile: formData.mobile,
        },
      ],
      currentBooking:
        selectedPuja.serviceType === "P" ? formData.noOfPersons : "1",
    };
    console.log("updatedFormData", updatedFormData);
    let encryptedData = encryptData(updatedFormData, secretKey);
    let payload = { data: encryptedData };
    try {
      setLoading(true);

      if (formData.amount === 0) {
        const response = await axios.post(
          `${baseUrl}book-pooja?category=${type}`,
          payload
        );
        const decryptedData = decryptData(response?.data?.data, secretKey);

        console.log("DDDD", decryptedData);
        console.log("DDDD", decryptedData.status);
        if (response.status === 200) {
          if (decryptedData.status) {
            showStatusModal(decryptedData.status);
            return;
          }
          showToast("success", "Pooja Booking Successful");
          handlePrint(decryptedData?.DocId, type);
          setTimeout(() => {
            navigate("/");
          }, 3000);
        }
      } else {
        const response = await axios.post(
          `${baseUrl}book-pooja?category=${type}`,
          payload
        );
        const decryptedData = decryptData(response?.data?.data, secretKey);
        if (response.status === 200) {
          if (decryptedData.status) {
            showStatusModal(decryptedData.status);
            return;
          }
          setQrCodeUrl(decryptedData.qrCode);
          setDocId(decryptedData.DocId);
          setOpenDialog(true);
          checkPaymentStatus(decryptedData.orderId, decryptedData.DocId);
        }
      }
    } catch (error) {
      showToast("error", "Error in pooja Booking");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = async () => {
    const sendData = {
      docId: docId,
      cancelledDt: unixTimestamp,
      serviceDate: convertDateToUnixTimestamp(selectedDate),
      currentBooking:
        selectedPuja.serviceType === "P" ? formData.noOfPersons : "1",
      itemCode: selectedPuja.code,
    };
    let encryptedData = encryptData(sendData, secretKey);
    let payload = { data: encryptedData };
    try {
      setLoading(true);
      await axios.post(`${baseUrl}cancel-booking`, payload);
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

  // Convert summary into seatAvailability object
  const seatAvailability = useMemo(() => {
    if (!data?.summary) return {};
    return data.summary.reduce((acc, item) => {
      acc[item.vDate] = item.availability;
      return acc;
    }, {});
  }, [data]);

  // Memoized excluded dates set
  const excludedDates = useMemo(() => {
    return new Set(data?.excludedDates || []);
  }, [data]);

  const getAvailability = (date) => {
    const dateKey = date.format("YYYY-MM-DD");
    const availability = seatAvailability[dateKey] ?? null;

    // 👇 Time-based availability check for today
    if (date.isSame(dayjs(), "day") && selectedPuja?.pujaTiming) {
      const pujaDateTime = dayjs(
        `${dateKey} ${selectedPuja.pujaTiming}`,
        "YYYY-MM-DD HH:mm"
      );
      if (pujaDateTime.isBefore(dayjs())) {
        return 0; // Treat today as unavailable if puja time is already passed
      }
    }

    return availability;
  };

  const CustomDay = (props) => {
    const { day, outsideCurrentMonth, ...other } = props;

    const formattedDate = day.format("YYYY-MM-DD");
    const availability = getAvailability(day);
    const isExcluded = excludedDates.has(formattedDate);

    const isDisabled =
      day.isBefore(dayjs().startOf("day")) ||
      day.isAfter(dayjs().add(advdate, "day")) ||
      isExcluded ||
      availability === 0 ||
      availability === null;

    const bgColor =
      isExcluded || availability === 0
        ? "red"
        : availability > 0
        ? "green"
        : undefined;

    return (
      <PickersDay
        {...other}
        disabled={isDisabled}
        day={day}
        outsideCurrentMonth={outsideCurrentMonth}
        sx={{
          backgroundColor: bgColor,
          color: bgColor ? "white" : "inherit",
          borderRadius: "50%",
          "&:hover": {
            backgroundColor: bgColor || "primary.main",
            // opacity: 0.9,
          },
        }}
      />
    );
  };
  const handleDateChange = (e) => {
    console.log(e.toLocaleString());
    // console.log(e);
    setSelectedDate(e);
    setRemainingSlots(getAvailability(e));
  };
  const icon = type === "PUJB" ? poojaIcon : TrusteeIcon;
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
          <Box
            component="img"
            src={icon}
            alt="Donation"
            sx={{
              width: "5em",

              height: "5em",

              fontSize: "inherit",
            }}
          />
        </Avatar>

        <Typography variant="h4" fontWeight="bold" mt={2} color="#E65100">
          {type === "PUJB"
            ? t("dashboardContent.card2.title")
            : t("dashboardContent.card5.title")}
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          {type === "PUJB"
            ? t("dashboardContent.card2.summary")
            : t("dashboardContent.card5.summary")}
        </Typography>
      </Box>
      <Box sx={{ p: 2 }}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6, md: 6 }}>
            <DmAutocomplete
              options={pujaOptions}
              getOptionLabel={(option) => option.name}
              value={formData.pujaType ? { name: formData.pujaType } : null}
              onChange={(event, newValue) => {
                console.log("NV", newValue);
                setFormData((prev) => ({
                  ...prev,
                  pujaType: newValue ? newValue.name : "",
                  // amount: newValue ? newValue.amount : 0,
                  amount: 0,
                  noOfPersons: "",
                }));
                setAdvdate(newValue?.advanceBookingDays);
                setSelectedPuja(newValue);
                setSelectedDate(null);
              }}
              sx={{ width: 280 }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  required
                  fullWidth
                  label={t("puja.pujaType.label")}
                  placeholder={t("puja.pujaType.placeholder")}
                  InputProps={{
                    ...params.InputProps,
                    startAdornment: (
                      <>
                        <InputAdornment position="start">
                          <FaHandsPraying size={20} />
                        </InputAdornment>
                        {params.InputProps.startAdornment}
                      </>
                    ),
                  }}
                />
              )}
            />
          </Grid>
          <Grid sx={{ width: "48%" }} item xs={12} sm={6} md={6}>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DatePicker
                sx={{ width: "100%" }}
                label={t("puja.pujaDate.label")}
                value={selectedDate}
                disabled={!formData.pujaType}
                onChange={handleDateChange}
                minDate={dayjs()}
                maxDate={dayjs().add(advdate, "day")}
                format="DD-MMM-YYYY"
                slots={{ day: CustomDay }}
                onOpen={() => {
                  if (formData.pujaType) {
                    fetchData();
                  }
                }}
                slotProps={{
                  textField: {
                    helperText:
                      selectedDate && getAvailability(selectedDate) > 0
                        ? `${getAvailability(selectedDate)} available`
                        : selectedDate && getAvailability(selectedDate) === 0
                        ? "No  available"
                        : "",
                    FormHelperTextProps: {
                      sx: {
                        color:
                          selectedDate && getAvailability(selectedDate) > 0
                            ? "green"
                            : selectedDate &&
                              getAvailability(selectedDate) === 0
                            ? "red"
                            : "gray",
                        fontWeight: 500,
                      },
                    },
                  },
                }}
              />
            </LocalizationProvider>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 6 }}>
            <DmTextfield
              required
              fullWidth
              label={t("puja.mobile.label")}
              placeholder={t("puja.mobile.placeholder")}
              value={formData.mobile}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  mobile: e.target.value,
                }))
              }
              onKeyDown={(event) => handleKeyDown(event, 15)}
              type="number"
              InputProps={{
                startAdornment: <Phone sx={{ mr: 1 }} />,
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 6 }}>
            <DmTextfield
              required
              fullWidth
              label={t("puja.noOfPer.label")}
              placeholder={t("puja.noOfPer.placeholder")}
              value={formData.noOfPersons}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  noOfPersons: e.target.value,
                }))
              }
              onKeyDown={(event) => handleKeyDown(event, 10)}
              type="number"
              InputProps={{
                startAdornment: <Groups sx={{ mr: 1 }} />,
              }}
            />
            <Typography variant="caption" color="error" sx={{ float: "right" }}>
              ({`${t("limit.title")} ${limit} ${t("limit.title1")}`})
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, sm: 8, md: 8 }}>
            <DmTextfield
              fullWidth
              label={t("puja.name.label")}
              placeholder={t("puja.name.placeholder")}
              value={formData.name}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  name: e.target.value,
                }))
              }
              // onKeyDown={(event) => handleKeyDown(event, 10)}

              InputProps={{
                startAdornment: <Person sx={{ mr: 1 }} />,
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4, md: 4 }}>
            <DmAutocomplete
              options={genderName}
              getOptionLabel={(option) => option.name}
              value={formData.gender ? { name: formData.gender } : null}
              onChange={(event, newValue) => {
                setFormData((prev) => ({
                  ...prev,
                  gender: newValue ? newValue.name : "",
                  genderCode: newValue ? newValue.code : "",
                }));
              }}
              sx={{ width: 180 }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  fullWidth
                  label={t("puja.gender.label")}
                  placeholder={t("puja.gender.placeholder")}
                  InputProps={{
                    ...params.InputProps,
                    startAdornment: (
                      <>
                        <InputAdornment position="start">
                          <Wc sx={{ mr: 0.5 }} />
                        </InputAdornment>
                        {params.InputProps.startAdornment}
                      </>
                    ),
                  }}
                />
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 12, md: 12 }}>
            <DmTextfield
              fullWidth
              label={t("puja.address.label")}
              placeholder={t("puja.address.placeholder")}
              value={formData.address}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  address: e.target.value,
                }))
              }
              // onKeyDown={(event) => handleKeyDown(event, 10)}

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
                  label={t("puja.country.label")}
                  InputProps={{
                    startAdornment: <Language sx={{ mx: 1 }} />,
                  }}
                  variant="outlined"
                  //   error={countryError}
                  // required
                  //   onBlur={() =>
                  //     setCountryError(!localData.selectedCountry)
                  //   }
                />
              )}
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
                  label={t("puja.state.label")}
                  variant="outlined"
                  //  error={stateError}
                  // required
                  //   onBlur={() =>
                  //     setStateError(!localData.selectedState)
                  //   }
                />
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4, md: 4 }}>
            <DistrictAutocomplete
              value={formData.selectedDistrict}
              onChange={(event, newValue) =>
                setFormData((prev) => ({
                  ...prev,
                  selectedDistrict: newValue,
                }))
              }
              required={!!formData.selectedState}
              label={t("puja.district.label")}
              renderInput={(params) => (
                <TextField
                  {...params}
                  variant="outlined"
                  //   error={districtError}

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
              fullWidth
              label={t("puja.amount.label")}
              // value={`51/-`}
              value={`${formData.amount}/-`}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  amount: e.target.value,
                }))
              }
              // onKeyDown={(event) => handleKeyDown(event, 10)}

              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <CurrencyRupee sx={{ mr: 1 }} />
                  </InputAdornment>
                ),
                sx: {
                  "& input.Mui-disabled": {
                    color: "#000", // or use 'text.primary' from theme
                    WebkitTextFillColor: "#000", // This overrides the gray color in Webkit browsers
                  },
                },
              }}
              disabled
            />
          </Grid>
        </Grid>
        <Box display="flex" justifyContent="center" mt={5}>
          <Button
            onClick={finalSubmit}
            variant="contained"
            disabled={!isFormValid()}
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
            {t("puja.button.label")}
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
      <StatusModal
        open={statusModalOpen}
        message={statusMessage}
        onClose={handleModalClose}
      />
    </Paper>
  );
};

export default PoojaBooking;
