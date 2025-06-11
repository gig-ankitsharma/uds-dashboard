export interface GENERAL_MAPPING_DATA_TYPE {
    [key: string]: {
        key: string;
        value?: string;
        color?: string;
        icon?: string;
        helpText?: string;
    };
}
export type MAPPING_ROW_DATA_TYPE = null | GENERAL_MAPPING_DATA_TYPE | Function;
interface GLOBAL_COMMUNICATOR_TYPE {
    getToken: null | (() => Promise<string>);
    notifyAppLoaderStatus: null | ((loadingStatus: boolean) => void);
    mappings: {
        [key: string]: MAPPING_ROW_DATA_TYPE;
    };
    token: string;
}
export declare const isNonTabMapDataType: (data: any) => data is MAPPING_ROW_DATA_TYPE;
export declare const globalCommunicator: GLOBAL_COMMUNICATOR_TYPE;
export {};
