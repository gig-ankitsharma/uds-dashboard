export declare const r1: (
  | {
      aggr: {
        data: {
          value: number;
        }[];
        errors: {};
        success: boolean;
        status: string;
      }[];
    }
  | {
      aggr: (
        | {
            data: {
              label: string;
              value: number;
            }[];
            errors: {};
            success: boolean;
            status: string;
          }
        | {
            data: {
              label: string;
              value: {
                label: string;
                value: number;
              }[];
            }[];
            errors: {};
            success: boolean;
            status: string;
          }
        | {
            data: never[];
            errors?: undefined;
            success?: undefined;
            status?: undefined;
          }
      )[];
    }
  | {
      aggr: {
        RequestStatus: {
          value: {
            label: string;
            value: number;
          }[];
          ErrorReason: {
            value: {
              label: string;
              value: {
                label: string;
                value: number;
              }[];
            }[];
          };
        };
      }[];
    }
)[];
