import { createSlice, PayloadAction } from "@reduxjs/toolkit";

import urlsMap from "../data/url-lookup.json";

export enum ENV {
  dev = "dev",
  test = "test",
  stage = "stage",
  prod = "prod",
}

interface MASTER_CONFIG_DATA_TYPE {
  host?: string;
  env: ENV;
  token: string;
}

export interface INITIAL_STATE_TYPE {
  host: string;
  env: ENV;
  token: string;
}

const initialState: INITIAL_STATE_TYPE = {
  host: "",
  env: ENV.dev,
  token: "",
};

export const configSlice = createSlice({
  name: "config",
  initialState,
  reducers: {
    initConfig: (state, action: PayloadAction<MASTER_CONFIG_DATA_TYPE>) => {
      const { host, env, token } = action.payload;
      if (host) {
        state.host = host;
      } else {
        state.host = urlsMap[env];
      }
      state.env = env;
      state.token = token;
    },
  },
});

// Action creators are generated for each case reducer function
export const { initConfig } = configSlice.actions;

export const configReducer = configSlice.reducer;
