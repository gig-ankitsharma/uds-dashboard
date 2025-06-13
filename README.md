# **LSQ Unified Dasboard Library**

[![Node.js version](https://img.shields.io/badge/node.js-v18.18.2-blue)](https://img.shields.io/badge/node.js-v18.18.2-blue)
[![NPM version](https://img.shields.io/badge/npm-v9.8.1-blue)](https://img.shields.io/badge/npm-v9.8.1-blue)

## Features

- rearrangement of widgets, add icons
- add multiple tabs and graphs/tables to a widget
- calls API on input component load
  - can be made on row load, so that data can be set at row level, rather than at component level

# Input

- open - `src/data/default-input.ts`
- the object `inputConfig` is array of objects, each object represent a row
- inside every row there should be a `cols`
- if tabs are needed then inside the `cols` there should be `tabs`

# local setup

## Installation

node version 18 or higher is required

```
npm i
npm run dev
```

open http://localhost:5173/

## Use the sample code

- to use the sample code you need to have to pass the authentication token
  - can be retreived from below API

```
curl --location 'https://lsq-dashboard-us11.dev.lsqmarketplaceqa.com/v1/es/dashboard/token' \
--header 'x-api-key: 27e4b42e393bc2ef4747e7d8b12205e1fbbdfeb2ea9ca89f0d92765e84021003' \
--header 'x-clientid: 28e64482-e50f-541f-90fe-49a88f617f85' \
--header 'Content-Type: application/json' \
--data '{
    "globalFilters": [
    ],
    "index": "logs-uds-trx-dev"
}'
```

- the wrapper for the auth API lapp and UDS is implemented and hosted
  - lapp api - `/api/Reports/DashboardAuthToken`
  - uds api - `/common/v1/dashboard-auth`
- the NPM module expects a callback function that retreives the token on demand, for example

```ts
const getToken = async (): Promise<string> => {
  const tokenResponse = await getUdsDashboardApiAuthToken({
    orgId: request.headers["x-LSQ-OrgShortCode"],
    index: getConfig(EnvironmentConstants.DASHBOARD_ESS_INDEX),
  }).unwrap();

  return tokenResponse.data.token;
};
```

- for local testing of the NPM module its recommeded that you use the localstorage to store the token retrieved from external app such as postman, so creating the callback function like this is sufficient

```ts
const getToken = async (): Promise<string> => {
  const useDummyToken = localStorage.getItem("use-dummy-uds-apis-token");
  if (useDummyToken) {
    return useDummyToken;
  }

  return "";
};
```

## Use the dummy data

- open - `src/data/default-input.ts`
- search for `mockFilters` which is inside cols -> aggr -> mockFilters

```
[
  // for normal column without nested tabs
  {
    name: "r1", // the file is `r1.ts`
    id: 0,
  },
  // for column with nested tab type
  {
    name: "r2", // the file is `r2.ts`
    id: 0,
    tabId: 0,
    isTab: true,
  },
]
```

- sample of r1.ts

```ts
export const r1 = [
  // col 1 is id: 0
  {
    aggr: [
      data: [
        { label: "SUCCESS", value: 59 },
        { label: "FAILED", value: 56 },
      ],
    ],
  },
  // col 2 is id: 1
  {
    aggr: [
      {
        data: [
          { label: "SUCCESS", value: 59 },
          { label: "PARTIAL_ERROR", value: 10 },
        ],
      },
    ],
  },
];
```

- sample for input data with tabs (r2.ts)

```ts
export const r2 = [
  {
    tabs: [
      {
        aggr: [
          {
            data: [
              { label: "SUCCESS", value: 59 },
              { label: "FAILED", value: 56 },
            ],
          },
        ],
      },
    ],
  },
];
```

- import the dummy data files into `src/data-fetch-layer.ts` and add it to `allData` variable

```ts
import { r1 } from "./data/r1";
import { r2 } from "./data/r2";

// add the r1
const allData = {
  r1,
  r2,
};
```

## View limited number of rows

- setting the localstorage key `show-rows-only` with row number, will make only those rows visible

```ts
localstorage.setItem("show-rows-only", "1, 2, 3"); // to make row 1, row 2 and row 3 visible and hide the rest
```

# Packaging and shipping

the dist folder contains the build files that will be used by the parent app using the module

- run the `01-pack-npm.sh` to create the dist folder containing npm module installation files
  - note while running the `01-pack-npm.sh` make sure the prettier format script is NOT running, otherwise it will reformat the files from the dist folder
- make sure the dist folder is updated with latest changes, coz the parent app will utilize the files from dist folder
- commit and push the changes all the way to brach `prod`
- once the changes are verfied create a tag like currently the latest tag is `1.0.3` (dated june 10th 2025, idk who will update it later, coz i left 🤣), which should be also updated in `package.json`

# Usage

the parent app should use node version 18 or higher

```
npm install 'git+ssh://git@bitbucket.org/lsqdevplatform/npm-unified-ui-dashboard.git#1.0.3'
```

## use npm script

```json
// package.json
{
  "name": "some parent project",
  "scripts": {
    ...
    "npm-unified-ui-dashboard": "ssh://git@bitbucket.org/lsqdevplatform/npm-unified-ui-dashboard#1.0.3",
    ...
  }
}
```

## import

```tsx
import LSQ_DASHBOARD_LIB from "npm-unified-ui-dashboard";

const config = [
  {
    "type": "basic-row",
    "cols": [
      {
        "type": "stat-card",
        "mappings": [
          {
            "key": "total_lapps",
            "value": "Total Lapps",
            "icon": "list"
          }
        ],
        "aggr": {},
        "filters": {
          "name": "r123",
          "id": 0
        }
      },
      {
        "type": "basic-donut",
        "title": "Request Summary",
        "icon": "donut",
        "mappings": [
          {
            "key": "Success",
            "color": "#189F3F"
          },
          {
            "key": "Error",
            "color": "#DE323B"
          }
        ],
        "aggr": {
          "field": "RequestStatus",
          "subAgg": {
            "field": "ErrorReason"
          }
        },
        "filters": {
          "name": "r4",
          "id": 1
        },
        "options": {
          "label": "Total Requests"
        },
        "span": 2
      }
    ]
  },
]

<LSQ_DASHBOARD_LIB
  config={config}
  token={"some-token"}
  env={"production"}
  region={"ap-southeast-1"}
  url={"some-third-party-url"}
  getToken={(getToken}
></LSQ_DASHBOARD_LIB>
```

# More

[Refer the documetation](https://myleadsquared.sharepoint.com/:w:/s/DeveloperPlatformTeam/Ed8uqIoiHJlHihesYISfH1ABl68bueC-bhfZeEdvZDKEMw?e=ey1tUh)
