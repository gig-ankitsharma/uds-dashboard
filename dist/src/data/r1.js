const statCardData = [
    {
        data: [
            {
                value: 3,
            },
        ],
        errors: {},
        success: true,
        status: "SUCCESS",
    },
    {
        data: [
            {
                value: 1782920,
            },
        ],
        errors: {},
        success: true,
        status: "SUCCESS",
    },
    {
        data: [
            {
                value: 322,
            },
        ],
        errors: {},
        success: true,
        status: "SUCCESS",
    },
    {
        data: [
            {
                value: 2992202200,
            },
        ],
        errors: {},
        success: true,
        status: "SUCCESS",
    },
];
const donutRow1Col2Data = [
    {
        data: [
            {
                label: "Success",
                value: 3000,
            },
            {
                label: "Error",
                value: 125,
            },
        ],
        errors: {},
        success: true,
        status: "SUCCESS",
    },
    {
        data: [
            {
                label: "Error",
                value: [
                    {
                        label: "InvalidInvocation",
                        value: 20,
                    },
                    {
                        label: "SystemError",
                        value: 55,
                    },
                    {
                        label: "CodeError",
                        value: 32,
                    },
                    {
                        label: "TimedOut",
                        value: 3232,
                    },
                    {
                        label: "InternalLambdaError",
                        value: 31,
                    },
                    {
                        label: "MemoryError",
                        value: 34,
                    },
                ],
            },
        ],
        errors: {},
        success: true,
        status: "SUCCESS",
    },
    // recursive sub fields of donut tooltip
    {
        data: [
            {
                label: "Success",
                value: [],
            },
            {
                label: "Error",
                value: [
                    {
                        label: "InvalidInvocation",
                        value: 14,
                    },
                    {
                        label: "CodeError",
                        value: 3,
                    },
                ],
            },
        ],
        errors: {},
        success: true,
        status: "SUCCESS",
    },
    // dobut no data
    {
        data: [],
    },
];
const donutUdsCol2DataMissingColors = [
    {
        data: [
            { label: "SUCCESS", value: 59 },
            { label: "FAILED", value: 56 },
            { label: "ERROR", value: 21 },
            { label: "INVALID", value: 12 },
            { label: "PARTIAL_ERROR", value: 10 },
        ],
        errors: {},
        success: true,
        status: "SUCCESS",
    },
];
export const r1 = [
    // stat cards 1, 2, and 3
    {
        aggr: [
            Object.assign({}, statCardData[0]),
            Object.assign({}, statCardData[1]),
            Object.assign({}, statCardData[2]),
            Object.assign({}, statCardData[3]),
        ],
    },
    {
        aggr: [
            Object.assign({}, donutUdsCol2DataMissingColors[0]),
            Object.assign({}, donutRow1Col2Data[1]),
        ],
    },
    // donut - recursive aggr
    {
        aggr: [
            {
                RequestStatus: {
                    value: [
                        {
                            label: "Success",
                            value: 40,
                        },
                        {
                            label: "Error",
                            value: 23,
                        },
                    ],
                    ErrorReason: {
                        value: [
                            {
                                label: "Success",
                                value: [],
                            },
                            {
                                label: "Error",
                                value: [
                                    {
                                        label: "InvalidInvocation",
                                        value: 20,
                                    },
                                    {
                                        label: "CodeError",
                                        value: 3,
                                    },
                                ],
                            },
                        ],
                    },
                },
            },
        ],
    },
];
