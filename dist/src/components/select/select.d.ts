import React from "react";
import { KEY_VALUE_PAIR_TYPE } from "../../types";
interface SELECT_TYPE {
    dropdownOptions: KEY_VALUE_PAIR_TYPE[];
    onSelect: (data: KEY_VALUE_PAIR_TYPE[]) => void;
    options?: {
        selectedOptionKeys?: string[];
        isSearchable?: {
            enable: boolean;
            placeholder: string;
        };
        isMulti?: {
            enable: boolean;
        };
    };
}
export declare function Select({ dropdownOptions, options: { selectedOptionKeys, isMulti, }, onSelect, }: SELECT_TYPE): React.JSX.Element;
export {};
