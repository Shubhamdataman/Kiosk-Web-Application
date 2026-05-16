import { format } from "date-fns";
import React, { createContext, useContext, useState } from "react";

const FormContext = createContext();

export const useFormContext = () => useContext(FormContext);

export const FormProvider = ({ children }) => {
  const [formData, setFormData] = useState({
    fullName: "",
    panNumber: "",
    donationAmount: "",
    address1: "",
    address2: "",
    selectedCountry: null,
    selectedState: null,
    selectedDistrict: null,
    pincode: "",
    // email: "",
    mobile: "",
    // isTaxExemption: null,
  });
  const [patientData, setPatientData] = useState({
    patientName: "",
    amount: "",
    email: "",
    patientEmail: "",
    mobile: "",
    patientEMRNo: "",
    surgeryDate: "",
  });

  return (
    <FormContext.Provider
      value={{ formData, setFormData, patientData, setPatientData }}
    >
      {children}
    </FormContext.Provider>
  );
};
// import React, { createContext, useContext, useEffect, useState } from "react";

// const FormContext = createContext();

// export const useFormContext = () => useContext(FormContext);

// export const FormProvider = ({ children }) => {
//   const [docID, setDocID] = useState("");
//   const [formData, setFormData] = useState({
//     fullName: "",
//     panNumber: "",
//   });

//   const resetFormData = () => {};

//   return <FormContext.Provider value={{}}>{children}</FormContext.Provider>;
// };
