// @ts-ignore
import React from "react";
import { store } from "./reducer/store";
import { Provider } from "react-redux";

import "./lib.css";

import { LSQ_DASHBOARD_ROOT_ELEM_ID } from "./common";
import { MASTER_INPUT_BASIC_ROW_TYPE } from "./types";
import { Rows } from "./row/row";

export function LSQ_DASHBOARD_LIB({
  config,
  // TODO: use the below arguments
  // token,
  // env,
  // region,
  // url,
  // notifyTokenExpired,
}: {
  config: MASTER_INPUT_BASIC_ROW_TYPE[];
  token: string;
  env: string;
  region: string;
  url?: string; // optional otherwise use lookup for url
  notifyTokenExpired: () => void;
}) {
  return (
    <Provider store={store}>
      <section id={LSQ_DASHBOARD_ROOT_ELEM_ID} className="lib w-full px-6">
        <Rows config={config} />
      </section>
    </Provider>
  );
}
