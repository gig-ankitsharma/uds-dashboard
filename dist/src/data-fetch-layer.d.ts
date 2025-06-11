import { BAR_CHART_RESPONSE_DATA_TYPE, TABULAR_CHART_RESPONSE_DATA_TYPE } from "./reducer";
interface API_AGGREGATION_TYPE {
    field: string;
    func?: string;
    funcMeta?: {
        interval: string;
        timezone?: string;
    };
    subAgg?: API_AGGREGATION_TYPE;
}
export interface CONFIG_API_AGGREGATION_TYPE {
    endpoint: string;
    aggr: API_AGGREGATION_TYPE;
    filters: API_FILTER_TYPE;
    mockFilters?: API_FILTER_TYPE;
}
export type API_FILTER_TYPE = {
    key: string;
    value?: string;
    values?: string[];
    operator: string;
}[];
export type API_RANGE_TYPE = {
    key: string;
    startDate: string;
    endDate: string;
};
export interface API_PAYLOAD_DATA_TYPE {
    globalFilters: API_FILTER_TYPE;
    range?: API_RANGE_TYPE;
    aggregations: CONFIG_API_AGGREGATION_TYPE[];
}
interface API_HANDLER_REQUEST_DATA_TYPE extends API_PAYLOAD_DATA_TYPE {
    host: string;
    dateOffset?: string;
}
export declare const apiHandler: {
    GET: (req: API_HANDLER_REQUEST_DATA_TYPE) => Promise<(TABULAR_CHART_RESPONSE_DATA_TYPE | BAR_CHART_RESPONSE_DATA_TYPE)[]>;
    POST: () => Promise<unknown>;
};
export {};
