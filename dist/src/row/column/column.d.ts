import React from "react";
import "./column.css";
export interface TABS_TYPE {
    value?: string;
    icon?: string;
    isActive: boolean;
}
export interface TAB_COL {
    title: string;
    iconName: string;
    tabs: TABS_TYPE[];
    span?: number;
}
export interface CHART_COL {
    title: string;
    iconName: string;
    span?: number;
}
export interface STAT_COL {
    span?: number;
}
export declare function isTabCol(col: any): col is TAB_COL;
export declare const Column: ({ colKey }: {
    colKey: string;
}) => React.JSX.Element;
