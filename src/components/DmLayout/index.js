import React from "react";
import {
  Box,
  Typography,
  Button,
  useMediaQuery,
  Autocomplete,
  TextField,
  Grid,
} from "@mui/material";
import { Outlet } from "react-router-dom";
import ramMandirImg from "../../assets/images/ram-mandir-svg.svg";
import ramText from "../../assets/images/ram-svg.svg";
import bgImg from "../../assets/images/bg.png";
import bgTopImg from "../../assets/images/topBg.jpg";
import bgBottomImg from "../../assets/images/bottomBg.jpg";
import donateIcon from "../../assets/images/donate-icon.png";
import poojaIcon from "../../assets/images/pooja-icon.png";
import queueIcon from "../../assets/images/queue-icon.png";
import prasadIcon from "../../assets/images/prasad-icon.png";
import trusteeIcon from "../../assets/images/trustee-icon.png";
import safeDepositIcon from "../../assets/images/safe-deposit-icon.png";
import bannerImage from "../../assets/images/banner.png";
import bottomLeftImage from "../../assets/images/bottomLeftImage.png";
import bottomRightImage from "../../assets/images/bottomRightImage.png";
import Carousel from "../../pages/Home/Crausal";
import bgSbiLogo from "../../assets/images/SBI-Logo.png";
import bgDatamanLogo from "../../assets/images/dataman-logo.png";
const languages = [
  { code: "US", language: "English", native: "English" },
  { code: "IN", language: "Hindi", native: "हिन्दी" },
];

const options = [
  {
    name: "Donation",
    subName: "According to your Faith",
    icon: (
      <Box
        component="img"
        src={donateIcon}
        alt="Donation"
        sx={{
          width: "3em",
          height: "3em",
          fontSize: "inherit",
        }}
      />
    ),
    path: "/donation",
  },
  {
    name: "Pooja Booking",
    subName: "According to your Time",
    icon: (
      <Box
        component="img"
        src={poojaIcon}
        alt="Donation"
        sx={{
          width: "3em",
          height: "3em",
          fontSize: "inherit",
        }}
      />
    ),
    path: "/pooja-booking",
  },
  {
    name: "Queue Booking",
    subName: "According to your Family",
    icon: (
      <Box
        component="img"
        src={queueIcon}
        alt="Donation"
        sx={{
          width: "3em",
          height: "3em",
          fontSize: "inherit",
        }}
      />
    ),
    path: "/que-booking",
  },
  {
    name: "Prasad Booking",
    subName: "Sacred Offering From Temple",
    icon: (
      <Box
        component="img"
        src={prasadIcon}
        alt="Donation"
        sx={{
          width: "3em",
          height: "3em",
          fontSize: "inherit",
        }}
      />
    ),
    path: "/prasad-booking",
  },
  {
    name: "Trustee Darshan",
    subName: "Avoiding long queues",
    icon: (
      <Box
        component="img"
        src={trusteeIcon}
        alt="Donation"
        sx={{
          width: "3em",
          height: "3em",
          fontSize: "inherit",
        }}
      />
    ),
    path: "/trustee-darshan",
  },
  {
    name: "Safe Deposit Box",
    subName: "Short-term storage for pilgrims",
    icon: (
      <Box
        component="img"
        src={safeDepositIcon}
        alt="Donation"
        sx={{
          width: "3em",
          height: "3em",
          fontSize: "inherit",
        }}
      />
    ),
    path: "/save-deposit-box",
  },
];

