import {
  Description,
  FormatListBulleted,
  Home,
  Https,
  Phone,
} from "@mui/icons-material";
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
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { handleKeyDown } from "../../../shared/handleKeydown";
import axios from "axios";
import showToast from "../../../shared/toastConfig";
import { format } from "date-fns";
import { getUnixTimestamp } from "../../../shared/dateUtils";
import DmTextfield from "../../../shared/dmToolKit/DmTextfield";
import DmBox from "../../../shared/dmToolKit/DmBox";
import { useTranslation } from "react-i18next";
import depositIcon from "../../../assets/images/safe-deposit-icon.png";
import CryptoJS from "crypto-js";
import { useAuth } from "../../../context/AuthContext";
import { encryptData, decryptData } from "../../../shared/cryptoUtils";
const SaveDepositBox = () => {
  const { t } = useTranslation();
  const { authData, setAuthdata } = useAuth();

  const navigate = useNavigate();
  const baseUrl = process.env.REACT_APP_BASE_URL;
  const [loading, setLoading] = useState(false);
  const secretKey = CryptoJS.enc.Base64.parse(authData?.secret_key?.encoded);

  const [formData, setFormData] = useState({
    date: "",
    mobile: "",
    noOfItems: "",
    itemDescription: "",
  });
  const getCurrentDateTime = () => {
    const now = new Date();
    return {
      date: format(now, "dd-MMM-yyyy"),
      time: format(now, "HH:mm"),
    };
  };
  const handlePrint = async (docID) => {
    try {
      const res = await axios.get(`${baseUrl}locker-receipt?docId=${docID}`);
      const decryptedData = decryptData(res?.data?.data, secretKey);
      const receiptData = decryptedData || {};
      // const receiptData = res?.data || {};

      const headerRes = await axios.get(`${baseUrl}report-header`);
      const decryptedData1 = decryptData(headerRes?.data?.data, secretKey);
      const headerData = decryptedData1 || {};
      // const headerData = headerRes?.data || {};

      navigate("/print/safeDeposit/User", {
        state: { receiptData, headerData },
      });
    } catch (error) {
      console.error("Printing error:", error);
      showToast("error", "Failed to print receipt");
    }
  };
  const handelSubmit = async () => {
    const { date } = getCurrentDateTime();
    const updatedFormData = {
      preparedDt: getUnixTimestamp(date).toString(),
      mobile: formData.mobile,
      noOfItems: formData.noOfItems,
      itemDescription: formData.itemDescription,
    };

    let encryptedData = encryptData(updatedFormData, secretKey);

    let payload = { data: encryptedData };
    try {
      setLoading(true);
      const response = await axios.post(`${baseUrl}deposite`, payload);
      if (response.status === 200) {
        const decryptedData = decryptData(response?.data?.data, secretKey);
        handlePrint(decryptedData?.docId);
        showToast("success", "Deposit Box Booking Successfully");

        setTimeout(() => {
          navigate("/");
        }, 3000);
      } else {
        showToast("error", "Failed to book Deposit Box.");
      }
    } catch (error) {
      // console.log("Error booking queue", error);
      showToast("error", "Error in booking Deposit Box");
      console.log("catchbox");
    } finally {
      setLoading(false);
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
          <Box
            component="img"
            src={depositIcon}
            alt="Donation"
            sx={{
              width: "5em",

              height: "5em",

              fontSize: "inherit",
            }}
          />
        </Avatar>
        <Typography variant="h4" fontWeight="bold" mt={2} color="#E65100">
          {t("dashboardContent.card6.title")}
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          {t("dashboardContent.card6.summary")}
        </Typography>
      </Box>
      <DmBox sx={{ p: 2 }}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6, md: 6 }}>
            <Box display="flex" alignItems="center" mb={1}>
              <Phone sx={{ mr: 1 }} />
              <Typography variant="subtitle1">
                {t("deposit.mobileNum.label")}
              </Typography>
            </Box>

            <DmTextfield
              fullWidth
              value={formData.mobile}
              type="number"
              placeholder={t("deposit.mobileNum.placeholder")}
              required
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  mobile: e.target.value,
                }))
              }
              onKeyDown={(event) => handleKeyDown(event, 15)}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 6 }}>
            <Box display="flex" alignItems="center" mb={1}>
              <FormatListBulleted sx={{ mr: 1 }} />
              <Typography variant="subtitle1" sx={{ mr: 1 }}>
                {t("deposit.item.label")}
              </Typography>
            </Box>
            <DmTextfield
              fullWidth
              variant="outlined"
              required
              value={formData.noOfItems}
              placeholder={t("deposit.item.placeholder")}
              onKeyDown={(event) => handleKeyDown(event, 10)}
              type="number"
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  noOfItems: e.target.value,
                }))
              }
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <Box display="flex" alignItems="center" mb={1}>
              <Description sx={{ mr: 1 }} />
              <Typography variant="subtitle1" sx={{ mr: 1 }}>
                {t("deposit.desc.label")}
              </Typography>
            </Box>
            <DmTextfield
              fullWidth
              variant="outlined"
              value={formData.itemDescription}
              placeholder={t("deposit.desc.placeholder")}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  itemDescription: e.target.value,
                }))
              }
              multiline
              minRows={2}
            />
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
            disabled={!formData.mobile || !formData.noOfItems}
          >
            {t("deposit.button")}
          </Button>
        </Box>
      </DmBox>
    </Paper>
  );
};

export default SaveDepositBox;
