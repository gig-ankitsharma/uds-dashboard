import axios from "axios";

export const developerplatformmanagement = {
  retrieveLappById: async (id: string) => {
    const rowData = {
      method: "get",
      url: `https://localhost:5002/api/DeveloperApp/RetrieveById?id=${id}`,
      headers: {
        // @ts-ignore
        Authorization: import.meta.env.VITE_LAPP_API_KEY,
      },
    };

    return axios.request(rowData);
  },
};
