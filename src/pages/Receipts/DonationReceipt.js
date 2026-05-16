import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { Backdrop, CircularProgress, Paper } from "@mui/material";
import dataman from "../../assets/images/dataman.png";
import namaste from "../../assets/images/namaste.png";

const DonationReceipt = () => {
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
                  }, 500);
                };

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
    const [datePart, timePart, meridian] = input.split(/[\s:]+/); // ["11/Apr/2025", "03", "59", "pm"]
    const [day, month, year] = datePart.split("/");
    let hour = parseInt(timePart, 10);
    const minute = input.split(/[\s:]+/)[2];
    const mer = input.split(" ")[2];

    if (mer?.toLowerCase() === "pm" && hour < 12) hour += 12;
    if (mer?.toLowerCase() === "am" && hour === 12) hour = 0;

    return `${day}-${month}-${year} ${String(hour).padStart(2, "0")}:${minute}`;
  };

  return `
<div class="receipt" style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
        <h2 style="font-size: 18px;margin-bottom: 0;font-weight: bold;text-align:center;">${
          header?.companyName
        }</h2>
        <div style="font-size: 9px;text-align:center;">
         <strong>${header?.address}</strong>
        </div>
        <div class="divider" style="margin-bottom: 6px;margin-top: 24px;"></div>
        <div style="text-align: center;font-weight: bold;font-size: 12px;text-align:center;"><i>Donation Receipt</i></div>
        <div class="divider" style="margin-top: 6px;margin-bottom: 10px;"></div>
        <div style="text-align: left;display: flex;flex-direction: row;justify-content: space-between;font-size: 9px;">
          <div style="text-align: left;display: inline-block;width:250px;"><strong>Date & Time:</strong> <br><strong>${formatDateTime(
            data["Date & Time"]
          )}</strong></div>
          <div style="text-align: right;display: inline-block;width:250px;"><strong>Receipt No:</strong> <br><strong>${
            data.recId
          }</strong></div>
        </div>
        <div class="divider" style="margin-top: 10px;"></div>

        <div style="text-align: center;font-weight: bold;font-size: 10px;text-align:center;margin-bottom:20px;">
        <strong style="width: 135px;">Recieved with Thanks <br><span style="font-size: 12px">${
          data["Donor"] || ""
        }</span></strong>
        </div>
        <div style="text-align: left;display: flex;flex-direction: column;font-size: 10px;line-height: 1.8;">
        <div style="text-align: left;display: flex;flex-direction: row;justify-content: space-between;">
          <strong style="width: 135px;">Mobile No:</strong>
          <span style="text-align:right;width: calc(100% - 135px);"><strong>${
            data["Mobile"]
          }</strong></span>
        </div>
        <div style="text-align: left;display: flex;flex-direction: row;justify-content: space-between;">
          <strong style="width: 135px;">Amount:</strong>
          <span style="text-align:right;width: calc(100% - 135px);"><strong>₹${
            data["Amount"]
          }</strong></span>
        </div>
        <div style="text-align: left;display: flex;flex-direction: row;justify-content: space-between;">
          <strong style="width: 110px;">Transaction Id:</strong>
          <span style="text-align:right;width: calc(100% - 110px);word-wrap: break-word;"><strong>${
            data["Transaction Id"]
          }</strong></span>
        </div>
        </div>
        <div class="divider" style="margin-top: 18px;"></div>
        <div class="namaste"><img src="${namaste}" style="width:50px;margin:auto;text-align:center;"/></div>
        <div class="thanks">THANK YOU FOR YOUR VISIT</div>
        <div class="divider"></div><div class="footer"><img src="${dataman}" style="width:60px;margin:auto;text-align:center;"/><br>A Dataman Software</div>
    </div>
  `;
};

export default DonationReceipt;

// import { useLocation, useNavigate } from "react-router-dom";
// import { useEffect } from "react";
// import { Backdrop, CircularProgress, Paper } from "@mui/material";

// const DonationReceipt = () => {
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
//         <!DOCTYPE html>
//         <html>
//           <head>
//             <style>
//               body { font-family: Arial; padding: 10px; }
//               @page { size: auto; margin: 0; }
//             </style>
//           </head>
//           <body>
//             ${generateReceiptContent(printData, header)}
//             <script>
//               window.onload = function() {
//                 setTimeout(() => {
//                   window.print();
//                 }, 1000);

//                 window.onafterprint = function() {
//                   setTimeout(() => {
//                     window.parent.postMessage('printComplete', '*');
//                   }, 500);
//                 };

//                 setTimeout(() => {
//                   window.parent.postMessage('printComplete', '*');
//                 }, 10000);
//               };
//             </script>
//           </body>
//         </html>
//       `;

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
//     const [datePart, timePart, meridian] = input.split(/[\s:]+/); // ["11/Apr/2025", "03", "59", "pm"]
//     const [day, month, year] = datePart.split("/");
//     let hour = parseInt(timePart, 10);
//     const minute = input.split(/[\s:]+/)[2];
//     const mer = input.split(" ")[2];

//     if (mer?.toLowerCase() === "pm" && hour < 12) hour += 12;
//     if (mer?.toLowerCase() === "am" && hour === 12) hour = 0;

//     return `${day}-${month}-${year} ${String(hour).padStart(2, "0")}:${minute}`;
//   };

//   return `
//     <div class="receipt" style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
//      <div style="text-align: center; margin-bottom: 10px;">
//         <h3 style="margin: 0;">${header?.companyName}</h3>
//         <div style="font-size: 0.9em;">
//           ${header?.address}<br/>
//           Contact No: ${header?.mobile}<br/>
//           Email: ${header?.email}<br/>
//           GSTIN: ${header?.gstin}
//         </div>
//       </div>
//       <hr style="border: none; border-top: 1px dotted #000; margin: 10px 0;" />
//       <h4 style="text-align: center; margin-bottom: 20px;">Donation Receipt</h4>

//       <div style="margin-bottom: 10px;"><strong>Date & Time:</strong> ${formatDateTime(
//         data["Date & Time"]
//       )}</div>
//       <div style="margin-bottom: 10px;"><strong>Donor:</strong> ${
//         data["Donor"] || "--"
//       }</div>
//       <div style="margin-bottom: 10px;"><strong>Mobile:</strong> ${
//         data["Mobile"]
//       }</div>
//       <div style="margin-bottom: 10px;"><strong>Amount:</strong> ₹${formatAmount(
//         data["Amount"]
//       )}</div>
//       <div style="margin-bottom: 20px;"><strong>Transaction Id:</strong> ${
//         data["Transaction Id"]
//       }</div>

//       <div style="text-align: right; font-size: 0.6em; font-weight: 300;">A Dataman Software</div>
//     </div>
//   `;
// };

// export default DonationReceipt;
