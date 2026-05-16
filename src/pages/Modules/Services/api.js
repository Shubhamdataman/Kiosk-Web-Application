import axios from "axios";
import showToast from "../../../shared/toastConfig";
// import { showToast } from '@dataman-erp/shared';

const baseUrl = process.env.REACT_APP_BASE_URL;
const handleRequest = async (request) => {
  try {
    const response = await request;
    if (response?.status === 200) {
      if (response?.message) {
        // showToast(message);
      }
      return response.data;
    }
  } catch (error) {
    console.error("API Error:", error);
    // showToast("error", "Error ");
    return null;
  }
};

export const getCompanies = (token, payload) =>
  handleRequest(
    axios.post(baseUrl + `get-companys`, payload, {
      headers: {
        Authorization: token,
      },
    })
  );

export const getSites = (token, payload) =>
  handleRequest(
    axios.post(baseUrl + `get-sites`, payload, {
      headers: {
        Authorization: token,
      },
    })
  );
export const getCountries = () =>
  handleRequest(axios.get(baseUrl + "countries"));
export const getStates = () => handleRequest(axios.get(baseUrl + "states"));
export const getPujaList = (type) =>
  handleRequest(
    axios.get(baseUrl + "get-pooja-list", {
      params: { category: type },
    })
  );
export const getGenders = () =>
  handleRequest(axios.get(baseUrl + "get-gender"));
