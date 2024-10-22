import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import axios from "axios";

import "./main.css";

// import/use/create default data of the dasboard
import defaultConfig from "./data/default-input.json";

// import the unified dashboard library and type in your applicaiton
import { LSQ_DASHBOARD_LIB, MASTER_INPUT_BASIC_ROW_TYPE } from "./";
import { useInit } from "./hooks/useInit";
import { TABLE_DATA_TYPE } from "./data-fetch-layer";

enum InputDateType {
  START = "start",
  END = "end",
}

// /** ignore few config inputs
// defaultConfig.splice(0, 4);
defaultConfig.splice(1, 1);
defaultConfig.splice(2, 1);
// defaultConfig[0].cols?.splice(0, 1);
// */

// a dummy application which shows some dashboard with
// a date range
function App() {
  const mapRowErrDetailsPerLapp = (data: TABLE_DATA_TYPE) => {
    let config = {
      method: "get",
      url: "https://localhost:5002/api/DeveloperApp/RetrieveById?id=da_35361_4d0333ac_1",
      headers: {
        Authorization: import.meta.env.VITE_LAPP_API_KEY,
      },
    };

    axios
      .request(config)
      .then((response) => {
        const { data } = response;
      })
      .catch(console.error);
  };

  useInit(() => {
    // mapRowErrDetailsPerLapp();
  });

  const [config, setConfig] = useState(
    defaultConfig as MASTER_INPUT_BASIC_ROW_TYPE[],
  );

  const onDateChange = (
    e: React.FormEvent<HTMLInputElement>,
    dateType: InputDateType,
  ) => {
    setConfig([]);

    const val = e.currentTarget.value;

    const datePayload: { start?: string; end?: string } = {};

    if (dateType === InputDateType.START) datePayload.start = val;

    if (dateType === InputDateType.END) datePayload.end = val;

    const configReplica = [...config];
    for (const curConfig of configReplica) {
      for (const curCol of curConfig.cols) {
        if ("tabs" in curCol) {
          for (const curTab of curCol.tabs) {
            curTab.filters = { ...curTab.filters, ...datePayload };
          }
        } else if ("stats" in curCol) {
          curCol.filters = { ...curCol.filters, ...datePayload };
        } else {
          curCol.filters = { ...curCol.filters, ...datePayload };
        }
      }
    }

    setTimeout(() => setConfig(configReplica));
  };

  return (
    <section className="app">
      <header className="app-header p-6">LSQ Unified Dasboard - Demo</header>
      <main className="app-content">
        <section className="filters px-6">
          <span>Range</span>
          &nbsp; &nbsp;
          <input
            type="date"
            onChange={(e) => onDateChange(e, InputDateType.START)}
          ></input>
          &nbsp; &nbsp;
          <input
            type="date"
            onChange={(e) => onDateChange(e, InputDateType.END)}
          ></input>
        </section>
        <section className="outlet">
          {config.length && (
            <LSQ_DASHBOARD_LIB
              config={config}
              token={"some-token"}
              env={"production"}
              region={"ap-southeast-1"}
              url={"some-third-party-url"}
              notifyTokenExpired={() => {
                // call the api to fetch the token again
              }}
            ></LSQ_DASHBOARD_LIB>
          )}
        </section>
      </main>
      <footer className="app-footer p-6">Some footer content</footer>
    </section>
  );
}

createRoot(document.getElementById("root")!).render(<App />);

// TODO: restore the strict mode
// disabled due to 2 times rendering issue
// createRoot(document.getElementById('root')!).render(
//   <StrictMode>
//     <App />
//   </StrictMode>,
// )
