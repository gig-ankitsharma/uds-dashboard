// @ts-ignore
import React from "react";
import { store } from "./reducer/store";
import { Provider } from "react-redux";

import "./lib.css";

import { LSQ_DASHBOARD_ROOT_ELEM_ID } from "./common";
import { MASTER_INPUT_BASIC_ROW_TYPE } from "./types";
import { Rows } from "./row/row";
import { ENV } from "./reducer";

export function LSQ_DASHBOARD_LIB({
  config,
  token,
  env,
  host,
  // TODO: use the below arguments
  // region,
  // notifyTokenExpired,
}: {
  config: MASTER_INPUT_BASIC_ROW_TYPE[];
  token: string;
  env: ENV;
  host?: string; // optional otherwise use lookup for url
  // region: string;
  notifyTokenExpired: () => void;
}) {
  return (
    <Provider store={store}>
      <section id={LSQ_DASHBOARD_ROOT_ELEM_ID} className="lib w-full px-6">
        <Rows input={config} token={token} env={env} host={host} />
      </section>
    </Provider>
  );
}
