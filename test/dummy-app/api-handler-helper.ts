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

    const res = await axios.request(rowData);
    return res.data;
  },
  retrieveLappNamesForIds: async (ids: string[]) => {
    // return fakeData.retrieveLappNamesForIds[0];

    const rowData = {
      method: "post",
      url: `https://localhost:5002/api/DeveloperApp/DisplayNames/Retrieve`,
      headers: {
        // @ts-ignore
        Authorization: import.meta.env.VITE_LAPP_API_KEY,
      },
      data: ids,
    };

    const res = await axios.request(rowData);
    return res.data;
  },
  retrieveCount: async () => {
    const rowData = {
      method: "get",
      url: `https://localhost:5002/api/DeveloperApp/RetrieveCount`,
      headers: {
        // @ts-ignore
        Authorization: import.meta.env.VITE_LAPP_API_KEY,
      },
    };

    const res = await axios.request(rowData);
    return res.data;
  },
};

const fakeData = {
  retrieveLappNamesForIds: [
    {
      Message: "Lapp Names are retrieved successfully.",
      Data: {
        da_35361_e00e6c0c: "lapp name 1",
        da_35926_7c431089: "lapp name 2",
        da_35466_6032c105: "lapp name 3",
        da_34601_2b73a73c: "lapp name 4",
      },
    },
  ],
};
