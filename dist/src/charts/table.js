var __awaiter =
  (this && this.__awaiter) ||
  function (thisArg, _arguments, P, generator) {
    function adopt(value) {
      return value instanceof P
        ? value
        : new P(function (resolve) {
            resolve(value);
          });
    }
    return new (P || (P = Promise))(function (resolve, reject) {
      function fulfilled(value) {
        try {
          step(generator.next(value));
        } catch (e) {
          reject(e);
        }
      }
      function rejected(value) {
        try {
          step(generator["throw"](value));
        } catch (e) {
          reject(e);
        }
      }
      function step(result) {
        result.done
          ? resolve(result.value)
          : adopt(result.value).then(fulfilled, rejected);
      }
      step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
  };
// @ts-ignore
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import ArrowDropUpIcon from "@mui/icons-material/ArrowDropUp";
import "./table.css";
import { NetworkError, SORT_DIRECTIONS } from "../types";
import { Input } from "../components/input/input";
import { Select } from "../components/select/select";
import { globalCommunicator } from "../inter-module-communicator";
import { fetchCol, setError, setLoading } from "../reducer";
import { LoadingTableShimmer } from "../row/row";
export const isTableColData = (obj) => {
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
const tabularDataTransformer = (res) => {
  if (res.data.length > 0) {
    const allUniqueColKeys = new Set();
    for (let i = 0; i < res.data.length; i++) {
      const keys = Object.keys(res.data[i]);
      // since not all the res.data array element will have the same set of keys
      // but we need to get all the keys accross the received data
      for (let j = 0; j < keys.length; j++) {
        allUniqueColKeys.add(keys[j]);
      }
    }
    const thead = Array.from(allUniqueColKeys).map((k) => ({
      key: k,
      mappedKey: "",
    }));
    const tbody = res.data.map((d) => {
      const curTableRowData = {};
      for (const k in d) {
        curTableRowData[k] = {
          originalVal: d[k],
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
    return {
      tbody: [],
      thead: [],
    };
  }
};
const sortTableData = (data, sortColumn, direction) => {
  const compareValues = (a, b) => {
    if (typeof a === "string" && typeof b === "string") {
      return a.localeCompare(b, undefined, {
        sensitivity: "base",
      });
    } else {
      return a - b;
    }
  };
  data.tbody.sort((a, b) => {
    if (a[sortColumn] && b[sortColumn]) {
      const val1 =
        typeof a[sortColumn].transformedVal === "string"
          ? a[sortColumn].transformedVal
          : "";
      const val2 =
        typeof b[sortColumn].transformedVal === "string"
          ? b[sortColumn].transformedVal
          : "";
      if (direction === SORT_DIRECTIONS.ASC) {
        return compareValues(
          val1 || a[sortColumn].originalVal,
          val2 || b[sortColumn].originalVal,
        );
      } else {
        return compareValues(
          val2 || b[sortColumn].originalVal,
          val1 || a[sortColumn].originalVal,
        );
      }
    }
    return 0;
  });
  return data;
};
export function TableChart({ style, configKey }) {
  const dispatch = useDispatch();
  const curChartDataConfig = useSelector(
    (state) => state.grid.config[configKey],
  );
  const { options, data, loading, fetchDataStatus, error } = curChartDataConfig;
  // assign correct type to data
  // because input -> data is of TABULAR_CHART_RESPONSE_DATA_TYPE[] | BAR_CHART_RESPONSE_DATA_TYPE[]
  const tableData = data;
  const [sortColKey, setSortColKey] = useState({
    key: "",
    direction: SORT_DIRECTIONS.ASC,
  });
  const [searchInput, setSearchInput] = useState("");
  const [selectedFilterOption, setSelectedFilterOption] = useState([]);
  const [filterInputs, setFilterInputs] = useState([]);
  const [normalizedTableData, setNormalizedTableData] = useState({
    tbody: [],
    thead: [],
  });
  const config = useSelector((state) => state.config);
  const onSortColClick = (e) => {
    const curHeader = e.currentTarget;
    const sortColumn = curHeader.dataset.sortAttr;
    let direction = SORT_DIRECTIONS.ASC;
    if (sortColKey.key === sortColumn) {
      if (sortColKey.direction === SORT_DIRECTIONS.ASC) {
        direction = SORT_DIRECTIONS.DSC;
      } else {
        direction = SORT_DIRECTIONS.ASC;
      }
    }
    setSortColKey({ key: sortColumn, direction });
    const normalizedTableDataReplica = Object.assign({}, normalizedTableData);
    const { tbody } = sortTableData(
      normalizedTableDataReplica,
      sortColumn,
      direction,
    );
    normalizedTableDataReplica.tbody = tbody;
    setNormalizedTableData(normalizedTableDataReplica);
  };
  const mappings = useMemo(() => {
    const globalMapping = globalCommunicator.mappings;
    if (globalMapping && globalMapping[configKey]) {
      const curMappings = globalMapping[configKey];
      if (typeof curMappings === "function") {
        return globalMapping[configKey];
      } else {
        return globalMapping[configKey];
      }
    }
    return null;
  }, []);
  const fetchData = useCallback(
    () =>
      __awaiter(this, void 0, void 0, function* () {
        var _a;
        if (data) {
          dispatch(
            setLoading({
              configKey,
              loading: true,
            }),
          );
          try {
            const normalizedTableData = {
              tbody: [],
              thead: [],
            };
            const curTransformedTableData = [];
            for (let i = 0; i < tableData.length; i++) {
              const transData = tabularDataTransformer(tableData[i]);
              curTransformedTableData.push(transData);
            }
            // check if its a dynamic mapper function
            if (typeof mappings === "function") {
              // TODO: create a type guard to check if the function is of
              // promise type or not
              if (isTableColData(mappings)) {
                const mappedTableData = yield mappings(curTransformedTableData);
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
              if (
                (_a =
                  options === null || options === void 0
                    ? void 0
                    : options.filter) === null || _a === void 0
                  ? void 0
                  : _a.enable
              ) {
                const { attr, mappings } = options.filter;
                const filterMenuOptions = new Set();
                for (const curTableRowData of normalizedTableData.tbody) {
                  const menuKey = curTableRowData[attr];
                  if (menuKey) filterMenuOptions.add(menuKey.originalVal);
                }
                const currentFilterInputs = [];
                filterMenuOptions.forEach((v) =>
                  currentFilterInputs.push({ key: v, value: v }),
                );
                if (mappings) {
                  for (const filterOption of currentFilterInputs) {
                    if (mappings[filterOption.key]) {
                      filterOption.value = mappings[filterOption.key];
                    }
                  }
                }
                setFilterInputs(currentFilterInputs);
              }
              if (normalizedTableData.thead.length > 0) {
                const sortColumn = (
                  options === null || options === void 0
                    ? void 0
                    : options.sortAttr
                )
                  ? options.sortAttr
                  : normalizedTableData.thead[0].key;
                setSortColKey({
                  key: sortColumn,
                  direction: SORT_DIRECTIONS.DSC,
                });
                const { tbody } = sortTableData(
                  normalizedTableData,
                  sortColumn,
                  SORT_DIRECTIONS.DSC,
                );
                normalizedTableData.tbody = tbody;
              }
              setNormalizedTableData(Object.assign({}, normalizedTableData));
            }
          } catch (e) {
            if (e instanceof NetworkError) {
              dispatch(
                setError({
                  configKey,
                  errMsg: `Network error with status: ${e.statusCode}`,
                }),
              );
            } else if (e instanceof Error) {
              dispatch(
                setError({
                  configKey,
                  errMsg: `General error: ${e.message}`,
                }),
              );
            } else {
              dispatch(
                setError({
                  configKey,
                  errMsg: "Unknown error occurred",
                }),
              );
            }
          }
          dispatch(
            setLoading({
              configKey,
              loading: false,
            }),
          );
        }
      }),
    [data],
  );
  useEffect(() => {
    fetchData();
  }, [data]);
  useEffect(() => {
    if (fetchDataStatus) {
      dispatch(
        // TODO - fix the type in the reducer
        // @ts-ignore
        fetchCol({
          configKey,
        }),
      );
    }
  }, [fetchDataStatus]);
  if (loading.show) {
    return React.createElement(
      "section",
      { className: "chart-wrapper" },
      React.createElement(LoadingTableShimmer, null),
    );
  }
  if (error) {
    return React.createElement(
      "section",
      { className: "chart-wrapper" },
      React.createElement("p", null, error),
    );
  }
  if (
    normalizedTableData.thead.length > 0 &&
    normalizedTableData.tbody.length > 0
  ) {
    const { tbody, thead } = normalizedTableData;
    let curTableRows = tbody;
    if (options) {
      const { search, filter } = options;
      if (filter && filter.enable) {
        // some filters are selected and first elem key is actually an option
        // and not a placeholder key
        if (selectedFilterOption.length > 0 && selectedFilterOption[0].key) {
          curTableRows = curTableRows.filter((curTbody) => {
            if (curTbody[filter.attr]) {
              for (let j = 0; j < selectedFilterOption.length; j++) {
                if (
                  selectedFilterOption[j].key ===
                  curTbody[filter.attr].originalVal
                ) {
                  return true;
                }
              }
            }
            return false;
          });
        }
      }
      if (search && search.enable && searchInput.trim()) {
        const seachedText = searchInput.toLowerCase();
        curTableRows = curTableRows.filter((curTbody) => {
          let rowTextOriginal = "";
          let rowTextTransformed = "";
          for (const key in curTbody) {
            rowTextOriginal += curTbody[key].originalVal;
            if (
              typeof curTbody[key].transformedVal === "string" ||
              typeof curTbody[key].transformedVal === "number"
            ) {
              rowTextTransformed += curTbody[key].transformedVal;
            }
          }
          rowTextOriginal = rowTextOriginal.toLowerCase();
          rowTextTransformed = rowTextTransformed.toLowerCase();
          return (
            rowTextOriginal.indexOf(seachedText) > -1 ||
            rowTextTransformed.indexOf(seachedText) > -1
          );
        });
      }
    }
    const rows = curTableRows.map((tb, i) =>
      React.createElement(TableRow, {
        key: i,
        keyId: i.toString(),
        thead: thead,
        tb: tb,
      }),
    );
    const optionsFilterOrSearch = options && (options.filter || options.search);
    return React.createElement(
      "section",
      {
        style: style,
        className: "basic-table chart-wrapper flex flex-col pt-2",
      },
      optionsFilterOrSearch &&
        React.createElement(
          "section",
          { className: "options pb-4" },
          React.createElement(
            "ul",
            { className: "flex justify-between" },
            React.createElement(
              "li",
              { className: "w-60" },
              options.search &&
                options.search.enable &&
                React.createElement(Input, {
                  callback: (e) => setSearchInput(e.currentTarget.value),
                }),
            ),
            React.createElement(
              "li",
              { className: "w-60" },
              options.filter &&
                options.filter.enable &&
                React.createElement(Select, {
                  dropdownOptions: filterInputs,
                  options: {
                    isMulti: {
                      enable: true,
                    },
                  },
                  onSelect: (curSelectedValues) => {
                    setSelectedFilterOption(curSelectedValues);
                  },
                }),
            ),
          ),
        ),
      React.createElement(
        "section",
        {
          className:
            "chart table-chart flex-grow overflow-x-auto border border-gray-100",
        },
        React.createElement(
          "table",
          { className: "min-w-full bg-white table-auto" },
          React.createElement(
            "thead",
            { className: "sticky top-0 z-10" },
            React.createElement(
              "tr",
              { className: "bg-gray-100 text-gray-600 text-sm leading-normal" },
              thead.map((th) =>
                React.createElement(
                  "th",
                  {
                    className: "py-3 px-4 text-left",
                    key: th.key,
                    "data-sort-attr": th.key,
                    onClick: onSortColClick,
                  },
                  React.createElement(
                    "ul",
                    { className: "flex" },
                    React.createElement("li", null, th.mappedKey || th.key),
                    React.createElement(
                      "li",
                      null,
                      sortColKey.key === th.key &&
                        React.createElement(
                          React.Fragment,
                          null,
                          sortColKey.direction === SORT_DIRECTIONS.ASC &&
                            React.createElement(ArrowDropUpIcon, null),
                          sortColKey.direction === SORT_DIRECTIONS.DSC &&
                            React.createElement(ArrowDropDownIcon, null),
                        ),
                      sortColKey.key != th.key &&
                        React.createElement(
                          "section",
                          { className: "w-4 opacity-0" },
                          React.createElement(ArrowDropDownIcon, null),
                        ),
                    ),
                  ),
                ),
              ),
            ),
          ),
          React.createElement(
            "tbody",
            { className: "text-gray-600 text-sm font-light" },
            rows.length === 0 &&
              React.createElement(
                "tr",
                { className: "border-none" },
                React.createElement(
                  "td",
                  { colSpan: thead.length },
                  React.createElement(
                    "ul",
                    { className: "text-center" },
                    React.createElement(
                      "li",
                      { className: "p-4" },
                      React.createElement(
                        "b",
                        { className: "ml-3" },
                        " No Data matching any filters...",
                      ),
                    ),
                  ),
                ),
              ),
            rows.length > 0 && rows,
          ),
        ),
      ),
    );
  } else {
    return React.createElement(
      "section",
      {
        className:
          "basic-table chart-wrapper py-8 flex items-center justify-center",
      },
      React.createElement(
        "ul",
        null,
        React.createElement(
          "li",
          { className: "text-center" },
          React.createElement(
            "b",
            { className: "font-medium" },
            "No Data to Display",
          ),
        ),
      ),
    );
  }
}
function TableCol({ keyId, ColValue, originalVal }) {
  // if a custom value for column is truthy or is available
  if (ColValue) {
    if (typeof ColValue === "string") {
      return React.createElement(
        "td",
        {
          className: "py-3 px-6 text-left column-name-wrapper",
          key: keyId,
          title: ColValue,
        },
        React.createElement("span", null, ColValue),
      );
    }
    // if the column data is passed directly as react element
    else {
      return React.createElement(ColValue, { key: keyId });
    }
  }
  // for non transformed columns
  return React.createElement(
    "td",
    {
      className: "py-3 px-6 text-left column-name-wrapper",
      key: keyId,
      title: originalVal,
    },
    React.createElement("span", null, originalVal),
  );
}
function TableRow({ keyId, thead, tb }) {
  return React.createElement(
    "tr",
    { className: "border-b border-gray-100 hover:bg-gray-50", key: keyId },
    thead.map((th, j) => {
      if (tb[th.key]) {
        return React.createElement(TableCol, {
          key: `${tb[th.key].originalVal}-${keyId}-${j}`,
          ColValue: tb[th.key].transformedVal,
          keyId: `${tb[th.key].originalVal}-${keyId}-${j}`,
          originalVal: `${tb[th.key].originalVal}`,
        });
      } else {
        return React.createElement(TableCol, {
          key: `${keyId}-${j}`,
          keyId: `${keyId}-${j}`,
          originalVal: `<Data not available>`,
        });
      }
    }),
  );
}
