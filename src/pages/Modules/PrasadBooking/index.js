import {
  Add,
  ArrowBack,
  Close,
  Home,
  Person,
  Phone,
  Remove,
  ShoppingBag,
  SupervisorAccount,
} from "@mui/icons-material";
import {
  Avatar,
  Backdrop,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CardHeader,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
} from "@mui/material";
import axios from "axios";
import React, { useEffect, useRef, useState } from "react";
import { t } from "i18next";
import { useNavigate } from "react-router-dom";
import showToast from "../../../shared/toastConfig";
import { format } from "date-fns";
import { getUnixTimestamp } from "../../../shared/dateUtils";
import { FaGift } from "react-icons/fa";
import { handleKeyDown } from "../../../shared/handleKeydown";
import { toast } from "react-toastify";
import DmTextfield from "../../../shared/dmToolKit/DmTextfield";
import prasadIcon from "../../../assets/images/prasad-icon.png";
import CryptoJS from "crypto-js";
import { useAuth } from "../../../context/AuthContext";
import { encryptData, decryptData } from "../../../shared/cryptoUtils";
const PrasadBooking = () => {
  const baseUrl = process.env.REACT_APP_BASE_URL;
  const { authData, setAuthdata } = useAuth();
  const secretKey = CryptoJS.enc.Base64.parse(authData?.secret_key?.encoded);
  const navigate = useNavigate();
  const paymentCheckInterval = useRef(null);
  const [paymentDetails, setPaymentDetails] = useState(null);
  const [docId, setDocId] = useState("");
  const [timeLeft, setTimeLeft] = useState(120);
  const [openDialog, setOpenDialog] = useState(false);
  const [openDialog1, setOpenDialog1] = useState(false);
  const [openCloseModal, setOpenCloseModal] = useState(false);

  const [qrCodeUrl, setQrCodeUrl] = useState("");

  const [items, setItems] = useState([]);
  const [limit, setLimit] = useState();
  const [loading, setLoading] = useState(false);
  const unixTimestamp = getUnixTimestamp();
  const [formData, setFormData] = useState({
    mobile: "",
    name: "",
  });

  useEffect(() => {
    console.log("doccciss", docId);
  }, [docId]);
  const handleClose = async () => {
    const payload = {
      docId: docId,
      cancelledDt: unixTimestamp,
    };

    try {
      setLoading(true);
      await axios.post(`${baseUrl}cancel-prassad`, null, {
        params: payload,
      });
      if (paymentCheckInterval.current) {
        clearInterval(paymentCheckInterval.current);
      }
      navigate("/");
      showToast("info", "Transaction cancelled");
      // setOpenDialog(false);
      // setOpenDialog1(false);
    } catch (error) {
      console.log("error in Cancellation");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    let timer;

    if (openDialog) {
      setTimeLeft(120);

      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            if (docId) handleClose();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => clearInterval(timer);
  }, [openDialog, docId]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  useEffect(() => {
    return () => {
      if (paymentCheckInterval.current) {
        clearInterval(paymentCheckInterval.current);
      }
    };
  }, []);

  const fetchData = async () => {
    try {
      const response = await axios.get(`${baseUrl}item`);
      const decryptedData = decryptData(response?.data?.data, secretKey);
      // const data = response.data;
      const formattedData = decryptedData.map((item, index) => ({
        sNo: index + 1,
        code: item.code,
        name: item.name,
        rate: item.rate,
        saleUnit: item.saleUnit,
        quantity: 0,
        amount: 0,
      }));
      console.log(formattedData);
      setItems(formattedData);
      // showToast("success", "Data fetch");
    } catch (error) {
      showToast("error", "Error in fetching Items");
    }
  };
  const fetchLimit = async () => {
    try {
      const response = await axios.get(`${baseUrl}enviro?id=1`);
      const decryptedData = decryptData(response?.data?.data, secretKey);
      setLimit(decryptedData.devoteeControlAc);
    } catch (error) {
      console.log("Error fetching Limit", error);
    }
  };

  useEffect(() => {
    fetchData();
    fetchLimit();
  }, []);
  const handleQuantityChange = (sNo, newQuantity, rate) => {
    setItems((prevItems) =>
      prevItems.map((item) =>
        item.sNo === sNo
          ? { ...item, quantity: newQuantity, amount: newQuantity * rate }
          : item
      )
    );
  };
  const getCurrentDateTime = () => {
    const now = new Date();
    return {
      date: format(now, "dd-MMM-yyyy"),
    };
  };

  const handlePrint = async (docID) => {
    try {
      const res = await axios.get(`${baseUrl}prassad-receipt?docId=${docID}`);
      const decryptedData = decryptData(res?.data?.data, secretKey);
      const receiptData = decryptedData || {};
      // const receiptData = res?.data || {};
      const headerRes = await axios.get(`${baseUrl}report-header`);
      const decryptedData1 = decryptData(headerRes?.data?.data, secretKey);
      const headerData = decryptedData1 || {};
      // const headerData = headerRes?.data || {};
      navigate("/print/prasad", { state: { receiptData, headerData } });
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
        if (decryptedData.status === "captured") {
          // setPaymentStatus("success");
          setOpenDialog(false);
          setOpenDialog1(false);
          showToast("success", "Payment Success");
          handlePrint(docID);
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
    }, 2000);
  };
  const totalAmount = items.reduce((total, item) => total + item.amount, 0);
  const handleSubmit = async () => {
    const selectedItems = items
      .filter((item) => item.quantity > 0)
      .map(({ sNo, name, ...rest }) => rest);
    const { date } = getCurrentDateTime();
    const sendData = {
      prasad: selectedItems,
      total: totalAmount,
      name: formData.name,
      mobile: formData.mobile,
      partyCode: limit,
      preparedDt: getUnixTimestamp(date),
    };
    console.log(sendData);
    let encryptedData = encryptData(sendData, secretKey);
    let payload = { data: encryptedData };
    try {
      setLoading(true);
      const response = await axios.post(`${baseUrl}book`, payload);
      if (response.status === 200) {
        const decryptedData = decryptData(response?.data?.data, secretKey);
        setQrCodeUrl(decryptedData.qrCode);
        setDocId(decryptedData.DocId);
        setOpenDialog1(true);
        checkPaymentStatus(decryptedData.orderId, decryptedData.DocId);
      }
      // console.log(response);

      // showToast("success", "saved Successfully");
    } catch (error) {
      showToast("Error in post Booking");
    } finally {
      setLoading(false);
    }

    console.log(payload);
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
        marginBottom: "130px",
      }}
    >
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
          {/* <SupervisorAccount sx={{ fontSize: "3rem" }} /> */}
          {/* <FaGift size={40} /> */}
          <Box
            component="img"
            src={prasadIcon}
            alt="Donation"
            sx={{
              width: "5em",
              height: "5em",
              fontSize: "inherit",
            }}
          />
        </Avatar>

        <Typography variant="h4" fontWeight="bold" mt={2} color="#E65100">
          {t("dashboardContent.card4.title")}
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          {t("dashboardContent.card4.summary")}
        </Typography>
      </Box>
      <Card
        variant="outlined"
        sx={{
          maxWidth: "900px",
          mx: "auto",
          borderRadius: "10px",
          // boxShadow: 3,
          // border: 2,
          // borderColor: "#FFB300",
          // bgcolor: "#FFFDE7",
        }}
      >
        <CardHeader
          title={
            <Typography
              variant="h5"
              sx={{ fontWeight: "bold", textAlign: "center" }}
            >
              {t("prasad.list.header")}
            </Typography>
          }
          // sx={{ bgcolor: "#FFA726", color: "white", textAlign: "center" }}
        />
        <CardContent>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6, md: 6 }}>
              <DmTextfield
                size="small"
                // required
                fullWidth
                placeholder={t("prasad.name.placeholder")}
                label={t("prasad.name.label")}
                value={formData.name}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    name: e.target.value,
                  }))
                }
                // sx={{ mb: 3 }}
                InputProps={{
                  startAdornment: <Person sx={{ mr: 1 }} />,
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 6 }}>
              <DmTextfield
                size="small"
                placeholder={t("prasad.mobile.placeholder")}
                // required
                fullWidth
                label={t("prasad.mobile.label")}
                value={formData.mobile}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    mobile: e.target.value,
                  }))
                }
                onKeyDown={(event) => handleKeyDown(event, 15)}
                type="number"
                // sx={{ mb: 3 }}
                InputProps={{
                  startAdornment: <Phone sx={{ mr: 1 }} />,
                }}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      <Card
        className="dm-order"
        sx={{ marginTop: "10px", borderRadius: "10px" }}
      >
        <CardContent className=" dm-order-top">
          <TableContainer
            component={Paper}
            sx={{ boxShadow: "none", maxHeight: "280px", overflowY: "auto" }}
          >
            <Table stickyHeader>
              <TableHead>
                <TableRow sx={{ bgcolor: "#FFECB3" }}>
                  <TableCell>{t("prasad.table.label1")}</TableCell>
                  <TableCell>{t("prasad.table.label2")}</TableCell>
                  <TableCell>{t("prasad.table.label3")}</TableCell>
                  <TableCell align="center">
                    {" "}
                    {t("prasad.table.label4")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {items.map((item, index) => (
                  <TableRow key={index}>
                    <TableCell>{item.sNo}</TableCell>
                    <TableCell>{item.name}</TableCell>
                    <TableCell sx={{ color: "#777", fontWeight: "700" }}>
                      ₹{item.rate}/-
                    </TableCell>
                    <TableCell align="center">
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: "10px",
                        }}
                      >
                        <Button
                          variant="contained"
                          color="error"
                          size="medium"
                          sx={{
                            fontSize: "17px",
                            color: "#E57373",
                            border: "2px solid #E57373",
                            backgroundColor: "transparent",
                          }}
                          onClick={() =>
                            handleQuantityChange(
                              item.sNo,
                              Math.max(0, item.quantity - 1),
                              item.rate
                            )
                          }
                        >
                          <Remove className="dm-minus-icon-style" />
                        </Button>
                        <Typography
                          sx={{ color: "#666", fontWeight: "700" }}
                          component="span"
                        >
                          {item.quantity}
                        </Typography>
                        <Button
                          variant="contained"
                          color="success"
                          size="medium"
                          sx={{
                            fontSize: "17px",
                            color: "#4CAF50",
                            border: "2px solid #4CAF50",
                            backgroundColor: "transparent",
                          }}
                          onClick={() =>
                            handleQuantityChange(
                              item.sNo,
                              item.quantity + 1,
                              item.rate
                            )
                          }
                        >
                          <Add className="dm-plus-icon-style" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Typography
            variant="h6"
            sx={{
              textAlign: "right",
              mt: 2,
              p: "8px 20px",
              bgcolor: "#f8931f",
              color: "#fff",
              borderRadius: 1,
            }}
          >
            <span
              style={{
                float: "left",
                fontSize: "19px",
                verticalAlign: "middle",
                position: "relative",
                top: "4px",
              }}
            >
              {t("prasad.amount.label")}
            </span>
            <span
              style={{
                fontSize: "23px",
                verticalAlign: "middle",
                display: "inline-block",
              }}
            >
              ₹{totalAmount}
            </span>
          </Typography>
          {/* )} */}
          <Button
            onClick={() => {
              setOpenDialog(true);
            }}
            variant="contained"
            color="warning"
            startIcon={<ShoppingBag />}
            disabled={totalAmount === 0}
            style={{
              marginTop: "24px",
              width: "210px",
              padding: "10px",
              borderRadius: "6px",
              backgroundColor:
                totalAmount > 0 ? "#c0241d" : "rgba(0, 0, 0, 0.12)",
              position: "relative",
              left: "100%",
              transform: "translateX(-100%)",
            }}
          >
            {t("prasad.table.button")}
          </Button>
        </CardContent>
        {/* <CardActions
          sx={{
            display: "flex",
            justifyContent: "space-between",
            p: 2,
            bgcolor: "#FFF3E0",
            borderTop: "1px solid #FFB300",
          }}
        >
          <Button
            onClick={() => {
              setOpenDialog(true);
            }}
            variant="contained"
            color="warning"
            startIcon={<ShoppingBag />}
            disabled={totalAmount === 0}
          >
            Buy Now
          </Button>
        </CardActions> */}
      </Card>
      <Dialog
        open={openDialog}
        onClose={() => {
          setOpenDialog(false);
        }}
        fullWidth
        maxWidth="xs"
      >
        <Backdrop open={loading} sx={{ color: "#000", zIndex: 10 }}>
          <CircularProgress color="inherit" size="8rem" />
        </Backdrop>
        <DialogTitle
          sx={{
            background: "linear-gradient(to right, #FB8C00, #FFCA28)",
            color: "white",
            display: "flex",
            justifyContent: "center",
            fontSize: "1.5rem",
            fontWeight: "bold",
          }}
        >
          {t("prasad.modal.header")}
          <IconButton
            onClick={() => {
              setOpenDialog(false);
            }}
            sx={{ position: "absolute", right: 8, top: 8, color: "white" }}
          >
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ p: 3 }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: "#FFECB3" }}>
                  <TableCell>
                    <b>{t("prasad.modal.label1")}</b>
                  </TableCell>
                  <TableCell>
                    <b>{t("prasad.modal.label2")}</b>
                  </TableCell>
                  <TableCell align="center">
                    <b>{t("prasad.modal.label3")}</b>
                  </TableCell>
                  <TableCell align="right">
                    <b>{t("prasad.modal.label4")}</b>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {items
                  .filter((item) => item.quantity > 0)
                  .map((item) => (
                    <TableRow key={item.sNo}>
                      <TableCell>{item.name}</TableCell>
                      <TableCell>₹{item.rate}</TableCell>
                      <TableCell align="center">X {item.quantity}</TableCell>
                      <TableCell align="right">
                        ₹{item.rate * item.quantity}
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableContainer>
          <Typography
            variant="h6"
            align="right"
            sx={{ mt: 2, fontWeight: "bold", p: "0px 12px" }}
          >
            <span
              style={{
                float: "left",
                fontSize: "19px",
                verticalAlign: "middle",
                position: "relative",
                top: "4px",
              }}
            >
              {t("prasad.modal.final")}
            </span>{" "}
            <span
              style={{
                fontSize: "23px",
                verticalAlign: "middle",
                display: "inline-block",
                color: "rgb(192, 36, 29)",
              }}
            >
              ₹{totalAmount}
            </span>
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3, backgroundColor: "#FFF8E1" }}>
          <Button
            fullWidth
            onClick={handleSubmit}
            variant="contained"
            color="success"
            sx={{
              py: 1.5,
              fontSize: "1.1rem",
              backgroundColor: "rgb(192, 36, 29)",
            }}
          >
            {t("prasad.modal.button")}
          </Button>
        </DialogActions>
      </Dialog>
      <Dialog
        className="dm-himmu"
        open={openDialog1}
        // onClose={() => setOpenDialog1(false)}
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
};

export default PrasadBooking;
