export const inputConfig = [
  {
    type: "basic-row",
    cols: [
      {
        type: "stat-card",
        aggr: [
          {
            endpoint: "/v1/es/dashboard/tabular",
            isFlatData: true,
            aggr: {
              field: "FunctionName",
            },
            mockFilters: [
              {
                name: "r1",
                id: 0,
                key: "Client",
                value: "System",
                operator: "EQUAL",
              },
            ],
            filters: [
              {
                key: "Client",
                value: "System",
                operator: "EQUAL",
              },
              {
                key: "Stage",
                value: "Closed",
                operator: "EQUAL",
              },
            ],
          },
          {
            endpoint: "/v1/es/dashboard/tabular",
            isFlatData: true,
            aggr: {
              field: "Environment",
              subAgg: {
                field: "FunctionName",
              },
            },
            mockFilters: [
              {
                name: "r1",
                id: 0,
                key: "Client",
                value: "System",
                operator: "EQUAL",
              },
            ],
            filters: [
              {
                key: "Client",
                value: "System",
                operator: "EQUAL",
              },
              {
                key: "Stage",
                value: "Closed",
                operator: "EQUAL",
              },
            ],
          },
        ],
      },
      {
        type: "basic-donut",
        title: "Request Summary",
        icon: "donut",
        mappings: [
          {
            key: "Success",
            color: "#189F3F",
          },
          {
            key: "Error",
            color: "#DE323B",
          },
        ],
        aggr: [
          {
            endpoint: "/v1/es/dashboard/chart",
            isFlatData: true,
            aggr: {
              field: "RequestStatus",
            },
            mockFilters: [
              {
                name: "r1",
                id: 2,
                key: "Client",
                value: "System",
                operator: "EQUAL",
              },
              {
                name: "r1",
                id: 3,
                key: "Client",
                value: "System",
                operator: "EQUAL",
              },
            ],
            filters: [
              {
                key: "Client",
                value: "System",
                operator: "EQUAL",
              },
              {
                key: "Stage",
                value: "Closed",
                operator: "EQUAL",
              },
            ],
          },
          {
            endpoint: "/v1/es/dashboard/chart",
            isFlatData: true,
            aggr: {
              field: "RequestStatus",
              subAgg: {
                field: "ErrorReason",
              },
            },
            mockFilters: [
              {
                name: "r1",
                id: 2,
                key: "Client",
                value: "System",
                operator: "EQUAL",
              },
              {
                name: "r1",
                id: 3,
                key: "Client",
                value: "System",
                operator: "EQUAL",
              },
            ],
            filters: [
              {
                key: "Client",
                value: "System",
                operator: "EQUAL",
              },
              {
                key: "Stage",
                value: "Closed",
                operator: "EQUAL",
              },
              {
                key: "RequestStatus",
                value: "Error",
                operator: "EQUAL",
              },
            ],
          },
        ],
        options: {
          label: "Total Requests",
        },
        span: 2,
      },
    ],
  },
  // tabs
  {
    type: "basic-row",
    cols: [
      {
        title: "Top 15 Lapps Execution",
        icon: "trend",
        tabs: [
          {
            type: "basic-bars",
            icon: "BarChart",
            isActive: true,
            mappings: [
              {
                key: "Success",
                color: "#189F3F",
              },
              {
                key: "Error",
                color: "#DE323B",
              },
            ],
            aggr: [
              {
                endpoint: "/v1/es/dashboard/chart",
                isFlatData: true,
                aggr: {
                  field: "FunctionName",
                  subAgg: {
                    field: "RequestStatus",
                  },
                },
                mockFilters: [
                  {
                    name: "r2",
                    id: 0,
                    tabId: 0,
                    isTab: true,
                  },
                ],
                filters: [
                  {
                    key: "Client",
                    value: "System",
                    operator: "EQUAL",
                  },
                  {
                    key: "Stage",
                    value: "Closed",
                    operator: "EQUAL",
                  },
                ],
              },
            ],
          },
          {
            type: "basic-table",
            icon: "TableRestaurant",
            aggr: [
              {
                endpoint: "/v1/es/dashboard/tabular",
                isFlatData: true,
                aggr: {
                  field: "FunctionName",
                  subAgg: {
                    field: "RequestStatus",
                  },
                },
                mockFilters: [
                  {
                    name: "r2",
                    id: 0,
                    tabId: 1,
                    isTab: true,
                  },
                ],
                filters: [
                  {
                    key: "Client",
                    value: "System",
                    operator: "EQUAL",
                  },
                  {
                    key: "Stage",
                    value: "Closed",
                    operator: "EQUAL",
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
  {
    type: "basic-row",
    cols: [
      {
        type: "basic-donut",
        title: "Error Details per lapp",
        icon: "pieOutline",
        mappings: [
          {
            key: "SystemError",
            value: "System Error",
            color: "#1F70B5",
          },
          {
            key: "CodeError",
            value: "Code Error",
            color: "#379FE7",
          },
          {
            key: "MemoryError",
            value: "Memory Error",
            color: "#DE323B",
          },
          {
            key: "NetworkError",
            value: "Network Error",
            color: "#90ECD3",
          },
          {
            key: "InvalidInvocation",
            value: "Invalid Invocation",
            color: "#E5A893",
          },
          {
            key: "OtherError",
            value: "Other Error",
            color: "#62D1D2",
          },
        ],
        aggr: [
          {
            endpoint: "/v1/es/dashboard/chart",
            aggr: {
              field: "ErrorReason",
            },
            mockFilters: [
              {
                name: "r3",
                id: 0,
              },
            ],
            filters: [
              {
                key: "Client",
                value: "System",
                operator: "EQUAL",
              },
              {
                key: "Stage",
                value: "Closed",
                operator: "EQUAL",
              },
              {
                key: "RequestStatus",
                value: "Error",
                operator: "EQUAL",
              },
            ],
          },
        ],
        options: {
          label: "Errors",
        },
      },
      {
        type: "basic-table",
        title: "Error Details per lapp",
        aggr: [
          {
            endpoint: "/v1/es/dashboard/tabular",
            isFlatData: true,
            aggr: {
              field: "FunctionName",
              subAgg: {
                field: "ErrorReason",
              },
            },
            mockFilters: [
              {
                name: "r3",
                id: 2,
              },
            ],
            filters: [
              {
                key: "Client",
                value: "System",
                operator: "EQUAL",
              },
              {
                key: "Stage",
                value: "Closed",
                operator: "EQUAL",
              },
              {
                key: "RequestStatus",
                value: "Error",
                operator: "EQUAL",
              },
            ],
          },
        ],
        mappings: [
          {
            key: "FunctionName",
            value: "Function Name",
          },
          {
            key: "ErrorReason",
            value: "Error Reason",
          },
          {
            key: "value",
            value: "Value",
          },
        ],
        options: {
          filter: {
            enable: true,
            attr: "ErrorReason",
          },
          search: {
            enable: true,
            attr: "FunctionName",
          },
          sortAttr: "value",
        },
      },
    ],
  },
  // histogram widget config
  {
    type: "basic-row",
    cols: [
      {
        title: "Request Trends",
        icon: "trend",
        tabs: [
          {
            type: "basic-histo",
            value: "All",
            isActive: true,
            mappings: [
              {
                key: "Success",
                value: "Success",
                color: "#189F3F",
              },
              {
                key: "Error",
                value: "Error",
                color: "#DE323B",
              },
            ],
            aggr: [
              {
                endpoint: "/v1/es/dashboard/chart",
                aggr: {
                  field: "@timestamp",
                  func: "date_histogram",
                  // funcMeta: {
                  //   interval: "1h",
                  // },
                  subAgg: {
                    field: "RequestStatus",
                  },
                },
                isFlatData: true,
                mockFilters: [
                  {
                    name: "r4",
                    id: 0,
                    tabId: 0,
                    isTab: true,
                  },
                ],
                filters: [
                  {
                    key: "Client",
                    value: "System",
                    operator: "EQUAL",
                  },
                  {
                    key: "Stage",
                    value: "Closed",
                    operator: "EQUAL",
                  },
                ],
              },
            ],
            options: {
              isDateHistogram: true,
            },
          },
          {
            type: "basic-histo",
            value: "Success",
            mappings: [
              {
                key: "Success",
                color: "#189F3F",
              },
            ],
            aggr: [
              {
                endpoint: "/v1/es/dashboard/chart",
                aggr: {
                  field: "@timestamp",
                  func: "date_histogram",
                  // funcMeta: {
                  //   interval: "1h",
                  // },
                  subAgg: {
                    field: "RequestStatus",
                  },
                },
                isFlatData: true,
                mockFilters: [
                  {
                    name: "r4",
                    id: 0,
                    tabId: 1,
                    isTab: true,
                  },
                ],
                filters: [
                  {
                    key: "Client",
                    value: "System",
                    operator: "EQUAL",
                  },
                  {
                    key: "Stage",
                    value: "Closed",
                    operator: "EQUAL",
                  },
                  {
                    key: "RequestStatus",
                    value: "Success",
                    operator: "EQUAL",
                  },
                ],
              },
            ],
            options: {
              isDateHistogram: true,
            },
          },
          {
            type: "basic-histo",
            value: "Errors",
            mappings: [
              {
                key: "Error",
                color: "#DE323B",
              },
            ],
            aggr: [
              {
                endpoint: "/v1/es/dashboard/chart",
                aggr: {
                  field: "@timestamp",
                  func: "date_histogram",
                  // funcMeta: {
                  //   interval: "1h",
                  // },
                  subAgg: {
                    field: "RequestStatus",
                  },
                },
                isFlatData: true,
                mockFilters: [
                  {
                    name: "r4",
                    id: 0,
                    tabId: 2,
                    isTab: true,
                  },
                ],
                filters: [
                  {
                    key: "Client",
                    value: "System",
                    operator: "EQUAL",
                  },
                  {
                    key: "Stage",
                    value: "Closed",
                    operator: "EQUAL",
                  },
                  {
                    key: "RequestStatus",
                    value: "Error",
                    operator: "EQUAL",
                  },
                ],
              },
            ],
            options: {
              isDateHistogram: true,
            },
          },
        ],
      },
    ],
  },
  // Error details trends
  {
    type: "basic-row",
    cols: [
      {
        title: "Error Details Trends",
        type: "basic-histo",
        icon: "trend",
        mappings: [
          {
            key: "SystemError",
            value: "System Error",
            color: "#1F70B5",
          },
          {
            key: "CodeError",
            value: "Code Error",
            color: "#379FE7",
          },
          {
            key: "MemoryError",
            value: "Memory Error",
            color: "#DE323B",
          },
          {
            key: "InvalidInvocation",
            value: "Invalid Invocation",
            color: "#E5A893",
          },
          {
            key: "TimedOut",
            value: "Timed Out",
            // color: "#E5A893",
          },
          {
            key: "InternalLambdaError",
            value: "Internal Lapp Error",
            // color: "#E5A893",
          },
        ],
        aggr: [
          {
            endpoint: "/v1/es/dashboard/chart",
            aggr: {
              field: "@timestamp",
              func: "date_histogram",
              subAgg: {
                field: "ErrorReason",
              },
            },
            isFlatData: true,
            mockFilters: [
              {
                name: "r5",
                id: 0,
                tabId: 0,
                isTab: true,
              },
            ],
            filters: [
              {
                key: "Client",
                value: "System",
                operator: "EQUAL",
              },
              {
                key: "Stage",
                value: "Closed",
                operator: "EQUAL",
              },
              {
                key: "RequestStatus",
                value: "Error",
                operator: "EQUAL",
              },
            ],
          },
        ],
        options: {
          isDateHistogram: true,
        },
      },
    ],
  },
  // Execution Duration trend
  {
    type: "basic-row",
    cols: [
      {
        title: "Execution Duration Trend",
        type: "basic-histo",
        icon: "trend",
        mappings: [
          {
            key: "ExecutionDurationInMilliSec",
            value: "Processing Duration",
            color: "#1F70B5",
          },
        ],
        aggr: [
          {
            endpoint: "/v1/es/dashboard/chart",
            aggr: {
              field: "@timestamp",
              func: "date_histogram",
              // funcMeta: {
              //   interval: "1h",
              // },
              subAgg: {
                field: "ExecutionDurationInMilliSec",
                func: "avg",
              },
            },
            isFlatData: true,
            mockFilters: [
              {
                name: "r6",
                id: 0,
                tabId: 0,
                isTab: true,
              },
            ],
            filters: [
              {
                key: "Client",
                value: "System",
                operator: "EQUAL",
              },
              {
                key: "Stage",
                value: "Closed",
                operator: "EQUAL",
              },
            ],
          },
        ],
        options: {
          isDateHistogram: true,
        },
      },
    ],
  },
];
