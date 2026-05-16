import { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Skeleton,
  Divider,
} from "@mui/material";
// import DmAutocomplete from "../../../../shared/dmToolKit/DmAutocomplete";
import axios from "axios";
import showToast from "../../../../shared/toastConfig";
import { getUnixTimestamp } from "../../../../shared/dateUtils";
import { useTheme } from "@emotion/react";
// import RazorpayPayment from "../PaymentGateway/RazorpayPayment";
import { useNavigate } from "react-router-dom";
// import { useAuth } from "../../context/AuthContext";
import CryptoJS from "crypto-js";
import { decryptData, encryptData } from "../../../../shared/cryptoUtils";
export default function DonationConfirmation({
  modalOpen,
  closeModal,
  userDetails,
}) {
  const baseURL = process.env.REACT_APP_BASE_URL;
  // const { authData, setAuthData } = useAuth();
  const authData = {};
  // const [paymentMethod, setPaymentMethod] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState("");
  const theme = useTheme();
  const razorpayKey = process.env.React_App_RAZOR_PAY_KEY;
  const unixTimestamp = getUnixTimestamp();
  // const secretKey = CryptoJS.enc.Base64.parse(authData?.secret_key?.encoded);
  const secretKey = "";
  let navigate = useNavigate();

  useEffect(() => {
    console.log("confiration poped up ");
  }, []);

  function convertLessThanOneThousand(number) {
    const tensNames = [
      "",
      "Ten",
      "Twenty",
      "Thirty",
      "Forty",
      "Fifty",
      "Sixty",
      "Seventy",
      "Eighty",
      "Ninety",
    ];

    const numNames = [
      "",
      "One",
      "Two",
      "Three",
      "Four",
      "Five",
      "Six",
      "Seven",
      "Eight",
      "Nine",
      "Ten",
      "Eleven",
      "Twelve",
      "Thirteen",
      "Fourteen",
      "Fifteen",
      "Sixteen",
      "Seventeen",
      "Eighteen",
      "Nineteen",
    ];

    let current;

    if (number % 100 < 20) {
      current = numNames[number % 100];
      number = Math.floor(number / 100);
    } else {
      current = numNames[number % 10];
      number = Math.floor(number / 10);

      current = tensNames[number % 10] + (current ? " " + current : "");
      number = Math.floor(number / 10);
    }

    if (number === 0) return current.trim();
    return numNames[number] + " Hundred" + (current ? " " + current : "");
  }

  function numberToWords(number) {
    if (number === 0) return "Zero";

    let result = "";

    if (number >= 100000) {
      result +=
        convertLessThanOneThousand(Math.floor(number / 100000)) + " Lacs ";
      number %= 100000;
    }
    if (number >= 1000) {
      result +=
        convertLessThanOneThousand(Math.floor(number / 1000)) + " Thousand ";
      number %= 1000;
    }
    if (number > 0) {
      result += convertLessThanOneThousand(number);
    }

    return result.trim();
  }

  // const loadRazorpayScript = (src) => {
  //   return new Promise((resolve) => {
  //     const script = document.createElement("script");
  //     script.src = src;
  //     script.onload = () => resolve(true);
  //     script.onerror = () => resolve(false);
  //     document.body.appendChild(script);
  //   });
  // };

  const finalSubmit = async () => {
    let sendData = {
      preparedDt: unixTimestamp,
      fullName: userDetails.fullName,
      panNumber: userDetails.panNumber,
      donationAmount: userDetails.donationAmount,
      address1: userDetails.address1,
      address2: userDetails.address2,
      selectedCountry: userDetails.selectedCountry,
      selectedState: userDetails.selectedState,
      selectedDistrict: userDetails.selectedDistrict,
      pincode: userDetails.pincode,
      // email: userDetails.email,
      mobile: userDetails.mobile,
      // isTaxExemption: userDetails.isTaxExemption,
    };
    // let encryptedData = encryptData(sendData, secretKey);
    // let payload = { data: encryptedData };
    setLoading(true);

    try {
      let config = {
        headers: { authKey: authData?.authKey },
      };
      const response = await axios.post(`${baseURL}donations`, sendData);
      console.log("response", response.data.OrderId);
      // const newKey = response.headers["authkey"]?.toString();
      // if (newKey && authData?.authKey !== newKey) {
      //   // setAuthData((prev) => ({ ...prev, authKey: newKey }));
      // }
      // const decryptedData = decryptData(response?.data?.data, secretKey);
      if (response.status === 200) {
        // showToast("success", "Donation receipt submitted successfully!");
        setOrderId(response.data?.OrderId);
        // RazorpayPayment(response?.data?.OrderId, userDetails.donationAmount);
        // razorPayCheckout(response?.data?.OrderId, userDetails.donationAmount)
        navigate("/payment", {
          state: { userDetails: userDetails, orderId: response.data?.OrderId },
        });
        // <RazorpayPayment orderId={response?.data?.OrderId} amount={userDetails.donationAmount} />
    
      } else {
        showToast("error", "Failed to submit receipt! Try again.");
      }
    } catch (error) {
      console.error(
        "Error submitting donation receipt:",
        error.response?.data || error.message
      );
      showToast("Something went wrong while submitting the receipt!");
    } finally {
      setLoading(false);
    }
  };
  if (loading) {
    return (
      <Box
        sx={{
          height: "100vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-around",
          alignItems: "center",
          padding: 2,
          backgroundColor: "#f4f6f8",
        }}
      >
        <Skeleton
          variant="rectangular"
          animation="wave"
          width="90%"
          height="20%"
        />
        <Skeleton
          variant="rectangular"
          animation="wave"
          width="90%"
          height="20%"
        />
        <Skeleton
          variant="rectangular"
          animation="wave"
          width="90%"
          height="20%"
        />
        <Skeleton
          variant="rectangular"
          animation="wave"
          width="90%"
          height="20%"
        />
      </Box>
    );
  }

  return (
    <Dialog
      open={modalOpen}
      fullWidth
      maxWidth="sm"
      sx={{ backdropFilter: "blur(4px)" }}
    >
      <DialogTitle
        sx={{ bgcolor: "#4fafc9", color: "white", textAlign: "center" }}
      >
        Confirmation
      </DialogTitle>
      <DialogContent sx={{ p: 3, mt: 2 }}>
        <Box display="flex" flexDirection="column" gap={2}>
          <Box display="flex" gap={2}>
            <Typography fontWeight="bold" minWidth={150}>
              Donor Name:
            </Typography>
            <Typography>{userDetails?.fullName}</Typography>
          </Box>
          <Box display="flex" gap={2}>
            <Typography fontWeight="bold" minWidth={150}>
              Donor Address:
            </Typography>
            <Typography>
              {userDetails?.address1}, {userDetails?.address2}
            </Typography>
          </Box>
          <Box display="flex" gap={2}>
            <Typography fontWeight="bold" minWidth={150}>
              Donor Mobile:
            </Typography>
            <Typography>{userDetails?.mobile}</Typography>
          </Box>
          <Box display="flex" gap={2}>
            <Typography fontWeight="bold" minWidth={150}>
              PAN Number:
            </Typography>
            <Typography>
              {"XXXXXX" + userDetails?.panNumber.slice(-4)}
            </Typography>
          </Box>

          <Box display="flex" gap={2}>
            <Typography fontWeight="bold" minWidth={150}>
              Donation Amount (₹):
            </Typography>
            <Typography color="#4fafc9" fontWeight="bold">
              {userDetails
                ? userDetails?.donationAmount.toLocaleString("en-IN")
                : ""}{" "}
              ({numberToWords(userDetails?.donationAmount)} Rupees Only)
            </Typography>
          </Box>
        </Box>
        <Divider sx={{ height: 1, backgroundColor: "black", mt: 1 }} />
      </DialogContent>

      <DialogActions sx={{ justifyContent: "center", pb: 2 }}>
        <Button
          variant="contained"
          sx={{
            bgcolor: "#4fafc9",
            color: "black",
            ":hover": { bgcolor: "#30859c", color: "white" },
          }}
          onClick={closeModal}
        >
          Back
        </Button>
        <Button
          variant="contained"
          sx={{
            bgcolor: "#4fafc9",
            ":hover": { bgcolor: "#30859c", color: "white" },
          }}
          onClick={() => finalSubmit()}
        >
          Donate Now
        </Button>
      </DialogActions>
    </Dialog>
  );
}
