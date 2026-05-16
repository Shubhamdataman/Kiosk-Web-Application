import { Alarm, Home, SupervisorAccount } from "@mui/icons-material";
import {
  Avatar,
  Backdrop,
  Box,
  Button,
  CircularProgress,
  Grid,
  IconButton,
  Paper,
  Tooltip,
  Typography,
  useMediaQuery,
} from "@mui/material";
import showToast from "../../../shared/toastConfig";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Event, Phone, Groups } from "@mui/icons-material";
import axios from "axios";
import { handleKeyDown } from "../../../shared/handleKeydown";
import { format } from "date-fns";
import { getUnixTimestamp } from "../../../shared/dateUtils";
import DmTextfield from "../../../shared/dmToolKit/DmTextfield";
import DmBox from "../../../shared/dmToolKit/DmBox";
import { t } from "i18next";
import queueIcon from "../../../assets/images/queue-icon.png";
import CryptoJS from "crypto-js";
import { useAuth } from "../../../context/AuthContext";
import { encryptData, decryptData } from "../../../shared/cryptoUtils";
const QueueBooking = () => {
  const navigate = useNavigate();
  const baseUrl = process.env.REACT_APP_BASE_URL;
  const [limit, setLimit] = useState(0);
  const [loading, setLoading] = useState(false);
  const { authData, setAuthdata } = useAuth();
  const secretKey = CryptoJS.enc.Base64.parse(authData?.secret_key?.encoded);

  const [formData, setFormData] = useState({
    mobile: "",
    noOfPerson: "",
    date: "",
    time: "",
  });

  const fetchLimit = async () => {
    try {
      const response = await axios.get(`${baseUrl}enviro?id=1`);
      const decryptedData = decryptData(response?.data?.data, secretKey);
      console.log(decryptedData);
      setLimit(decryptedData.allowedPersonPerQueue);
    } catch (error) {
      console.log("Error fetching Limit", error);
    }
  };
  useEffect(() => {
    fetchLimit();
  }, []);
  const getCurrentDateTime = () => {
    const now = new Date();
    return {
      date: format(now, "dd-MMM-yyyy"),
      time: format(now, "HH:mm"),
    };
  };

  const handlePrint = async (docID) => {
    try {
      const res = await axios.get(`${baseUrl}queue-receipt?docId=${docID}`);
      const decryptedData = decryptData(res?.data?.data, secretKey);
      const receiptData = decryptedData || {};
      // const receiptData = res?.data || {};

      const headerRes = await axios.get(`${baseUrl}report-header`);
      const decryptedData1 = decryptData(headerRes?.data?.data, secretKey);
      const headerData = decryptedData1 || {};
      // const headerData = headerRes?.data || {};

      navigate("/print/queue", { state: { receiptData, headerData } });
    } catch (error) {
      console.error("Printing error:", error);
      showToast("error", "Failed to print receipt");
    }

    // First, show the receipt
  };
  const handelSubmit = async () => {
    const { date } = getCurrentDateTime();
    const updatedFormData = {
      preparedDt: getUnixTimestamp(date).toString(),
      mobile: formData.mobile,
      noOfperson: formData.noOfPerson,
    };
    let encryptedData = encryptData(updatedFormData, secretKey);
    let payload = { data: encryptedData };
    try {
      setLoading(true);

      const response = await axios.post(`${baseUrl}queues`, payload);
      if (response.status === 200) {
        const decryptedData = decryptData(response?.data?.data, secretKey);
        handlePrint(decryptedData?.docId);
        showToast("success", "Queue Booking Success");
        setTimeout(() => {
          navigate("/");
        }, 3000);
      } else {
        showToast("error", "Failed to book Queue.");
      }
    } catch (error) {
      // console.log("Error booking queue", error);
      showToast("error", "Error in booking queue");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    const { date, time } = getCurrentDateTime();
    setFormData((prev) => ({
      ...prev,
      date,
      time,
    }));
  }, []);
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
            src={queueIcon}
            alt="Donation"
            sx={{
              width: "5em",

              height: "5em",

              fontSize: "inherit",
            }}
          />
        </Avatar>

        <Typography variant="h4" fontWeight="bold" mt={2} color="#E65100">
          {t("dashboardContent.card3.title")}
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          {t("dashboardContent.card3.summary")}
        </Typography>
      </Box>
      <DmBox sx={{ p: 2 }}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6, md: 6 }}>
            <Box display="flex" alignItems="center" mb={1}>
              <Event sx={{ mr: 1 }} />
              <Typography variant="subtitle1">{t("queue.date")}</Typography>
            </Box>
            <DmTextfield
              fullWidth
              variant="outlined"
              value={formData.date}
              disabled
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 6 }}>
            <Box display="flex" alignItems="center" mb={1}>
              <Alarm sx={{ mr: 1 }} />
              <Typography variant="subtitle1"> {t("queue.time")}</Typography>
            </Box>
            <DmTextfield
              fullWidth
              variant="outlined"
              value={formData.time}
              disabled
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 6 }}>
            <Box display="flex" alignItems="center" mb={1}>
              <Phone sx={{ mr: 1 }} />
              <Typography variant="subtitle1">
                {t("queue.mobileNum.label")}
              </Typography>
            </Box>

            <DmTextfield
              fullWidth
              value={formData.mobile}
              placeholder={t("queue.mobileNum.placeholder")}
              required
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  mobile: e.target.value,
                }))
              }
              type="number"
              onKeyDown={(event) => handleKeyDown(event, 15)}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 6 }}>
            <Box display="flex" alignItems="center" mb={1}>
              <Groups sx={{ mr: 1 }} />
              <Typography variant="subtitle1" sx={{ mr: 1 }}>
                {t("queue.item.label")}
              </Typography>
            </Box>
            <DmTextfield
              fullWidth
              variant="outlined"
              required
              value={formData.noOfPerson}
              placeholder={t("queue.item.placeholder")}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  noOfPerson: e.target.value,
                }))
              }
              onKeyDown={(event) => handleKeyDown(event, 10)}
              type="number"
            />
            <Typography variant="caption" color="error" sx={{ float: "right" }}>
              ({`${t("limit.title")} ${limit} ${t("limit.title1")}`})
            </Typography>
          </Grid>
        </Grid>
        <Box display="flex" justifyContent="center" mt={8}>
          <Button
            onClick={handelSubmit}
            variant="contained"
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
            disabled={
              formData.noOfPerson > limit ||
              !formData.mobile ||
              !formData.noOfPerson
            }
          >
            {t("queue.button")}
          </Button>
        </Box>
      </DmBox>
    </Paper>
  );
};

export default QueueBooking;
