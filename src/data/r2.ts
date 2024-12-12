// tab column widget
const nestedTab1_data = [
  {
    aggr: [
      {
        FunctionName: {
          value: [
            {
              label: "da_36892_35dce427",
              value: 40,
            },
            {
              label: "da_35361_055f42d9",
              value: 17,
            },
            {
              label: "da_35361_1819b28e",
              value: 75,
            },
            {
              label: "da_36308_be8db126",
              value: 23,
            },
            {
              label: "da_36773_55612cc2",
              value: 9,
            },
          ],
          RequestStatus: {
            value: [
              {
                label: "da_36892_35dce427",
                value: [
                  {
                    label: "Error",
                    value: 7,
                  },
                  {
                    label: "Success",
                    value: 10,
                  },
                ],
              },
              {
                label: "da_35361_055f42d9",
                value: [{ label: "Success", value: 33 }],
              },
              {
                label: "da_35361_1819b28e",
                value: [
                  {
                    label: "Error",
                    value: 52,
                  },
                  {
                    label: "Success",
                    value: 15,
                  },
                ],
              },
              {
                label: "da_36308_be8db126",
                value: [{ label: "Success", value: 56 }],
              },
              {
                label: "da_36773_55612cc2",
                value: [{ label: "Success", value: 86 }],
              },
            ],
          },
        },
      },
    ],
  },
];

const actualData_tab_1 = [
  {
    data: [
      {
        label: "da_36272_c73a4737",
        value: [
          {
            label: "Error",
            value: 7,
          },
          {
            label: "Success",
            value: 10,
          },
        ],
      },
      {
        label: "da_35926_7c431089",
        value: [
          {
            label: "Error",
            value: 5,
          },
          {
            label: "Success",
            value: 8,
          },
        ],
      },
      {
        label: "da_35466_6032c105",
        value: [
          {
            label: "Error",
            value: 3,
          },
          {
            label: "Success",
            value: 14,
          },
        ],
      },
      {
        label: "da_34601_2b73a73c",
        value: [
          {
            label: "Error",
            value: 4,
          },
          {
            label: "Success",
            value: 7,
          },
        ],
      },
    ],
  },
  {
    data: [
      {
        label: "da_35361_28167fa7",
        value: [
          { label: "Error", value: 0 },
          { label: "Success", value: 0 },
        ],
      },
      {
        label: "da_35361_281678a7",
        value: [
          { label: "Error", value: 10 },
          { label: "Success", value: 2 },
        ],
      },
      {
        label: "da_35361_28137fa7",
        value: [
          { label: "Error", value: 1 },
          { label: "Success", value: 0 },
        ],
      },
      {
        label: "da_35361_28127fa7",
        value: [
          { label: "Error", value: 0 },
          { label: "Success", value: 1 },
        ],
      },
      {
        label: "da_35361_28177fa7",
        value: [
          { label: "Error", value: 0 },
          { label: "Success", value: 0 },
        ],
      },
    ],
    errors: {},
    success: true,
    status: "SUCCESS",
  },
  {
    data: [
      { label: "da_35361_e00e6c0c", value: [{ label: "Success", value: 38 }] },
      {
        label: "da_35361_f88a52c8",
        value: [
          { label: "Error", value: 17 },
          { label: "Success", value: 16 },
        ],
      },
      { label: "da_35361_db59a4cc", value: [{ label: "Error", value: 15 }] },
      { label: "da_35361_619bc9ab", value: [{ label: "Success", value: 3 }] },
      { label: "da_35361_87cab99a", value: [{ label: "Error", value: 3 }] },
      { label: "da_35361_d9a30727", value: [{ label: "Success", value: 3 }] },
      { label: "da_35361_156b3570", value: [{ label: "Error", value: 2 }] },
      {
        label: "da_35361_28167fa7",
        value: [
          { label: "Error", value: 1 },
          { label: "Success", value: 1 },
        ],
      },
      { label: "da_35361_2e60667a", value: [{ label: "Success", value: 2 }] },
      { label: "da_35361_35eb9a60", value: [{ label: "Success", value: 2 }] },
      { label: "da_35361_8a8267db", value: [{ label: "Success", value: 2 }] },
      { label: "da_35361_c3d7ea50", value: [{ label: "Success", value: 2 }] },
      { label: "da_35361_055f42d9", value: [{ label: "Success", value: 1 }] },
      { label: "da_35361_c0f6c535", value: [{ label: "Success", value: 1 }] },
      { label: "da_35361_ef4bc75b", value: [{ label: "Success", value: 1 }] },
    ],
    errors: {},
    success: true,
    status: "SUCCESS",
  },
];

const actualData_tab_2 = [
  {
    data: [
      {
        FunctionName:
          "da_36272_c73a4737da_36272_c73a4737da_36272_c73a4737da_36272_c73a4737da_36272_c73a4737da_36272_c73a4737da_36272_c73a4737",
        RequestStatus:
          "InvalidInvocationInvalidInvocationInvalidInvocationInvalidInvocationInvalidInvocationInvalidInvocation",
        value: 6,
      },
      {
        FunctionName: "da_35926_7c431089",
        RequestStatus: "Error",
        value: 5,
      },
      {
        FunctionName: "da_35466_6032c105",
        RequestStatus: "Error",
        value: 3,
      },
      {
        FunctionName: "da_35361_49fcb46d",
        RequestStatus: "Success",
        value: 2,
      },
    ],
    errors: {},
    success: true,
    status: "SUCCESS",
  },
];

export const r2 = [
  {
    tabs: [
      {
        aggr: [
          {
            ...actualData_tab_1[1],
          },
        ],
      },
      {
        aggr: [
          {
            ...actualData_tab_2[0],
          },
        ],
      },
    ],
  },
];
