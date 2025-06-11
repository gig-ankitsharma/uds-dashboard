const lappsDonutRequestSummaryInput = {
    type: "basic-donut",
    title: "Request Summary",
    icon: "DataUsage",
    mappings: [
        {
            key: "SUCCESS",
            value: "Success",
            color: "#189F3F",
        },
        {
            key: "ERROR",
            value: "Error",
            color: "#DE323B",
        },
        {
            endpoint: "/v1/es/dashboard/chart",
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
        label: "Total Requests",
        legendSize: "med",
    },
    span: 2,
};
const udsDonutRequestSummaryInput = {
    type: "basic-donut",
    title: "Request Summary",
    icon: "DataUsage",
    mappings: [
        {
            key: "SUCCESS",
            value: "Success",
            color: "#189F3F",
        },
        {
            key: "ERROR",
            value: "Error",
            color: "#DE323B",
        },
        {
            key: "FAILED",
            value: "Failed",
            color: "#F5D351",
        },
        {
            key: "SKIPPED",
            value: "Skipped",
            color: "#EA915F",
        },
        {
            key: "PARTIAL_ERROR",
            value: "Partial Error",
            color: "#F87171",
        },
        {
            key: "IN_PROGRESS",
            value: "In Progress",
            color: "#FFAD66",
        },
        {
            key: "INVALID",
            value: "Invalid",
            color: "#A8A29F",
        },
    ],
    aggr: [
        {
            endpoint: "/v1/es/dashboard/chart",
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
        label: "Total Requests",
        legendSize: "med",
    },
    span: 2,
};
export const inputConfig = [
    // stat cards and request summary
    {
        cols: [
            {
                type: "stat-card",
                mappings: [
                    {
                        key: "1",
                        value: "Success",
                        color: "#189F3F",
                        helpText: "total successful requests",
                    },
                    {
                        key: "2",
                        value: "Error",
                        color: "#DE323B",
                        icon: "AccessTime",
                    },
                    {
                        key: "3",
                        value: "Error",
                        icon: "AccessibilityNew",
                    },
                    {
                        key: "4",
                        value: "Error",
                        icon: "Balcony",
                    },
                ],
                aggr: [
                    {
                        endpoint: "/v1/es/dashboard/tabular",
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
                    {
                        endpoint: "/v1/es/dashboard/tabular",
                        aggr: {
                            func: "cardinality",
                            field: "RequestStatus",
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
                        aggr: {
                            func: "cardinality",
                            field: "RequestStatus",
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
            Object.assign({}, udsDonutRequestSummaryInput),
        ],
    },
    // tabs
    {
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
                        icon: "TableChart",
                        aggr: [
                            {
                                endpoint: "/v1/es/dashboard/tabular",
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
                        options: {
                            filter: {
                                enable: true,
                                attr: "status",
                                mappings: {
                                    ERROR: "Success",
                                    PARTIAL_ERROR: "Partial Error",
                                    FAILED: "Failed",
                                    SUCCESS: "Success",
                                    INVALID: "Invalid",
                                    SKIPPED: "Skipped",
                                    IN_PROGRESS: "In Progress",
                                },
                            },
                            sortAttr: "value",
                        },
                    },
                ],
            },
        ],
    },
    // Requests Trend
    {
        cols: [
            {
                title: "Request Trends",
                icon: "TrendingUp",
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
                icon: "TableChart",
                aggr: [
                    {
                        endpoint: "/v1/es/dashboard/tabular",
                        aggr: {
                            field: "FunctionName",
                            subAgg: {
                                field: "ErrorReason",
                            },
                        },
                        mockFilters: [
                            {
                                name: "r3",
                                id: 4,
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
                    },
                    sortAttr: "value",
                },
            },
        ],
    },
    // Error details trends
    {
        cols: [
            {
                title: "Error Details Trends",
                type: "basic-histo",
                icon: "TrendingUp",
                mappings: [
                    {
                        key: "ERROR",
                        value: "Error",
                        color: "#DE323B",
                    },
                    {
                        key: "FAILED",
                        value: "Failed",
                        color: "#F5D351",
                    },
                    {
                        key: "PARTIAL_ERROR",
                        value: "Partial Error",
                        color: "#F87171",
                    },
                    {
                        key: "INVALID",
                        value: "Invalid",
                        color: "#A8A29F",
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
                        mockFilters: [
                            {
                                name: "r5",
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
                    isDateHistogram: true,
                },
            },
        ],
    },
    // Execution Duration trend
    {
        cols: [
            {
                title: "Average Processing Duration Trend",
                type: "basic-histo",
                icon: "TrendingUp",
                aggr: [
                    {
                        endpoint: "/v1/es/dashboard/chart",
                        aggr: {
                            field: "RequestStartTime",
                            func: "date_histogram",
                            subAgg: {
                                field: "ExecutionDurationInMilliSec",
                                func: "avg",
                            },
                        },
                        mockFilters: [
                            {
                                name: "r6",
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
                        ],
                    },
                ],
                options: {
                    isDateHistogram: true,
                },
            },
        ],
    },
    // bar chart without tab
    {
        cols: [
            {
                type: "basic-bars",
                title: "Top 15 Lapps Execution",
                icon: "DataUsage",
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
                                name: "r7",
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
                        ],
                    },
                ],
            },
        ],
    },
];
