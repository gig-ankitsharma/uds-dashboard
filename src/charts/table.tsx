import { CSSProperties, useState } from "react";

import "./table.css";

import {
  CHART_OPTIONS_TYPE,
  DYNAMIC_FIELD_MAPPER_FUNCTION_TYPE,
  LABEL_MAPPING_TYPE,
  TRANSFORMED_TABLE_DATA_TYPE,
} from "../types";
import { Input } from "../components/input/input";
import { Select } from "../components/select/select";
import { useInit } from "../hooks/useInit";
import { CHART_DATA_TYPE } from "../data-fetch-layer";

interface TABLE_DATA_TYPE {
  thead?: {
    key: string;
    mappedKey?: string;
  }[];
  tbody?: {
    [key: string]: string; // should support react element here
  }[];
}

interface TABLE_INPUT_TYPE extends CHART_OPTIONS_TYPE {
  data: CHART_DATA_TYPE;
  mappings?: LABEL_MAPPING_TYPE | DYNAMIC_FIELD_MAPPER_FUNCTION_TYPE;
}

interface TABLE_CHART_TYPE {
  id: number;
  input: TABLE_INPUT_TYPE;
  style: CSSProperties;
}

interface FILTER_INPUTS_TYPE {
  key: string;
  value: string;
}

const DEFAULT_TABLE_DATA_STATE = {
  tbody: [],
  thead: [],
};
const tabularDataTransformer = (
  res: CHART_DATA_TYPE,
): TRANSFORMED_TABLE_DATA_TYPE => {
  if (res.data.length > 0) {
    const thead = Object.keys(res.data[0]).map((k) => ({
      key: k,
      mappedKey: "",
    }));
    const tbody = res.data.map((d) => {
      const curTableRowData: Record<
        string,
        { originalVal: string; transformedVal: string }
      > = {};
      for (const k in d) {
        curTableRowData[k] = {
          originalVal: d[k] as string,
          transformedVal: "",
        };
      }

      return curTableRowData;
    });

    return {
      tbody,
      thead,
    };
  } else {
    return DEFAULT_TABLE_DATA_STATE;
  }
};

export function TableChart({ id, style, input }: TABLE_CHART_TYPE) {
  const { options, data, mappings } = input;

  const [searchInput, setSearchInput] = useState("");
  const [selectedFilterOption, setSelectedFilterOption] = useState("");
  const [filterInputs, setFilterInputs] = useState<FILTER_INPUTS_TYPE[]>([]);

  const [normalizedTableData, setNormalizedTableData] =
    useState<TRANSFORMED_TABLE_DATA_TYPE>(DEFAULT_TABLE_DATA_STATE);

  useInit(async () => {
    const curTransformedTableData = tabularDataTransformer(data);

    if (curTransformedTableData.thead && curTransformedTableData.tbody) {
      if (options?.filter?.enable) {
        const filterMenuOptions = new Set<string>();
        for (const curTableRowData of curTransformedTableData.tbody) {
          filterMenuOptions.add(
            curTableRowData[options.filter.attr].originalVal,
          );
        }

        const currentFilterInputs: FILTER_INPUTS_TYPE[] = [];
        filterMenuOptions.forEach((v) =>
          currentFilterInputs.push({ key: v, value: v }),
        );

        setFilterInputs(currentFilterInputs);
      }

      if (mappings) {
        // check if its a dynamic mapper function
        if (typeof mappings === "function") {
          // create a type guard to check if the function is of
          // promise type or not
          const mappedTableData = await mappings();

          if (mappedTableData.tbody && mappedTableData.thead) {
            curTransformedTableData.tbody = mappedTableData.tbody;
            curTransformedTableData.thead = mappedTableData.thead;
          }
        }
        // its a static mapping
        else {
          for (const curThead of curTransformedTableData.thead) {
            const mappingData = mappings[curThead.key];
            if (mappingData && mappingData.value) {
              curThead.mappedKey = mappingData.value;
            }
          }
        }
      }

      setNormalizedTableData({ ...curTransformedTableData });
    }
  });

  if (
    normalizedTableData.thead.length > 0 &&
    normalizedTableData.tbody.length > 0
  ) {
    const { tbody, thead } = normalizedTableData;
    const curTableRows = tbody
      .filter((curTbody) => {
        if (!options) return true;

        if (!selectedFilterOption) return true;

        return (
          curTbody[options.search.attr].originalVal
            .toLowerCase()
            .indexOf(searchInput.toLowerCase()) > -1 &&
          curTbody[options.filter.attr].originalVal === selectedFilterOption
        );
      })
      .map((tb, i) => (
        <tr className="border-b border-gray-100 hover:bg-gray-50" key={i}>
          {thead.map((th) => {
            return (
              <td
                className="py-3 px-6 text-left column-name-wrapper"
                key={tb[th.key].originalVal}
                title={tb[th.key].originalVal}
              >
                <span className="whitespace-nowrap truncate">
                  {tb[th.key].transformedVal || tb[th.key].originalVal}
                </span>
              </td>
            );
          })}
        </tr>
      ));

    return (
      <section
        key={id}
        style={style}
        className="basic-table chart-wrapper flex flex-col"
      >
        {options && (
          <section className="options">
            <ul className="flex justify-between py-3">
              <li className="w-60">
                {options.search && options.search.enable && (
                  <Input
                    callback={(e) => setSearchInput(e.currentTarget.value)}
                  />
                )}
              </li>
              <li className="w-60">
                {options.filter && options.filter.enable && (
                  <Select
                    dropdownOptions={filterInputs}
                    options={{
                      isMulti: {
                        enable: true,
                        multiSelectedOptionKeys: [],
                      },
                    }}
                  />
                )}
              </li>
            </ul>
          </section>
        )}
        <section className="chart table-chart flex-grow overflow-x-auto border border-gray-100">
          <table className="min-w-full bg-white table-auto">
            <thead className="sticky top-0 z-10">
              <tr className="bg-gray-100 text-gray-600 text-sm leading-normal">
                {thead.map((th) => (
                  <th className="py-3 px-4 text-left" key={th.key}>
                    {th.mappedKey || th.key}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-gray-600 text-sm font-light">
              {curTableRows.length === 0 && (
                <tr className="border-b border-gray-100 hover:bg-gray-200">
                  <td colSpan={thead.length}>
                    No Data matching any filters...
                  </td>
                </tr>
              )}
              {curTableRows.length > 0 && curTableRows}
            </tbody>
          </table>
        </section>
      </section>
    );
  } else {
    return (
      <section className="chart-wrapper">
        <p>Invalid Bar chart configuration</p>
      </section>
    );
  }
}
