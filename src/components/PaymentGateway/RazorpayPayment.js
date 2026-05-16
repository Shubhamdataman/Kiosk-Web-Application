import axios from "axios";
// import DmLayout from "../../layout/DmLayout";
import { useTheme } from "@emotion/react";
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import showToast from "../../shared/toastConfig";
// import { useAuth } from "../../context/AuthContext";
import { decryptData } from "../../shared/cryptoUtils";
import CryptoJS from "crypto-js";
const RazorpayPayment = () => {
  // const { authData, setAuthData } = useAuth();
  let navigate = useNavigate();
  const location = useLocation();
  const { userDetails, orderId } = location.state || {};
  const baseURL = process.env.REACT_APP_BASE_URL;
  const razorpayKey = process.env.REACT_APP_RAZOR_PAY_KEY;
  const theme = useTheme();
  // const secretKey = CryptoJS.enc.Base64.parse(authData?.secret_key?.encoded);
  const loadRazorpayScript = (src) => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = src;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };
  const razorPayCheckout = async () => {
    try {
      const res = await loadRazorpayScript(
        "https://checkout.razorpay.com/v1/checkout.js"
      );
      if (!res) {
        showToast("error", "Razorpay SDK failed to load. Are you online?");
        return;
      }

      const options = {
        key: razorpayKey,
        amount: userDetails?.donationAmount * 100,
        currency: "INR",
        name: "Payment App",
        description: "Test Transaction",
        order_id: orderId,
        handler: async (response) => {
          try {
            const res = await axios.post(baseURL + "verify", null, {
              params: {
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
              },
              // headers: {
              //   authKey: authData?.authKey,
              // },
            });
            
            // const newKey = res.headers["authkey"]?.toString() || "";
            // if (newKey && authData?.authKey !== newKey) {
            //   setAuthData((prev) => ({ ...prev, authKey: newKey }));
            // }

            // const decryptedData = decryptData(res?.data?.data, secretKey);
            // console.log("DDDDDDShubham", decryptedData);
            // console.log("ppp", response.razorpay_payment_id);
            // Ensure rzp is available before closing
            // rzp.close();
            if (rzp && typeof rzp.close === "function") {
              rzp.close();
            }
            // console.log("resShubhma", response);
            if (res?.status === 200) {
             
              navigate("/success", {
                state: { paymentId: response.razorpay_payment_id },
              });

             
            } else {
              navigate("/failed");
            }
          } catch (error) {
            console.error("Verification failed:", error);
            navigate("/failed");
          }
        },
        prefill: {
          name: userDetails.fullName,
          email: "skk7@gmail.com",
          contact: "",
        },
        // theme: { color: theme.palette.primary.main },
        notes: { description: "Test payment transaction" },
      };

      const rzp = new window.Razorpay({
        ...options,
        modal: {
          ondismiss: () => {
            
            navigate("/failed");
          },
          escape: false, // Prevents user from closing UI with Esc key
          confirm_close: true, // Asks for confirmation before closing
        },
      });
      rzp.close();
      rzp.open();
    } catch (error) {
      console.error("Payment failed:", error);
      navigate("/failed");
    }
  };

  useEffect(() => {
    razorPayCheckout();
  }, []);

  return <>Dataman</>;
};

export default RazorpayPayment;
