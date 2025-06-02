// @ts-ignore
import React from "react";
import { store } from "./reducer";
import { Provider } from "react-redux";
import "./lib.css";
import { LSQ_DASHBOARD_ROOT_ELEM_ID } from "./common";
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
}) {
  globalCommunicator.getToken = getToken;
  globalCommunicator.notifyAppLoaderStatus = notifyAppLoaderStatus;
  return React.createElement(
    Provider,
    { store: store },
    React.createElement(
      "section",
      { id: LSQ_DASHBOARD_ROOT_ELEM_ID, className: "lib w-full px-6" },
      React.createElement(Rows, {
        input: rowData,
        env: env,
        host: host,
        query: query,
        options: options,
        dateOffset: dateOffset,
      }),
    ),
  );
}
