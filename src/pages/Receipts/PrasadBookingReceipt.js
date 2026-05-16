import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { Backdrop, CircularProgress, Paper } from "@mui/material";
import dataman from "../../assets/images/dataman.png";
import namaste from "../../assets/images/namaste.png";

const PrasadBookingReceipt = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const printData = location.state?.receiptData;
  const header = location.state?.headerData;
  useEffect(() => {
    if (printData) {
      const iframe = document.createElement("iframe");
      iframe.style.display = "none";
      document.body.appendChild(iframe);

      const content = `
          <!DOCTYPE html>
          <html>
            <head>
              <style>
              body { font-family: Arial; padding: 10px; }
              .divider {border-top: 2px dashed #000;margin: 15px 0;}
              .thanks {
                  margin-top: 0px;
                  font-weight: bold;
                  font-size: 14px;
                  text-align:center;
              }
              .namaste {
                  font-size: 30px;
                  text-align:center;
              }
              .footer {
                  margin-top: 0px;
                  font-size: 10px;
                  font-weight: bold;
	                line-height: 0.3;
                  text-align:center;
              }
              @page { size: auto; margin: 0; }
            </style>
            </head>
            <body>
              ${generateReceiptContent(printData, header)}
              <script>
    window.onload = function() {
      setTimeout(() => {
        window.print();
      }, 1000);
  
      window.onafterprint = function() {
        setTimeout(() => {
          window.parent.postMessage('printComplete', '*');
        }, 500); // give browser time to flush
      };
  
      // Fallback: send message after X seconds if onafterprint doesn't fire
      setTimeout(() => {
        window.parent.postMessage('printComplete', '*');
      }, 10000);
    };
              </script>
            </body>
          </html>
        `;

      iframe.contentDocument?.open();
      iframe.contentDocument?.write(content);
      iframe.contentDocument?.close();

      const handler = (e) => {
        if (e.data === "printComplete") {
          document.body.removeChild(iframe);
          window.removeEventListener("message", handler);
          navigate("/");
        }
      };
      window.addEventListener("message", handler);
    } else {
      navigate("/");
    }
  }, [printData, navigate, header]);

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
        width: "614px",
      }}
    >
      <Backdrop open={true} sx={{ color: "#000", zIndex: 10 }}>
        <CircularProgress color="inherit" size="8rem" />
      </Backdrop>
    </Paper>
  );
};

