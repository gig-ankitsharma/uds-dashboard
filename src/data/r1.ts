export const r1 = [
  // stat cards 1, 2, and 3
  {
    aggr: [
      {
        data: [
          {
            FunctionName: "da_36892_35dce427",
            value: 50578,
          },
          {
            FunctionName: "da_35361_055f42d9",
            value: 10976,
          },
          {
            FunctionName: "da_35361_1819b28e",
            value: 10944,
          },
          {
            FunctionName: "da_36773_55612cc2",
            value: 1388,
          },
          {
            FunctionName: "da_35027_e37f17b6",
            value: 595,
          },
          {
            FunctionName: "da_35027_e37f17b6",
            value: 229,
          },
          {
            FunctionName: "da_34512_93b1d5b7",
            value: 801,
          },
        ],
      },
      {
        data: [
          {
            Environment: "Live",
            value: 50578,
          },
          {
            Environment: "Test",
            value: 10976,
          },
        ],
      },
    ],
  },
  // bar - no data
  {
    aggr: [
      {
        FunctionName: {
          value: [],
        },
      },
      {
        Environment: {
          value: [],
        },
      },
    ],
  },
  // bar - recursive aggr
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

const actualApiData = [
  {
    aggr: [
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
                value: 20,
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
    ],
  },
  {
    aggr: [
      {
        data: [
          {
            label: "Success",
            value: 2072,
          },
          {
            label: "Error",
            value: 1000,
          },
          {
            label: "Queued",
            value: 628,
          },
          {
            label: "Scheduled",
            value: 639,
          },
          {
            label: "Deferred",
            value: 180,
          },
          {
            label: "Awaiting",
            value: 746,
          },
        ],
      },
    ],
  },
];
