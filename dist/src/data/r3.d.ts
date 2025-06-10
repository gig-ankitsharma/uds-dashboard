export declare const r3: (
  | {
      aggr: {
        ErrorReason: {
          value: {
            label: string;
            value: number;
          }[];
        };
      }[];
      data?: undefined;
      errors?: undefined;
      success?: undefined;
      status?: undefined;
    }
  | {
      aggr: {
        data: {
          FunctionName: string;
          ErrorReason: string;
          value: number;
        }[];
        errors: {};
        success: boolean;
        status: string;
      }[];
      data?: undefined;
      errors?: undefined;
      success?: undefined;
      status?: undefined;
    }
  | {
      data: {
        FunctionName: string;
        ErrorReason: string;
        value: number;
      }[];
      errors: {};
      success: boolean;
      status: string;
      aggr?: undefined;
    }
)[];