const generateReceiptContent = (data, header) => {
  const formatAmount = (amt) => Number(amt || 0).toFixed(2);

  const formatDateTime = (input) => {
    // input example: "11/Apr/2025 12:35 pm"
    const [datePart, timePart, meridian] = input.split(/[\s:]+/); // ["11/Apr/2025", "12", "35", "pm"]
    const [day, month, year] = datePart.split("/");
    let hour = parseInt(timePart, 10);
    const minute = input.split(/[\s:]+/)[2];
    const mer = input.split(" ")[2];

    if (mer?.toLowerCase() === "pm" && hour < 12) hour += 12;
    if (mer?.toLowerCase() === "am" && hour === 12) hour = 0;

    return `${day}/${month}/${year} ${String(hour).padStart(2, "0")}:${minute}`;
  };
  const totalQty = data.parssad.reduce(
    (sum, item) => sum + (item.quantity || 0),
    0
  );
  const totalAmt = data.parssad.reduce(
    (sum, item) => sum + (item.lineAmt || 0),
    0
  );

  return `
   <div class="receipt" style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
        <h2 style="font-size: 18px;margin-bottom: 0;font-weight: bold;text-align:center;">${
          header?.companyName
        }</h2>
        <div style="font-size: 9px;text-align:center;">
          <strong>${header?.address}</strong>
        </div>
        <div class="divider" style="margin-bottom: 6px;margin-top: 24px;"></div>
        <div style="text-align: center;font-weight: bold;font-size: 12px;text-align:center;"><i>Prasad Booking Receipt</i></div>
        <div class="divider" style="margin-top: 6px;margin-bottom: 10px"></div>
        <div style="text-align: left;display: flex;flex-direction: row;justify-content: space-between;font-size: 9px;">
          <div style="text-align: left;display: inline-block;width:250px;">
            <strong>Date & Time:</strong> <br>
            <strong>${formatDateTime(data.v_Date)}</strong>
          </div>
          <div style="text-align: right;display: inline-block;width:250px;">
            <strong>Receipt No:</strong> <br>
            <strong>${data.recId}</strong></div>
          </div>
          <div class="divider" style="margin-top: 10px;"></div>
          <div style="text-align: left;display: flex;flex-direction: column;font-size: 10px;line-height: 1.8;">
            <div style="text-align: left;display: flex;flex-direction: row;justify-content: space-between;">
              <strong style="width: 135px;">Reference No:</strong>
              <span style="text-align:right;width: calc(100% - 135px);"><strong>${
                data.resbanktransrefNo
              }</strong></span>
            </div>
            ${
              data.devoteeName
                ? `
              <div style="text-align: left;display: flex;flex-direction: row;justify-content: space-between;">
                <strong style="width: 135px;">Devotee Name:</strong>
                <span style="text-align:right;width: calc(100% - 135px);">
                  <strong>${data.devoteeName}</strong>
                </span>
              </div>
              `
                : ""
            }
             ${
               data.mobile
                 ? `
             <div style="text-align: left;display: flex;flex-direction: row;justify-content: space-between;">
              <strong style="width: 135px;">Mobile:</strong>
              <span style="text-align:right;width: calc(100% - 135px);"><strong>${data.mobile}</strong></span>
            </div>
              `
                 : ""
             }
           
        </div>
        <div class="divider" style="margin-bottom: 2px;margin-top: 16px;"></div>
        <div class="divider" style="margin-bottom: 15px;margin-top: 2px;"></div>
        <div style="text-align: left;display: flex;flex-direction: column;font-size: 10px;line-height: 1.8;">
        <table border="1" style="width: 100%;max-width: 600px; border-collapse: collapse; margin-bottom: 20px;text-align:center;font-size: 10px !important;">
        <thead>
          <tr style="background-color: #f0f0f0;margin-bottom:10px;">
            <th style="padding: 6px;width:10%;">S.No</th>
            <th style="padding: 6px;width:50%;">Item Name</th>
            <th style="padding: 6px;width:10%;">Rate</th>
            <th style="padding: 6px;width:10%;">Qty</th>
            <th style="padding: 6px;width:20%;">Amnt</th>
          </tr>
        </thead>
        <tbody>
          ${data.parssad
            .map(
              (item) => `
              <tr>
                <td style="padding: 6px; text-align: center;">${item.v_SNo}</td>
                <td style="padding: 6px;">${item.itemName}</td>
                <td style=" padding: 6px; text-align: right;">${formatAmount(
                  item.rate
                )}</td>
                <td style=" padding: 6px; text-align: center;">${
                  item.quantity
                }</td>
                <td style=" padding: 6px; text-align: right;">${formatAmount(
                  item.lineAmt
                )}</td>
              </tr>
            `
            )
            .join("")}
          <tr style="font-weight: bold;">
            <td colspan="3" style=" padding: 6px; text-align: right;">Total</td>
            <td style=" padding: 6px; text-align: center;">${totalQty}</td>
            <td style=" padding: 6px; text-align: right;">₹${formatAmount(
              totalAmt
            )}</td>
          </tr>
        </tbody>
      </table>
        </div>


        <div class="divider" style="margin-top: 15px;"></div>
        <div class="namaste"><img src="${namaste}" style="width:50px;margin:auto;text-align:center;"/></div>
        <div class="thanks">THANK YOU FOR YOUR VISIT</div>
        <div class="divider"></div><div class="footer"><img src="${dataman}" style="width:60px;margin:auto;text-align:center;"/><br>A Dataman Software</div>
    </div>
  `;
};

export default PrasadBookingReceipt;

// import { useLocation, useNavigate } from "react-router-dom";
// import { useEffect } from "react";
// import { Backdrop, CircularProgress, Paper } from "@mui/material";

// const PrasadBookingReceipt = () => {
//   const location = useLocation();
//   const navigate = useNavigate();
//   const printData = location.state?.receiptData;
//   const header = location.state?.headerData;
//   useEffect(() => {
//     if (printData) {
//       const iframe = document.createElement("iframe");
//       iframe.style.display = "none";
//       document.body.appendChild(iframe);

//       const content = `
//           <!DOCTYPE html>
//           <html>
//             <head>
//               <style>
//                 body { font-family: Arial; padding: 10px; }
//                 @page { size: auto; margin: 0; }
//               </style>
//             </head>
//             <body>
//               ${generateReceiptContent(printData, header)}
//               <script>
//     window.onload = function() {
//       setTimeout(() => {
//         window.print();
//       }, 1000);

//       window.onafterprint = function() {
//         setTimeout(() => {
//           window.parent.postMessage('printComplete', '*');
//         }, 500); // give browser time to flush
//       };

//       // Fallback: send message after X seconds if onafterprint doesn't fire
//       setTimeout(() => {
//         window.parent.postMessage('printComplete', '*');
//       }, 10000);
//     };
//               </script>
//             </body>
//           </html>
//         `;

//       iframe.contentDocument?.open();
//       iframe.contentDocument?.write(content);
//       iframe.contentDocument?.close();

//       const handler = (e) => {

//         if (e.data === "printComplete") {
//           document.body.removeChild(iframe);
//           window.removeEventListener("message", handler);
//           navigate("/");
//         }
//       };
//       window.addEventListener("message", handler);
//     } else {
//       navigate("/");
//     }
//   }, [printData, navigate, header]);

