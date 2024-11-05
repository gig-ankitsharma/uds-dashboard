// @ts-ignore
import React from "react";
import { useDispatch } from "react-redux";

import "./row.css";

import { CHART_COL, Column, TAB_COL, TabColumn } from "./column/column";
import { CardColumn, STAT_COL } from "./stat-column/stat-column";
import { useInit } from "../hooks/useInit";
import { init } from "../reducer/rows.slice";

type COLS_DATA_TYPE = STAT_COL | CHART_COL | TAB_COL;

export interface RowType {
  id: number;
  cols: COLS_DATA_TYPE[];
}

function Row({ id, cols }: RowType) {
  return (
    <section key={id} className="row flex flex-wrap gap-6" style={{}}>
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

export function Rows({ rows }: { rows: RowType[] }) {
  const dispatch = useDispatch();

  useInit(() => {
    dispatch(init(rows));
  });

  return (
    <>
      {rows.map((r) => {
        return <Row key={r.id} id={r.id} cols={r.cols} />;
      })}
    </>
  );
}
