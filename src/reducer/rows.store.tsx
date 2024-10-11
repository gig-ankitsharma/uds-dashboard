import React, { Dispatch, ReactNode } from "react";

import { DashboardCreaterAppType } from "../lib";
import { ROWS_REDUCER_ACTIONS_DATA_TYPE } from "./rows.reducer";

const initState: [
  DashboardCreaterAppType,
  Dispatch<ROWS_REDUCER_ACTIONS_DATA_TYPE>,
] = [[], () => {}];
const Store = React.createContext(initState);
Store.displayName = "rows-store";

export const useRowsStore = () => React.useContext(Store);

interface RowsStoreProviderType {
  children: ReactNode;
  reducerData: [
    DashboardCreaterAppType,
    React.Dispatch<ROWS_REDUCER_ACTIONS_DATA_TYPE>,
  ];
}
export const RowsStoreProvider = ({
  children,
  reducerData,
}: RowsStoreProviderType) => {
  return <Store.Provider value={reducerData}>{children}</Store.Provider>;
};
