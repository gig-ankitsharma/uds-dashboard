import { useState } from "react";
import axios, { AxiosResponse } from "axios";

import "./app.css";

// import/use/create default data of the dasboard
import defaultConfig from "../../data/default-input.json";

// import the unified dashboard library and type in your applicaiton
import {
  DYNAMIC_FIELD_MAPPER_FUNCTION_TYPE,
  // LSQ_DASHBOARD_LIB,
  MASTER_INPUT_BASIC_ROW_TYPE,
  TRANSFORMED_TABLE_DATA_TYPE,
} from "../..";
import { useInit } from "../../hooks/useInit";
import TEST_LIB from "../../test-lib";

// enum InputDateType {
//   START = "start",
//   END = "end",
// }

// a dummy application which shows some dashboard with
// a date range
export function App() {
  const mapRowErrDetailsPerLapp = () => {
    const errorDetailsPerLappDataMapper: DYNAMIC_FIELD_MAPPER_FUNCTION_TYPE =
      async (data: TRANSFORMED_TABLE_DATA_TYPE) => {
        try {
          const headersMappings: Record<
            string,
            { key: string; value: string }
          > = {
            ErrorReason: {
              key: "ErrorReason",
              value: "Error Reason",
            },
            FunctionName: {
              key: "FunctionName",
              value: "Function Name",
            },
            value: {
              key: "value",
              value: "Error Count",
            },
          };

          for (let i = 0; i < data.thead.length; ++i) {
            const curMappedValue = headersMappings[data.thead[i].key].value;
            if (curMappedValue) {
              data.thead[i].mappedKey = curMappedValue;
            }
          }

          const getAllLappIdsName: Promise<AxiosResponse<any, any>>[] = [];
          for (let i = 0; i < data.tbody.length; ++i) {
            const curRow = data.tbody[i];
            for (const colKey in curRow) {
              if (colKey === "FunctionName") {
                const config = {
                  method: "get",
                  url: `https://localhost:5002/api/DeveloperApp/RetrieveById?id=${curRow[colKey].originalVal}_1`,
                  headers: {
                    Authorization: import.meta.env.VITE_LAPP_API_KEY,
                  },
                };

                getAllLappIdsName.push(
                  axios
                    .request(config)
                    .then((response) => response) // If success, return the data
                    .catch((error) => error), // If failed, return an error message
                );
              }

              if (colKey === "ErrorReason") {
                const col = curRow[colKey];

                if (col.originalVal === "InvalidInvocation") {
                  col.transformedVal = () => (
                    <td className="error-reason-col">
                      <span className="minor">Invalid Invocation</span>
                    </td>
                  );
                } else if (col.originalVal === "CodeError") {
                  col.transformedVal = () => (
                    <td className="error-reason-col">
                      <span className="major">Code Error</span>
                    </td>
                  );
                } else if (col.originalVal === "InternalLambdaError") {
                  col.transformedVal = () => (
                    <td className="error-reason-col">
                      <span className="severe">Internal Lambda Error</span>
                    </td>
                  );
                } else {
                  col.transformedVal = () => (
                    <td className="error-reason-col">
                      <span className="minor">{col.originalVal}</span>
                    </td>
                  );
                }
              }
            }
          }

          try {
            // Wait for all API calls to resolve
            const results = await Promise.all(getAllLappIdsName);

            // Map the results back to an object where keys are the ids and values are the data
            const lappNames = results.reduce(
              (acc, result) => {
                // check if the API call was successfull
                if (
                  result.data &&
                  result.data.Data &&
                  result.data.Data.FunctionName
                ) {
                  acc[result.data.Data.FunctionName] = result.data.Data.Name;
                }

                return acc;
              },
              {} as Record<string, string>,
            );

            for (let i = 0; i < data.tbody.length; ++i) {
              const curRow = data.tbody[i];
              for (const colKey in curRow) {
                if (
                  colKey === "FunctionName" &&
                  lappNames[curRow[colKey].originalVal]
                ) {
                  curRow[colKey].transformedVal =
                    lappNames[curRow[colKey].originalVal];
                }
              }
            }
          } catch (error) {
            console.error("Error fetching data:", error);
          }

          return data;
        } catch (e) {
          console.log(e);
          return data;
        }
      };

    // @ts-ignore
    defaultConfig[4].cols[1].mappings = errorDetailsPerLappDataMapper;

    // /** ignore few config inputs
    // defaultConfig.splice(1, 1);
    // defaultConfig.splice(2, 1);
    // defaultConfig.splice(1, 1);
    defaultConfig.splice(1, 4);
    // defaultConfig[0].cols?.splice(0, 1);
    // */

    setConfig(defaultConfig as MASTER_INPUT_BASIC_ROW_TYPE[]);

    console.log(config);
  };

  useInit(() => {
    mapRowErrDetailsPerLapp();
  });

  const [config, setConfig] = useState<MASTER_INPUT_BASIC_ROW_TYPE[]>([]);

  // const onDateChange = (
  //   e: React.FormEvent<HTMLInputElement>,
  //   dateType: InputDateType,
  // ) => {
  //   setConfig([]);

  //   const val = e.currentTarget.value;

  //   const datePayload: { start?: string; end?: string } = {};

  //   if (dateType === InputDateType.START) datePayload.start = val;

  //   if (dateType === InputDateType.END) datePayload.end = val;

  //   const configReplica = [...config];
  //   for (const curConfig of configReplica) {
  //     for (const curCol of curConfig.cols) {
  //       if ("tabs" in curCol) {
  //         for (const curTab of curCol.tabs) {
  //           curTab.filters = { ...curTab.filters, ...datePayload };
  //         }
  //       } else if ("stats" in curCol) {
  //         curCol.filters = { ...curCol.filters, ...datePayload };
  //       } else {
  //         curCol.filters = { ...curCol.filters, ...datePayload };
  //       }
  //     }
  //   }

  //   setTimeout(() => setConfig(configReplica));
  // };

  // return (
  //   <section className="dummy-app">
  //     <header className="app-header p-6">LSQ Unified Dasboard - Demo</header>
  //     <main className="app-content">
  //       <section className="filters px-6">
  //         <span>Range</span>
  //         &nbsp; &nbsp;
  //         <input
  //           type="date"
  //           onChange={(e) => onDateChange(e, InputDateType.START)}
  //         ></input>
  //         &nbsp; &nbsp;
  //         <input
  //           type="date"
  //           onChange={(e) => onDateChange(e, InputDateType.END)}
  //         ></input>
  //       </section>
  //       <section className="outlet">
  //         {config.length && (
  //           <LSQ_DASHBOARD_LIB
  //             config={config}
  //             token={"some-token"}
  //             env={"production"}
  //             region={"ap-southeast-1"}
  //             url={"some-third-party-url"}
  //             notifyTokenExpired={() => {
  //               // call the api to fetch the token again
  //             }}
  //           ></LSQ_DASHBOARD_LIB>
  //         )}
  //       </section>
  //     </main>
  //     <footer className="app-footer p-6">Some footer content</footer>
  //   </section>
  // );

  return (
    <section className="test-app-wrapper">
      <TEST_LIB />
    </section>
  );
}
