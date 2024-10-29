# LSQ Unified Dasboard Library

[![Node.js version](https://img.shields.io/badge/node.js-v18.18.2-blue)](https://img.shields.io/badge/node.js-v18.18.2-blue)
[![NPM version](https://img.shields.io/badge/npm-v9.8.1-blue)](https://img.shields.io/badge/npm-v9.8.1-blue)

# Features

- rearrangement of widgets, add icons
- add multiple tabs and graphs/tables to a widget
- calls API on input component load
  - can be made on row load, so that data can be set at row level, rather than at component level

# Start

node version 18 or higher is required

```
npm i
```

## import

```tsx
import LSQ_DASHBOARD_LIB from "lsq-unified-dashboard";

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
  notifyTokenExpired={() => {
    // call the api to fetch the token again
  }}
></LSQ_DASHBOARD_LIB>
```
