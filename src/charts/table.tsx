// @ts-ignore
import React, { CSSProperties, useState } from "react";

import "./table.css";

import {
  CHART_OPTIONS_TYPE,
  NetworkError,
  TABLE_COL_DATA_DYNAMIC_MAPPER,
  TRANSFORMED_TABLE_TBODY_DATA_TYPE,
  TRANSFORMED_TABLE_THEAD_DATA_TYPE,
} from "../types";
import { Input } from "../components/input/input";
import { Select } from "../components/select/select";
import { useInit } from "../hooks/useInit";
import { MAPPING_ROW_DATA_TYPE } from "../inter-module-communicator";
import {
  BAR_CHART_RESPONSE_DATA_TYPE,
  TABULAR_CHART_RESPONSE_DATA_TYPE,
} from "../reducer";
import { LoadingTableShimmer } from "../row/row";

interface TABLE_INPUT_TYPE extends CHART_OPTIONS_TYPE {
  data: TABULAR_CHART_RESPONSE_DATA_TYPE[] | BAR_CHART_RESPONSE_DATA_TYPE[];
  mappings?: MAPPING_ROW_DATA_TYPE | TABLE_COL_DATA_DYNAMIC_MAPPER;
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

export interface TRANSFORMED_TABLE_DATA_TYPE {
  thead: TRANSFORMED_TABLE_THEAD_DATA_TYPE[];
  tbody: TRANSFORMED_TABLE_TBODY_DATA_TYPE[];
}

export const isTableColData = (
  obj: any,
): obj is TABLE_COL_DATA_DYNAMIC_MAPPER => {
  // Check if obj is a function
  if (typeof obj !== "function") {
    return false;
  }

  // Check that the function takes exactly one parameter (an array of TRANSFORMED_TABLE_DATA_TYPE)
  if (obj.length !== 1) {
    return false;
  }

  // Optionally check if the function returns the expected type
  // Note: Without calling the function, it's challenging to verify the exact return type,
  // so this is as precise as the type guard can get without execution.

  return true;
};

const DEFAULT_TABLE_DATA_STATE = {
  tbody: [],
  thead: [],
};
const tabularDataTransformer = (
  res: TABULAR_CHART_RESPONSE_DATA_TYPE,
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

  // assign correct type to data
  // because input -> data is of TABULAR_CHART_RESPONSE_DATA_TYPE[] | BAR_CHART_RESPONSE_DATA_TYPE[]
  const tableData = data as TABULAR_CHART_RESPONSE_DATA_TYPE[];

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [selectedFilterOption] = useState("");
  const [filterInputs, setFilterInputs] = useState<FILTER_INPUTS_TYPE[]>([]);
  const [normalizedTableData, setNormalizedTableData] =
    useState<TRANSFORMED_TABLE_DATA_TYPE>(DEFAULT_TABLE_DATA_STATE);

  useInit(async () => {
    try {
      const normalizedTableData: TRANSFORMED_TABLE_DATA_TYPE =
        DEFAULT_TABLE_DATA_STATE;

      const curTransformedTableData: TRANSFORMED_TABLE_DATA_TYPE[] = [];
      for (let i = 0; i < tableData.length; i++) {
        const transData = tabularDataTransformer(tableData[i]);
        curTransformedTableData.push(transData);
      }

      // check if its a dynamic mapper function
      if (typeof mappings === "function") {
        // TODO: create a type guard to check if the function is of
        // promise type or not
        if (isTableColData(mappings)) {
          const mappedTableData = await mappings(curTransformedTableData);
          if (mappedTableData.tbody && mappedTableData.thead) {
            normalizedTableData.thead = mappedTableData.thead;
            normalizedTableData.tbody = mappedTableData.tbody;
          }
        }
      }
      // its a static mapping
      else {
        if (mappings) {
          // for static mapping only one aggregation data (i.e. first aggregation) will be processed
          // for processing multiple aggregations use dynamic mapping function
          for (const curThead of curTransformedTableData[0].thead) {
            const mappingData = mappings[curThead.key];
            if (mappingData && mappingData.value) {
              curThead.mappedKey = mappingData.value;
            }
          }
        }

        normalizedTableData.thead = curTransformedTableData[0].thead;
        normalizedTableData.tbody = curTransformedTableData[0].tbody;
      }

      if (normalizedTableData.thead && normalizedTableData.tbody) {
        if (options?.filter?.enable) {
          const filterMenuOptions = new Set<string>();
          for (const curTableRowData of normalizedTableData.tbody) {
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

        setNormalizedTableData({ ...normalizedTableData });
      }
    } catch (e) {
      if (e instanceof NetworkError) {
        setError(`Network error with status: ${e.statusCode}`);
      } else if (e instanceof Error) {
        setError(`General error: ${e.message}`);
      } else {
        setError("Unknown error occurred");
      }
    }
    setLoading(false);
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

        const { search, filter } = options;
        if (search && filter) {
          return (
            curTbody[search.attr].originalVal
              .toLowerCase()
              .indexOf(searchInput.toLowerCase()) > -1 &&
            curTbody[filter.attr].originalVal === selectedFilterOption
          );
        } else {
          return true;
        }
      })
      .map((tb, i) => (
        <TableRow key={i} keyId={i.toString()} thead={thead} tb={tb} />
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
    if (loading) {
      return (
        <section className="chart-wrapper py-4">
          <LoadingTableShimmer />
        </section>
      );
    }

    if (error) {
      return (
        <section className="chart-wrapper py-4">
          <p>{error}</p>
        </section>
      );
    }

    return (
      <section className="chart-wrapper py-4">
        <p>Invalid Bar chart configuration</p>
      </section>
    );
  }
}

interface TABLE_COL_DATA_TYPE {
  keyId: string;
  RowValue: string | (() => JSX.Element);
  th: TRANSFORMED_TABLE_THEAD_DATA_TYPE;
  tb: TRANSFORMED_TABLE_TBODY_DATA_TYPE;
}

function TableCol({ keyId, RowValue, th, tb }: TABLE_COL_DATA_TYPE) {
  return (
    <>
      {!RowValue && (
        <td
          className="py-3 px-6 text-left column-name-wrapper"
          key={keyId}
          title={tb[th.key].originalVal}
        >
          <span>{tb[th.key].originalVal}</span>
        </td>
      )}
      {typeof RowValue === "string" && RowValue && (
        <td
          className="py-3 px-6 text-left column-name-wrapper"
          key={keyId}
          title={tb[th.key].originalVal}
        >
          <span>{RowValue}</span>
        </td>
      )}
      {typeof RowValue != "string" && <RowValue key={keyId} />}
    </>
  );
}

interface TABLE_ROW_DATA_TYPE {
  keyId: string;
  thead: TRANSFORMED_TABLE_THEAD_DATA_TYPE[];
  tb: TRANSFORMED_TABLE_TBODY_DATA_TYPE;
}

function TableRow({ keyId, thead, tb }: TABLE_ROW_DATA_TYPE) {
  return (
    <tr className="border-b border-gray-100 hover:bg-gray-50" key={keyId}>
      {thead.map((th, j) => {
        // TODO: fix the unique key issue
        return (
          <TableCol
            key={`${tb[th.key].originalVal}-${keyId}-${j}`}
            RowValue={tb[th.key].transformedVal}
            keyId={`${tb[th.key].originalVal}-${keyId}-${j}`}
            th={th}
            tb={tb}
          />
        );
      })}
    </tr>
  );
}
