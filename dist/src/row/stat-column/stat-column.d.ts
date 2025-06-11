import React from "react";
import "./stat-column.css";
import { TABULAR_CHART_RESPONSE_DATA_TYPE } from "../../reducer";
interface STAT_CARD_DATA_TYPE {
    text: string;
    subText: string;
    iconName: string;
    color: string;
    helpText?: string;
}
export interface STAT_CARD_INPUT_DATA_TYPE {
    [key: string]: STAT_CARD_DATA_TYPE;
}
export type STAT_CARD_DATA_DYNAMIC_MAPPER = (data: TABULAR_CHART_RESPONSE_DATA_TYPE[]) => Promise<STAT_CARD_INPUT_DATA_TYPE> | STAT_CARD_INPUT_DATA_TYPE;
interface STAT_CARD_TYPE {
    configKey: string;
}
export declare function StatCards({ configKey }: STAT_CARD_TYPE): React.JSX.Element | undefined;
export {};
