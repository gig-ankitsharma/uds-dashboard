import {
  DYNAMIC_FIELD_MAPPER_FUNCTION_TYPE,
  STAT_CARD_DATA_DYNAMIC_MAPPER,
  TABLE_COL_DATA_DYNAMIC_MAPPER,
} from "./types";

export interface GENERAL_MAPPING_DATA_TYPE {
  [key: string]: {
    key: string;
    value?: string;
    color?: string;
    icon?: string;
  };
}

export type MAPPING_ROW_DATA_TYPE =
  | null
  | GENERAL_MAPPING_DATA_TYPE
  | DYNAMIC_FIELD_MAPPER_FUNCTION_TYPE
  | STAT_CARD_DATA_DYNAMIC_MAPPER
  | TABLE_COL_DATA_DYNAMIC_MAPPER;

export interface TAB_MAPPPING_ROW_DATA_TYPE {
  tabs: MAPPING_ROW_DATA_TYPE[];
}

interface GLOBAL_COMMUNICATOR_TYPE {
  notifyTokenExpired: null | (() => void);
  mappings: (MAPPING_ROW_DATA_TYPE[] | TAB_MAPPPING_ROW_DATA_TYPE)[];
}

// Type guard function
function isGeneralMappingDataType(obj: any): obj is GENERAL_MAPPING_DATA_TYPE {
  // Check that obj is an object and not null
  if (typeof obj !== "object" || obj === null) {
    return false;
  }

  // Iterate through each property in obj
  for (const key in obj) {
    const entry = obj[key];

    // Check that each entry is an object with a 'key' property of type string
    if (
      typeof entry !== "object" ||
      entry === null ||
      typeof entry.key !== "string"
    ) {
      return false;
    }

    // Check optional properties: 'value', 'color', and 'icon' if they exist
    if (
      ("value" in entry && typeof entry.value !== "string") ||
      ("color" in entry && typeof entry.color !== "string") ||
      ("icon" in entry && typeof entry.icon !== "string")
    ) {
      return false;
    }
  }

  return true;
}

function isDynamicMappingFunctionType(
  data: any,
): data is DYNAMIC_FIELD_MAPPER_FUNCTION_TYPE {
  // Check if data is a function
  if (typeof data === "function") {
    return true;
  }

  return false;
}

export const isNonTabMapDataType = (
  data: any,
): data is MAPPING_ROW_DATA_TYPE[] => {
  if (data && "length" in data) {
    if (data.length > 0) {
      for (let i = 0; i < data.length; i++) {
        const curData = data[i];
        if (
          curData !== null &&
          !isDynamicMappingFunctionType(curData) &&
          !isGeneralMappingDataType(curData)
        ) {
          return false;
        }
      }
    }

    return true;
  }

  return false;
};

/** example of mappings coming as an input config
const mappings = [
  // row 1
  [
    // col 1
    (data: any[]) => {
      // dynamic mapper function

      return {};
    },
    // col 2
    {
      total_lapps: {
        key: "total_lapps",
        value: "Total Lapps",
        icon: "list",
      },
      published_to_live: {
        key: "published_to_live",
        value: "Published to live",
        icon: "listChecked",
      },
    },
    // // col 3 - tab type
    {
      tabs: [
        {
          item7: { key: 'item7Key', value: 'Item 7 Value' },
        },
        null, // null in tabs array
        {
          item8: { key: 'item8Key', color: 'yellow' },
        }
      ]
    },
  ],
  // row 2
  [
    // col 1
    {
      Success: {
        key: "Success",
        color: "#189F3F",
      },
      Error: {
        key: "Error",
        color: "#DE323B",
      },
      Queued: {
        key: "Queued",
        color: "#DC7A6E",
      },
      InProgress: {
        key: "InProgress",
        value: "In Progress",
      },
    },
  ],
];
*/

export const globalCommunicator: GLOBAL_COMMUNICATOR_TYPE = {
  notifyTokenExpired: null,
  mappings: [],
};
