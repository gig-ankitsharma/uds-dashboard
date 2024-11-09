// @ts-ignore
import React from "react";
import { useDispatch, useSelector } from "react-redux";

import "./row.css";

import { CHART_COL, Column, TAB_COL, TabColumn } from "./column/column";
import { CardColumn, STAT_COL } from "./stat-column/stat-column";
import { useInit } from "../hooks";
import { ENV, init, initConfig, ROOT_STORE_TYPE } from "../reducer";
import { MASTER_INPUT_BASIC_ROW_TYPE } from "../types";

type COLS_DATA_TYPE = STAT_COL | CHART_COL | TAB_COL;

export interface ROW_TYPE {
  id: number;
  cols: COLS_DATA_TYPE[];
}

function Row({ id }: { id: number }) {
  const cols = useSelector((state: ROOT_STORE_TYPE) => state.row[id].cols);

  return (
    <section key={id} className="row flex flex-wrap gap-6">
      {cols.map((input, i) => {
        // col is of tab type
        if ("tabs" in input) {
          return <TabColumn key={i} id={id} keyIndex={i} input={input} />;
        }
        // if col is stat type
        else if ("stats" in input) {
          return <CardColumn key={i} id={id} childId={i} {...input} />;
        }
        // otherwise its a simple level chart data
        else {
          return <Column key={i} id={id} keyIndex={i} input={input} />;
        }
      })}
    </section>
  );
}

interface ROWS_INPUT_DATA_TYPE {
  input: MASTER_INPUT_BASIC_ROW_TYPE[];
  token: string;
  env: ENV;
  host?: string;
}

export function Rows({ input, token, env, host }: ROWS_INPUT_DATA_TYPE) {
  const dispatch = useDispatch();

  useInit(() => {
    dispatch(init(input));
    dispatch(initConfig({ env, host, token }));
  });

  // load the rows from the store
  const rows = useSelector((state: ROOT_STORE_TYPE) => state.row);

  return (
    <>
      {rows.map((r) => {
        return <Row key={r.id} id={r.id} />;
      })}
    </>
  );
}
