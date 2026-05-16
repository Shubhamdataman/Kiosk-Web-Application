import React from "react";
import AppRoutes from "./routes/AppRoutes";
import { FormProvider } from "./context/FormContext";
import { ToastContainer } from "react-toastify";
import { LanguageProvider } from "./context/LanguageContext";
import { AuthProvider } from "./context/AuthContext";

function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <FormProvider>
          <AppRoutes />
          <ToastContainer />
        </FormProvider>
      </LanguageProvider>
    </AuthProvider>
  );
}

export default App;
