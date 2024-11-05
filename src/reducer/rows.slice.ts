import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

import { RowType } from "../row/row";
import { CHART_DATA_TYPE } from "../data-fetch-layer";
import { STAT_ROW_DATA_TYPE } from "../row/stat-column/stat-column";

export interface ROWS_REDUCER_ACTIONS_DATA_TYPE {
  parentId: number;
  childId: number;
  tabId?: number;
  data: CHART_DATA_TYPE | STAT_ROW_DATA_TYPE;
}

const initialState: RowType[] = [];

export const rowsSlice = createSlice({
  name: "rows",
  initialState,
  reducers: {
    init: (state, action: PayloadAction<RowType[]>) => {
      for (let i = 0; i < action.payload.length; i++) {
        state.push(action.payload[i]);
      }
    },
    setData: (state, action: PayloadAction<ROWS_REDUCER_ACTIONS_DATA_TYPE>) => {
      const { parentId, childId, tabId, data } = action.payload;

      const row = state[parentId];
      if (row) {
        const column = row.cols[childId];

        if ("stats" in column) {
          if ("stats" in data) {
            for (const key in data.stats) {
              column.stats[key].text = data.stats[key];
            }
          }
        } else if ("tabs" in column) {
          if (typeof tabId === "number" && "data" in data)
            column.tabs[tabId].data = data;
        } else {
          if ("data" in data) column.data = data;
        }
      }
    },
  },
});

// Action creators are generated for each case reducer function
export const { init, setData } = rowsSlice.actions;

export const rowReducer = rowsSlice.reducer;
