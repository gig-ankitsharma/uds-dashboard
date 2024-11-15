// @ts-ignore
import React, { lazy, Suspense } from "react";
import {
  store,
  ENV,
  ROWS_FILTERS_TYPE,
  LIB_GLOBAL_OPTIONS_TYPE,
} from "./reducer";
import { Provider } from "react-redux";

import "./lib.css";

import { LSQ_DASHBOARD_ROOT_ELEM_ID } from "./common";
import { MASTER_INPUT_BASIC_ROW_TYPE } from "./types";
import { globalCommunicator } from "./inter-module-communicator";

const Rows = lazy(() => import("./row/row"));

export function LSQ_DASHBOARD_LIB({
  rowData,
  token,
  env,
  host,
  filters,
  options = { noDataIcon: "VapingRooms" },
  notifyTokenExpired,
  // TODO: use the below arguments
  // region,
}: {
  rowData: MASTER_INPUT_BASIC_ROW_TYPE[];
  token: string;
  env: ENV;
  host?: string; // optional otherwise use lookup for url
  filters: ROWS_FILTERS_TYPE;
  options?: LIB_GLOBAL_OPTIONS_TYPE;
  // region: string;
  notifyTokenExpired: () => Promise<string>;
}) {
  globalCommunicator.notifyTokenExpired = notifyTokenExpired;

  return (
    <Suspense fallback={<LibAppLoader />}>
      <Provider store={store}>
        <section id={LSQ_DASHBOARD_ROOT_ELEM_ID} className="lib w-full px-6">
          <Rows
            input={rowData}
            token={token}
            env={env}
            host={host}
            filters={filters}
            options={options}
          />
        </section>
      </Provider>
    </Suspense>
  );
}

function LibAppLoader() {
  return (
    <section id="lsq-unified-dashboard-root">
      <section className="lid-app-laoder animate-pulse py-4">
        <section className="emptyness-filler bg-gray-200 w-full p-4">
          Loading
        </section>
      </section>
    </section>
  );
}
