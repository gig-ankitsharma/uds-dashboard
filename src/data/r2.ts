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

const actualData = [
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
        label: "da_36892_35dce427",
        value: [{ label: "Success", value: 50591 }],
      },
      {
        label: "da_35361_055f42d9",
        value: [{ label: "Success", value: 10976 }],
      },
      {
        label: "da_35361_1819b28e",
        value: [{ label: "Success", value: 10944 }],
      },
      {
        label: "da_36773_55612cc2",
        value: [{ label: "Success", value: 2791 }],
      },
      {
        label: "da_34512_93b1d5b7",
        value: [{ label: "Success", value: 1287 }],
      },
      { label: "da_35768_8937c8ef", value: [{ label: "Success", value: 561 }] },
      { label: "da_34476_d2ddd127", value: [{ label: "Success", value: 518 }] },
      { label: "da_36773_b96fcaa4", value: [{ label: "Success", value: 353 }] },
      { label: "da_37212_c28f04dd", value: [{ label: "Success", value: 312 }] },
      { label: "da_36108_315cd747", value: [{ label: "Success", value: 164 }] },
      { label: "da_37321_7790f7d4", value: [{ label: "Success", value: 82 }] },
      { label: "da_35537_ff43f487", value: [{ label: "Success", value: 73 }] },
      { label: "da_37868_93b1d5b7", value: [{ label: "Success", value: 68 }] },
      { label: "da_36773_00c5fe41", value: [{ label: "Success", value: 51 }] },
      { label: "da_34387_a5016da0", value: [{ label: "Success", value: 31 }] },
      { label: "da_36892_640e05d4", value: [{ label: "Success", value: 24 }] },
      { label: "da_35361_e00e6c0c", value: [{ label: "Success", value: 19 }] },
      { label: "da_35768_ceb68925", value: [{ label: "Success", value: 15 }] },
      { label: "da_36108_17e2daef", value: [{ label: "Success", value: 13 }] },
      { label: "da_37239_0c52649d", value: [{ label: "Success", value: 13 }] },
      { label: "da_35361_db59a4cc", value: [{ label: "Error", value: 10 }] },
      { label: "da_36953_556b1fef", value: [{ label: "Success", value: 10 }] },
      { label: "da_37239_cd017f0f", value: [{ label: "Success", value: 7 }] },
      {
        label: "da_35361_f88a52c8",
        value: [
          { label: "Error", value: 3 },
          { label: "Success", value: 3 },
        ],
      },
      { label: "da_34491_402286d7", value: [{ label: "Success", value: 4 }] },
      { label: "da_35361_cfad34a7", value: [{ label: "Success", value: 4 }] },
      { label: "da_35361_619bc9ab", value: [{ label: "Success", value: 3 }] },
      { label: "da_35361_d9a30727", value: [{ label: "Success", value: 3 }] },
      { label: "da_34387_2b046483", value: [{ label: "Success", value: 2 }] },
      { label: "da_34387_337ca1dc", value: [{ label: "Success", value: 2 }] },
      { label: "da_34468_05da26de", value: [{ label: "Success", value: 2 }] },
      { label: "da_35361_156b3570", value: [{ label: "Error", value: 2 }] },
      { label: "da_35361_87cab99a", value: [{ label: "Error", value: 2 }] },
      { label: "da_35926_434e55f2", value: [{ label: "Success", value: 2 }] },
      { label: "da_9695_dec162bc", value: [{ label: "Success", value: 2 }] },
      { label: "da_34387_dbdb4820", value: [{ label: "Success", value: 1 }] },
      { label: "da_35361_ef4bc75b", value: [{ label: "Success", value: 1 }] },
      { label: "da_36095_22ad710a", value: [{ label: "Success", value: 1 }] },
      { label: "da_9695_d29f1845", value: [{ label: "Success", value: 1 }] },
    ],
    errors: {},
    success: true,
    status: "SUCCESS",
  },
  // top 15 lapps - 2 lapps messing up colors - chart
  {
    data: [
      {
        label: "da_35361_28167fa7",
        value: [
          { label: "Error", value: 1 },
          { label: "Success", value: 1 },
        ],
      },
      { label: "da_35361_35eb9a60", value: [{ label: "Success", value: 2 }] },
    ],
    errors: {},
    success: true,
    status: "SUCCESS",
  },
  // top 15 lapps - 2 lapps messing up colors - tabular
  {
    data: [
      { FunctionName: "da_35361_28167fa7", RequestStatus: "Error", value: 1 },
      { FunctionName: "da_35361_28167fa7", RequestStatus: "Success", value: 1 },
      { FunctionName: "da_35361_35eb9a60", RequestStatus: "Success", value: 2 },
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
            ...actualData[3],
          },
        ],
      },
      {
        aggr: [
          {
            ...actualData[0],
          },
        ],
      },
    ],
  },
];
