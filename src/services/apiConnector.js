// import axios from "axios";

// import axios from "axios";

// export const axiosInstance = axios.create({});

// export const apiConnector = (method, url, bodyData, headers, params) => {
//   return axiosInstance({
//     method: `${method}`,
//     url: `${url}`,
//     data: bodyData ? bodyData : null,
//     headers: headers ? headers : null,
//     params: params ? params : null,
//   });
// };






// src/services/apiConnector.js
import axios from "axios";

const axiosInstance = axios.create({
  baseURL: "http://localhost:4000", // change if your backend URL is different
  withCredentials: true,            // send cookies (if you use them)
  timeout: 15000,
});

// Helper connector
export const apiConnector = (method, url, bodyData = null, headers = {}, params = {}) => {
  try {
    // clone headers to avoid mutating caller's object
    const safeHeaders = { ...(headers || {}) };

    // If bodyData is FormData, remove Content-Type so browser sets boundary automatically.
    if (typeof FormData !== "undefined" && bodyData instanceof FormData) {
      if (safeHeaders["Content-Type"] || safeHeaders["content-type"]) {
        delete safeHeaders["Content-Type"];
        delete safeHeaders["content-type"];
      }
    }

    const config = {
      method: method,
      url: url,
      data: bodyData ?? null,
      headers: Object.keys(safeHeaders).length ? safeHeaders : undefined,
      params: params ?? undefined,
    };

    return axiosInstance.request(config);
  } catch (err) {
    // rethrow for caller to handle
    return Promise.reject(err);
  }
};

export default axiosInstance;
