import { CHART_DATA_TYPE, TABLE_DATA_TYPE } from "../data-fetch-layer";
import { DashboardCreaterAppType } from "../lib";
import { STAT_ROW_DATA_TYPE } from "../row/stat-column/stat-column";

export enum ROWS_REDUCER_ACTIONS {
  SET_STAT_DATA = "set-stat-data",
  SET_ROOT_DATA = "set-root-data",
  SET_TABS_DATA = "set-tab-data",
}

export interface ROWS_REDUCER_ACTIONS_DATA_TYPE {
  type: ROWS_REDUCER_ACTIONS;
  parentId: number;
  childId: number;
  tabId?: number;
  data: CHART_DATA_TYPE | STAT_ROW_DATA_TYPE | TABLE_DATA_TYPE;
}

export function rowsReducer(
  state: DashboardCreaterAppType,
  action: ROWS_REDUCER_ACTIONS_DATA_TYPE,
) {
  const { parentId, childId, tabId, type, data } = action;
  switch (type) {
    case ROWS_REDUCER_ACTIONS.SET_STAT_DATA: {
      const stateRelica = [...state];
      const curRow = stateRelica[parentId];

      // check stateRelica[parentId] is of type RowType
      if ("cols" in curRow && "stats" in data) {
        const curCol = curRow.cols[childId];
        if ("stats" in curCol) {
          for (const key in curCol.stats) {
            curCol.stats[key].text = data.stats[key];
          }
        }
      }

      return stateRelica;
    }

    case ROWS_REDUCER_ACTIONS.SET_ROOT_DATA: {
      const stateRelica = [...state];
      const curRow = stateRelica[parentId];

      // check stateRelica[parentId] is of type RowType
      if ("cols" in curRow) {
        const curCol = curRow.cols[childId];
        if ("data" in curCol) {
          if ("series" in data || "thead" in data) {
            curCol.data = data;
          }
        }
      }

      return stateRelica;
    }

    case ROWS_REDUCER_ACTIONS.SET_TABS_DATA: {
      const stateRelica = [...state];
      const curRow = stateRelica[parentId];

      // check stateRelica[parentId] is of type RowType
      if ("cols" in curRow) {
        const curCol = curRow.cols[childId];
        if ("tabs" in curCol && typeof tabId === "number") {
          if ("series" in data || "thead" in data) {
            curCol.tabs[tabId].data = data;
          }
        }
      }

      return stateRelica;
    }

    default:
      return state;
  }
}
