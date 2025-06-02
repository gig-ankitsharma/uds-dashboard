# LSQ Unified Dasboard Library

[![Node.js version](https://img.shields.io/badge/node.js-v18.18.2-blue)](https://img.shields.io/badge/node.js-v18.18.2-blue)
[![NPM version](https://img.shields.io/badge/npm-v9.8.1-blue)](https://img.shields.io/badge/npm-v9.8.1-blue)

# Features

- rearrangement of widgets, add icons
- add multiple tabs and graphs/tables to a widget
- calls API on input component load
  - can be made on row load, so that data can be set at row level, rather than at component level

# Contribution

node version 18 or higher is required

```
npm i
npm run dev
```

open http://localhost:5173/

# local development

## LAPP UI

use the .env file for the lapp autorization

```
VITE_LAPP_API_KEY=64CdPWTP2uh8Eu52...uZnnVwr1sO71wHPY=
```

# deployment

- run the 01-pack-npm.sh to create the dist folder containing npm module installation files
- copy all the content except "npm-unified-ui-dashboard-0.0.1.tgz" to repository - git@bitbucket.org:lsqdevplatform/npm-unified-ui-dashboard-build.git
- then run the build pipelines of any UI repository projects using this library

# usage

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
  getToken={(getToken}
></LSQ_DASHBOARD_LIB>
```