//   return (
//     <Paper
//       elevation={5}
//       sx={{
//         p: 4,
//         paddingTop: "10px",
//         borderRadius: 5,
//         background: "rgba(255,255,255,0.5)",
//         display: "inline-table",
//         height: "max-content",
//         width: "614px",
//       }}
//     >
//       <Backdrop open={true} sx={{ color: "#000", zIndex: 10 }}>
//         <CircularProgress color="inherit" size="8rem" />
//       </Backdrop>
//     </Paper>
//   );
// };

// const generateReceiptContent = (data, header) => {
//   const formatAmount = (amt) => Number(amt || 0).toFixed(2);

//   const formatDateTime = (input) => {
//     // input example: "11/Apr/2025 12:35 pm"
//     const [datePart, timePart, meridian] = input.split(/[\s:]+/); // ["11/Apr/2025", "12", "35", "pm"]
//     const [day, month, year] = datePart.split("/");
//     let hour = parseInt(timePart, 10);
//     const minute = input.split(/[\s:]+/)[2];
//     const mer = input.split(" ")[2];

//     if (mer?.toLowerCase() === "pm" && hour < 12) hour += 12;
//     if (mer?.toLowerCase() === "am" && hour === 12) hour = 0;

//     return `${day}/${month}/${year} ${String(hour).padStart(2, "0")}:${minute}`;
//   };
//   const totalQty = data.parssad.reduce(
//     (sum, item) => sum + (item.quantity || 0),
//     0
//   );
//   const totalAmt = data.parssad.reduce(
//     (sum, item) => sum + (item.lineAmt || 0),
//     0
//   );

//   return `
//     <div class="receipt" style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
//       <div style="text-align: center; margin-bottom: 10px;">
//         <h3 style="margin: 0;">${header?.companyName}</h3>
//         <div style="font-size: 0.9em;">
//           ${header?.address}<br/>
//           Contact No: ${header?.mobile}<br/>
//           Email: ${header?.email}<br/>
//           GSTIN: ${header?.gstin}
//         </div>
//       </div>
//       <hr style="border: none; border-top: 1px dotted #000; margin: 10px 0;" />
//       <h4 style="text-align: center; margin-bottom: 20px;">Prasad Booking Receipt</h4>

//       <div style="margin-bottom: 10px;"><strong>Date:</strong> ${formatDateTime(
//         data.v_Date
//       )}</div>
//       <div style="margin-bottom: 10px;"><strong>Receipt No:</strong> ${
//         data.recId
//       }</div>
//       <div style="margin-bottom: 10px;"><strong>Reference No:</strong> ${
//         data.resbanktransrefNo
//       }</div>
//       <div style="margin-bottom: 10px;"><strong>Devotee Name:</strong> ${
//         data.devoteeName
//       }</div>
//       <div style="margin-bottom: 20px;"><strong>Mobile:</strong> ${
//         data.mobile
//       }</div>

//       <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
//         <thead>
//           <tr style="background-color: #f0f0f0;">
//             <th style="border: 1px solid #000; padding: 8px;">S.No</th>
//             <th style="border: 1px solid #000; padding: 8px;">Item Name</th>
//             <th style="border: 1px solid #000; padding: 8px;">Rate</th>
//             <th style="border: 1px solid #000; padding: 8px;">Quantity</th>
//             <th style="border: 1px solid #000; padding: 8px;">Amount</th>
//           </tr>
//         </thead>
//         <tbody>
//           ${data.parssad
//             .map(
//               (item) => `
//               <tr>
//                 <td style="border: 1px solid #000; padding: 8px; text-align: center;">${
//                   item.v_SNo
//                 }</td>
//                 <td style="border: 1px solid #000; padding: 8px;">${
//                   item.itemName
//                 }</td>
//                 <td style="border: 1px solid #000; padding: 8px; text-align: right;">${formatAmount(
//                   item.rate
//                 )}</td>
//                 <td style="border: 1px solid #000; padding: 8px; text-align: center;">${
//                   item.quantity
//                 }</td>
//                 <td style="border: 1px solid #000; padding: 8px; text-align: right;">${formatAmount(
//                   item.lineAmt
//                 )}</td>
//               </tr>
//             `
//             )
//             .join("")}
//           <tr style="font-weight: bold;">
//             <td colspan="3" style="border: 1px solid #000; padding: 8px; text-align: right;">Total</td>
//             <td style="border: 1px solid #000; padding: 8px; text-align: center;">${totalQty}</td>
//             <td style="border: 1px solid #000; padding: 8px; text-align: right;">₹${formatAmount(
//               totalAmt
//             )}</td>
//           </tr>
//         </tbody>
//       </table>

//      <div style="text-align: right; font-size: 0.6em; font-weight: 300;">A Dataman Software</div>
//     </div>
//   `;
// };

// export default PrasadBookingReceipt;
