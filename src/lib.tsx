// @ts-ignore
import React from "react";
import {
  store,
  ENV,
  ROWS_QUERY_TYPE,
  LIB_GLOBAL_OPTIONS_TYPE,
} from "./reducer";
import { Provider } from "react-redux";

import "./lib.css";

import { LSQ_DASHBOARD_ROOT_ELEM_ID } from "./common";
import { MASTER_INPUT_BASIC_ROW_TYPE } from "./types";
import { globalCommunicator } from "./inter-module-communicator";
import { Rows } from "./row/row";

export default function LSQ_DASHBOARD_LIB({
  rowData,
  env,
  host,
  query,
  options = { noDataIcon: "VapingRooms" },
  getToken,
  notifyAppLoaderStatus,
  dateOffset,
  // TODO: use the below arguments
  // region,
}: {
  rowData: MASTER_INPUT_BASIC_ROW_TYPE[];
  env?: ENV;
  host?: string; // optional otherwise use lookup for url
  query: ROWS_QUERY_TYPE;
  options?: LIB_GLOBAL_OPTIONS_TYPE;
  // region: string;
  getToken: () => Promise<string>;
  notifyAppLoaderStatus: (loadingStatus: boolean) => void;
  dateOffset?: string;
}) {
  globalCommunicator.getToken = getToken;
  globalCommunicator.notifyAppLoaderStatus = notifyAppLoaderStatus;

  return (
    <Provider store={store}>
      <section id={LSQ_DASHBOARD_ROOT_ELEM_ID} className="lib w-full px-6">
        <Rows
          input={rowData}
          env={env}
          host={host}
          query={query}
          options={options}
          dateOffset={dateOffset}
        />
      </section>
    </Provider>
  );
}
