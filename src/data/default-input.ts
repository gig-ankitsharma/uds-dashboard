export const inputConfig = [
  // stat cards and request summary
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
              func: "cardinality",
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
        ],
      },
      {
        type: "basic-donut",
        title: "Request Summary",
        icon: "DataUsage",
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
                id: 1,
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
        icon: "TrendingUp",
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
                  funcMeta: {
                    size: 15,
                  },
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
                  funcMeta: {
                    size: 15,
                  },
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
  // Requests Trend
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
                  field: "RequestStartTime",
                  func: "date_histogram",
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
                  field: "RequestStartTime",
                  func: "date_histogram",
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
                  field: "RequestStartTime",
                  func: "date_histogram",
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
  // Error details per Lapp
  {
    type: "basic-row",
    cols: [
      {
        type: "basic-donut",
        title: "Error Details per lapp",
        icon: "PieChartOutline",
        mappings: [
          {
            key: "SystemError",
            value: "System Error",
            color: "#FEA4AD",
          },
          {
            key: "CodeError",
            value: "Code Error",
            color: "#F5D351",
          },
          {
            key: "MemoryError",
            value: "Memory Error",
            color: "#EA915F",
          },
          {
            key: "InvalidInvocation",
            value: "Invalid Invocation",
            color: "#F87171",
          },
          {
            key: "TimedOut",
            value: "Timed Out",
            color: "#FFAD66",
          },
          {
            key: "InternalLambdaError",
            value: "Internal Lapp Error",
            color: "#A8A29F",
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
          legendSize: "small",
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
        options: {
          filter: {
            enable: true,
            attr: "ErrorReason",
            mappings: {
              SystemError: "System Error",
              CodeError: "Code Error",
              MemoryError: "Memory Error",
              InvalidInvocation: "Invalid Invocation",
              TimedOut: "Timed Out",
              InternalLambdaError: "Internal Lapp Error",
            },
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
              field: "RequestStartTime",
              func: "date_histogram",
              subAgg: {
                field: "ErrorReason",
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
        title: "Processing Duration Trend",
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
              field: "RequestStartTime",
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
    ],
  },
];
