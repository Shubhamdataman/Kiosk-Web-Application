import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Button,
  useMediaQuery,
  Autocomplete,
  TextField,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import {
  FaHandHoldingHeart,
  FaUserClock,
  FaGift,
  FaUsers,
  FaLock,
} from "react-icons/fa";
import { FaHandsPraying } from "react-icons/fa6";
import ramMandirImg from "../../assets/images/ram-mandir-svg.svg";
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
import bgSbiLogo from "../../assets/images/SBI-Logo.png";
import bgDatamanLogo from "../../assets/images/dataman-logo.png";

import bottomRightImage from "../../assets/images/bottomRightImage.png";
import Carousel from "./Crausal";
import { useTranslation } from "react-i18next";
import { useLanguage } from "../../context/LanguageContext";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";
import showToast from "../../shared/toastConfig";
const Home = () => {
  const { t } = useTranslation();
  const { setAuthData } = useAuth();
  const baseURL = process.env.REACT_APP_BASE_URL;
  const options = [
    {
      name: t("dashboardContent.card1.title"),
      subName: t("dashboardContent.card1.subTitle"),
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
      name: t("dashboardContent.card2.title"),
      subName: t("dashboardContent.card2.subTitle"),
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
      path: "/pooja-booking/PUJB",
    },
    {
      name: t("dashboardContent.card3.title"),
      subName: t("dashboardContent.card3.subTitle"),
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
      name: t("dashboardContent.card4.title"),
      subName: t("dashboardContent.card4.subTitle"),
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
      name: t("dashboardContent.card5.title"),
      subName: t("dashboardContent.card5.subTitle"),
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
      path: "/pooja-booking/TPUJB",
    },
    {
      name: t("dashboardContent.card6.title"),
      subName: t("dashboardContent.card6.subTitle"),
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
  const navigate = useNavigate();
  const { language, changeLanguage } = useLanguage();

  useEffect(() => {
    const fetchAuthData = async () => {
      try {
        const response = await axios.get(`${baseURL}get-credentials`);
        if (response.status === 200) {
          const res = response.data;
          const data = {
            secret_key: res.secretKey,
            authKey: res.authKey,
          };
          setAuthData(data);
        } else {
          showToast("error", "Failed to get credentials");
        }
      } catch (error) {
        console.error("Error fetching auth data:", error);
        showToast("error", "Failed to get Catch_credentials ");
      }
    };

    fetchAuthData();
  }, []);

  const isSmallScreen = useMediaQuery("(max-width:768px)");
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
          <FormControl
            sx={{
              minWidth: 150,
              marginLeft: "auto",
              mb: 3,
              backgroundColor: "rgba(255,255,255,0.6)",
            }}
          >
            <InputLabel id="language-label">Select Language</InputLabel>
            <Select
              labelId="language-label"
              value={language}
              label="Select Language"
              onChange={(e) => changeLanguage(e.target.value)}
            >
              <MenuItem value="en">
                {/* <img
                  src="https://flagcdn.com/w40/us.png"
                  alt="English"
                  width="20"
                  style={{ marginRight: 10 }}
                /> */}
                <img
                  src="https://flagcdn.com/w40/in.png"
                  alt="Hindi"
                  width="20"
                  style={{ marginRight: 10 }}
                />
                English
              </MenuItem>
              <MenuItem value="hi">
                <img
                  src="https://flagcdn.com/w40/in.png"
                  alt="Hindi"
                  width="20"
                  style={{ marginRight: 10 }}
                />
                हिन्दी
              </MenuItem>
              <MenuItem value="bg">
                <img
                  src="https://flagcdn.com/w40/in.png"
                  alt="Bengali"
                  width="20"
                  style={{ marginRight: 10 }}
                />
                {/* Bengali */}
                বাংলা
              </MenuItem>
            </Select>
          </FormControl>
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
          flexDirection: "column",
        }}
      >
        <Box
          component="div"
          sx={{
            display: "flex",
            padding: "14px 0px",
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
        <Grid
          container
          spacing={2}
          sx={{
            margin: "auto",
            width: isMediumScreen ? "90%" : "50%",
            textAlign: "center",
          }}
        >
          <Grid sx={{ width: "calc(50% - 158px) !important" }}>
            <hr
              style={{
                margin: "auto",
                borderWidth: "2px",
                borderColor: "#C1241D",
                color: "#C1241D",
                marginTop: "16px",
              }}
            ></hr>
            <hr
              style={{
                margin: "auto",
                borderWidth: "2px",
                borderColor: "#f8931f",
                color: "#f8931f",
                position: "relative",
                top: "2px",
              }}
            ></hr>
          </Grid>
          <Grid sx={{ width: "283px !important" }}>
            <div
              style={{
                padding: "10px",
                borderRadius: "50px",
                backgroundColor: "#fff",
                boxShadow: "0px 2px 4px #rgba(0,0,0,0.25)",
                color: "#c1241d",
                fontSize: "18px",
                fontWeight: "500",
                boxShadow: "0px 2px 4px #999",
              }}
            >
              {t("dashboardHeader.title")}
            </div>
          </Grid>
          <Grid sx={{ width: "calc(50% - 158px)!important" }}>
            <hr
              style={{
                margin: "auto",
                borderWidth: "2px",
                borderColor: "#C1241D",
                color: "#C1241D",
                marginTop: "16px",
              }}
            ></hr>
            <hr
              style={{
                margin: "auto",
                borderWidth: "2px",
                borderColor: "#f8931f",
                color: "#f8931f",
                position: "relative",
                top: "2px",
              }}
            ></hr>
          </Grid>
        </Grid>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: isSmallScreen
            ? "repeat(2, 50%)"
            : isMediumScreen
            ? "repeat(2, 188px)"
            : "repeat(2, 188px)",
          gap: isSmallScreen ? "30px" : "40px",
          gridTemplateRows: "repeat(3, 230px)",
          justifyContent: "center",
          width: "calc(100% - 140px)",
          // backgroundColor: "#FAE8EB",
          borderTopLeftRadius: 50,
          borderTopRightRadius: 50,
          py: isSmallScreen ? 5 : 10,
          paddingTop: "30px",
          marginBottom: "178px",
          height: "calc(100% - 109px)",
          px: "70px",
          overflowY: "auto",
          overflowX: "hidden",
        }}
      >
        {options.map((option, index) => (
          <Button
            key={index}
            onClick={() => navigate(option.path)}
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: isSmallScreen ? "20px" : "20px",
              borderRadius: 10,
              backgroundColor: "rgba(255,255,255,0.7)",
              borderBottom: "3px solid #F8931F",
              textTransform: "none",
              color: "#C1241D",
              fontWeight: 700,
              transition: "background-color 0.3s, transform 0.2s",
              boxShadow: `0px 5px 10px rgba(244, 196, 48, 0.5)`,
              "&:hover": {
                // backgroundColor: "rgba(244, 196, 48, 0.2)",
                // transform: "scale(1.05)",
              },
            }}
          >
            <Box
              sx={{
                fontSize: isSmallScreen ? "2rem" : "2.8rem",
              }}
            >
              {option.icon}
            </Box>
            <Typography
              sx={{
                fontSize: isSmallScreen ? 16 : 18,
                fontWeight: 500,
              }}
            >
              {option.name}
            </Typography>
            <Typography
              sx={{
                fontSize: isSmallScreen ? 8 : 9,
                fontWeight: 500,
              }}
            >
              {option.subName}
            </Typography>
          </Button>
        ))}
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
};

export default Home;
