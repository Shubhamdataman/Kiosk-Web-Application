import React from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Home from "../pages/Home";
import DonationForm from "../pages/Modules/Donation/DonationForm";
import { FormProvider } from "../context/FormContext";
import DmLayout from "../components/DmLayout";
import RazorpayPayment from "../components/PaymentGateway/RazorpayPayment";
import PaymentSuccessUi from "../components/PaymentGateway/PaymentSuccessUi";
import PaymentFailedUi from "../components/PaymentGateway/PaymentFailedUi";
import DonationForm1 from "../pages/Modules/DonationForm1";
import QueueBooking from "../pages/Modules/QueueBooking";
import SaveDepositBox from "../pages/Modules/SaveDepositBox";
import PrasadBooking from "../pages/Modules/PrasadBooking";
import PoojaBooking from "../pages/Modules/PoojaBooking";
import PrasadBookingReceipt from "../pages/Receipts/PrasadBookingReceipt";
import DonationReceipt from "../pages/Receipts/DonationReceipt";
import QueueBookingReceipt from "../pages/Receipts/QueueBookingReceipt";
import SafeDepositBoxReceiptUser from "../pages/Receipts/SafeDepositBoxReceiptUser";
import PujaBookingReceipt from "../pages/Receipts/PujaBookingReceipt";

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/" element={<DmLayout />}>
          {/* <Route path="/do" element={<DonationForm />} /> */}
          <Route path="/donation" Component={DonationForm1} />
          <Route path="que-booking" Component={QueueBooking} />
          <Route path="/save-deposit-box" Component={SaveDepositBox} />
          <Route path="/prasad-booking" Component={PrasadBooking} />
          <Route path="/pooja-booking/:type" Component={PoojaBooking} />
          <Route path="/print/prasad" Component={PrasadBookingReceipt} />
          <Route path="/print/donation" Component={DonationReceipt} />
          <Route path="/print/queue" Component={QueueBookingReceipt} />
          <Route path="/print/safeDeposit/User" Component={SafeDepositBoxReceiptUser} />
          <Route path="/print/puja" Component={PujaBookingReceipt}/>
          {/* <Route path="/trustee-darshan/:id" Component={PoojaBooking} /> */}
          {/* <Route path="/payment" Component={RazorpayPayment} />
          <Route path="/success" Component={PaymentSuccessUi} />
          <Route path="/failed" Component={PaymentFailedUi} /> */}
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
