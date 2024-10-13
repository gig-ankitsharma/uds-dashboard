import "./row.css";

import { CHART_COL, Column, TAB_COL, TabColumn } from "./column/column";
import { CardColumn, STAT_COL } from "./stat-column/stat-column";

type COLS_DATA_TYPE = STAT_COL | CHART_COL | TAB_COL;

export interface RowType {
  id: number;
  cols: COLS_DATA_TYPE[];
}

export function Row({ id, cols }: RowType) {
  return (
    <section
      key={id}
      className="row grid grid-cols-1 sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6"
    >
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
