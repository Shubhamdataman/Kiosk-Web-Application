import React, { useState, useEffect } from "react";
import { Box, Button } from "@mui/material";

import covidbanner0 from "../../assets/images/banner.png";
import covidbanner1 from "../../assets/images/banner1.jpg";
import covidbanner2 from "../../assets/images/banner3.png";
import HorizontalRuleIcon from "@mui/icons-material/HorizontalRule";

import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";

const images = [covidbanner2, covidbanner1, covidbanner0];

const Carousel = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [open, setOpen] = useState(true);

  const handleNext = () => {
    setCurrentIndex((prevIndex) =>
      prevIndex === images.length - 1 ? 0 : prevIndex + 1
    );
  };

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const handleClose = () => {
    setOpen(false);
  };

  const handleBulletClick = (index) => {
    setCurrentIndex(index);
  };

  useEffect(() => {
    const interval = setInterval(handleNext, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    open && (
      <Box
        sx={{
          width: isMobile ? "calc(100% - 90px)" : "770px",
          borderRadius: "10px",
          height: isMobile ? "auto" : "170px",
          margin: "auto",
          boxShadow: "0px 3px 5px #aaa",
        }}
      >
        <img
          src={images[currentIndex]}
          alt={`Slide ${currentIndex + 1}`}
          style={{ width: "100%", height: "100%", objectFit: "contain" }}
        />
        <Box
          sx={{
            width: "100%",
            display: "flex",
            justifyContent: "center",
          }}
        >
          <ul
            style={{
              listStyleType: "none",
              padding: 0,
              marginBottom: 0,
              margin: 0,
            }}
          >
            {images.map((_, index) => (
              <li key={index} style={{ display: "inline", margin: 4 }}>
                <span
                  onClick={() => handleBulletClick(index)}
                  style={{
                    cursor: "pointer",
                    color: currentIndex === index ? "blue" : "gray",
                    fontWeight: currentIndex === index ? "bold" : "normal",
                  }}
                >
                  <HorizontalRuleIcon sx={{ fontSize: isMobile ? 20 : 28 }} />
                </span>
              </li>
            ))}
          </ul>
        </Box>
      </Box>
    )
  );
};

export default Carousel;
