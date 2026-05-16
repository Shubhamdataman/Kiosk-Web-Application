export const validation = (data) => {
  let errors = {};

  if (!data.fullName.trim()) {
    errors.fullName = "Full Name is required";
  }

  // if (data.panNumber.trim()) {
  //   const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
  //   if (!panRegex.test(data.panNumber)) {
  //     errors.panNumber = "Invalid PAN format (e.g., ABCDE1234F)";
  //   }
  // }
  // if (data.isTaxExemption === null) {
  //   errors.isTaxExemption = "Tax exemption selection is required";
  // }

  // if (data.isTaxExemption === 1) {
  //   if (!data.panNumber.trim()) {
  //     errors.panNumber = "PAN Number is required";
  //   } else {
  //     const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
  //     if (!panRegex.test(data.panNumber)) {
  //       errors.panNumber = "Invalid PAN format (e.g., ABCDE1234F)";
  //     }
  //   }
  // } else {
  //   if (data.panNumber.trim()) {
  //     const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
  //     if (!panRegex.test(data.panNumber)) {
  //       errors.panNumber = "Invalid PAN format (e.g., ABCDE1234F)";
  //     }
  //   }
  // }

  if (!data.donationAmount) {
    errors.donationAmount = "Donation amount is required";
  } else if (isNaN(data.donationAmount) || Number(data.donationAmount) < 1) {
    errors.donationAmount = "Amount must be at least ₹1";
  }

  if (!data.address1.trim()) {
    errors.address1 = "Address Line 1 is required";
  }

  if (!data.selectedCountry) {
    errors.selectedCountry = "Country selection is required";
  }

  if (!data.selectedState) {
    errors.selectedState = "State selection is required";
  }

  if (!data.selectedDistrict) {
    errors.selectedDistrict = "District selection is required";
  }

  if (!data.pincode.trim()) {
    errors.pincode = "Pincode is required";
  } else {
    const pincodeRegex = /^[1-9][0-9]{5}$/;
    if (!pincodeRegex.test(data.pincode)) {
      errors.pincode = "Invalid Pincode (must be 6 digits)";
    }
  }

  // if (!data.email.trim()) {
  //   errors.email = "Email is required";
  // } else {
  //   const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  //   if (!emailRegex.test(data.email)) {
  //     errors.email = "Invalid Email format";
  //   }
  // }
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (data.email && !emailRegex.test(data.email)) {
    errors.email = "Invalid Email Address";
  }

  if (!data.mobile.trim()) {
    errors.mobile = "Mobile number is required";
  } else {
    const mobileRegex = /^[0-9][0-9]{9}$/;
    if (!mobileRegex.test(data.mobile)) {
      errors.mobile = "Invalid Mobile Number (must be 10 digits)";
    }
  }

  return errors;
};