export default function DmLayout() {
  const isSmallScreen = useMediaQuery("(max-width:600px)");
  const isMediumScreen = useMediaQuery("(max-width:960px)");
  return (
    <Box
      // component="div"
      sx={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        backgroundImage: `url(${bgImg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        color: "#000",
        overflowY: "auto",
      }}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          width: "100%",
        }}
      >
        <Box
          component="img"
          src={bgTopImg}
          sx={{
            // width: isSmallScreen ? "60px" : "100px",
            height: "40px",
            width: "100%",
            // ml: isSmallScreen ? 2 : 10,
          }}
        />
      </Box>
      <Box
        component="div"
        sx={{
          display: "flex",
          alignItems: "center",
          width: "100%",
          flexDirection: "column",
        }}
      >
        <Box
          component="div"
          sx={{
            display: "flex",
            padding: "14px 0px",
            alignItems: "center",
            width: "calc(100% - 48px)",
          }}
        >
          <Typography
            sx={{
              position: "absolute",
              bottom: "93px",
              right: "0",
              fontSize: "12px",
              left: "50%",
              transform: "translateX(-50%)",
              textAlign: "center",
              marginLeft: "25px",
            }}
          >
            Powered by
          </Typography>
          <Box
            component="img"
            sx={{
              height: "66px",
              position: "fixed",
              bottom: "48px",
              right: "0",
              left: "50%",
              textAlign: "center",
              transform: "translateX(-50%)",
            }}
            src={bgDatamanLogo}
          ></Box>
          {/* <Autocomplete
            options={languages}
            sx={{
              width: 200,
              marginLeft: "auto",
              backgroundColor: "rgba(255,255,255,0.6)",
            }}
            getOptionLabel={(option) => option.native}
            renderOption={(props, option) => (
              <li {...props} key={option.code}>
                <img
                  loading="lazy"
                  width="20"
                  src={`https://flagcdn.com/w40/${option.code.toLowerCase()}.png`}
                  alt=""
                  style={{ marginRight: 10 }}
                />
                {option.language} ({option.native})
              </li>
            )}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Select Language"
                variant="outlined"
              />
            )}
          /> */}
        </Box>
        {/* <Box
          component="img"
          sx={{
            width: isSmallScreen ? "calc(100% - 90px)" : "auto",
            height: isSmallScreen ? "auto" : "170px",
            margin: "auto",
            borderRadius: "10px",
            boxShadow: "0px 3px 5px #aaa",
          }}
          src={bannerImage}
        ></Box> */}
        <Carousel />
      </Box>

      <Box
        component="div"
        sx={{
          display: "flex",
          padding: "14px 0px",
          paddingTop: "35px",
          alignItems: "center",
          width: "calc(100% - 48px)",
        }}
      >
        <Box
          component="div"
          sx={{
            display: "flex",
            padding: "0px",
            alignItems: "center",
            width: "100%",
            justifyContent: "center",
            paddingTop: "6px",
          }}
        >
          <Box
            component="img"
            sx={{
              height: "50px",
              display: "inline-block",
            }}
            src={bgSbiLogo}
          ></Box>
          <div
            style={{
              color: "rgb(192 35 28)",
              fontSize: "28px",
              fontWeight: "500",
              display: "inline-block",
              marginLeft: "5px",
            }}
          >
            | Self Service Kiosk
          </div>
        </Box>
      </Box>
      <Box
        component="main"
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "normal",
          marginTop: 0,
          marginBottom: "126px",
          overflowY: "auto",
          width: "100%",
          padding: "28px 0",
          height: "calc(100% - 294px)",
        }}
      >
        <Outlet />
      </Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          width: "100%",
          position: "fixed",
          bottom: 0,
        }}
      >
        <Box
          component="img"
          src={bottomLeftImage}
          sx={{
            position: "absolute",
            bottom: "35px",
            left: "-14px",
            width: "170px",
          }}
        ></Box>
        <Typography
          sx={{
            position: "absolute",
            fontSize: "20px",
            color: "#fff",
            left: "0px",
            right: "0px",
            width: "100%",
            textAlign: "center",
            bottom: "5px",
          }}
          variant="h1"
          component="h2"
        >
          रामो विग्रहवान् धर्मः
        </Typography>
        <Box
          component="img"
          src={bottomRightImage}
          sx={{
            position: "absolute",
            bottom: "38px",
            right: "0px",
            width: "117px",
          }}
        ></Box>
        <Box
          component="img"
          src={bgBottomImg}
          sx={{
            // width: isSmallScreen ? "60px" : "100px",
            height: "40px",
            width: "100%",
            borderTop: "8px solid #3BBFA9",
            // ml: isSmallScreen ? 2 : 10,
          }}
        />
      </Box>
    </Box>
  );
}
