# LSQ Unified Dasboard Library POC

[![Node.js version](https://img.shields.io/badge/node.js-v18.18.2-blue)](https://img.shields.io/badge/node.js-v18.18.2-blue)
[![NPM version](https://img.shields.io/badge/npm-v9.8.1-blue)](https://img.shields.io/badge/npm-v9.8.1-blue)

# features

- rearrangement of widgets, add icons
- add multiple tabs and graphs/tables to a widget
- calls API on input component load
  - can be made on row load, so that data can be set at row level, rather than at component level

## complexities (difficult with dynamic generation of the graphs)

- whether some extra buttons to be placed inside a graph component
  - which will create a new flow
    - lapps dasboard has view all in donut chart which opens a table view
- interacting with table should show a different plotting on the graph
- custom tooltip

# config

- lapps config
  - token will be fetched from the per project auth api which is specific to parent app project
  - pass the token in every subsequent call and use the new token on every call that to be used for next call
  - filters (with only values) and aggregation will be passed in parent config
  - idea is all library will only create generate token api and rest all remains the same
  - the label mapping will be passed in the config
    - coz the ESS data will have attribute names in non human readable format
  - no interacting graphs
  - for future add dynamic widgets and save them in db functionality to be there

## current task to be done next sprint (23rd sept 24 )

- take config (with filter, agregations, label mappings) and render the widgets
- retry auth token
- map labels for ESS attributes
- Need discussion
  - finalize config schema
  - get conclusion on using of the backend

# POC demo 17th sept 24

## TODO

- token and API calls
- donut labels should not be some series
- label mappings
- make the tabs work

## doubts 15 sept 24

- the input should be JSON or JS?
- how the icons will be inserted
