// @ts-ignore
import React from "react";
import { store, ENV, ROWS_FILTERS_TYPE } from "./reducer";
import { Provider } from "react-redux";

import "./lib.css";

import { LSQ_DASHBOARD_ROOT_ELEM_ID } from "./common";
import { MASTER_INPUT_BASIC_ROW_TYPE } from "./types";
import { Rows } from "./row/row";
import { globalCommunicator } from "./inter-module-communicator";
import { API_RANGE_TYPE } from "./data-fetch-layer";

export function LSQ_DASHBOARD_LIB({
  config,
  token,
  env,
  host,
  filters,
  notifyTokenExpired,
  // TODO: use the below arguments
  // region,
}: {
  config: MASTER_INPUT_BASIC_ROW_TYPE[];
  token: string;
  env: ENV;
  host?: string; // optional otherwise use lookup for url
  filters: ROWS_FILTERS_TYPE;
  // region: string;
  notifyTokenExpired: () => Promise<string>;
}) {
  globalCommunicator.notifyTokenExpired = notifyTokenExpired;

  return (
    <Provider store={store}>
      <section id={LSQ_DASHBOARD_ROOT_ELEM_ID} className="lib w-full px-6">
        <Rows
          input={config}
          token={token}
          env={env}
          host={host}
          filters={filters}
        />
      </section>
    </Provider>
  );
}
