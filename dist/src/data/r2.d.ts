export declare const r2: {
  tabs: (
    | {
        aggr: {
          data: {
            label: string;
            value: (
              | {
                  label: string;
                  hits: {
                    aName: string;
                    aId: string;
                  }[];
                  value: number;
                }
              | {
                  label: string;
                  hits: {
                    aName: null;
                    aId: string;
                  }[];
                  value: number;
                }
            )[];
          }[];
          errors: {};
          success: boolean;
          status: string;
        }[];
      }
    | {
        aggr: {
          data: (
            | {
                aId: string;
                status: string;
                hits: {
                  aName: string;
                  aId: string;
                }[];
              }
            | {
                aId: string;
                status: string;
                hits: {
                  aName: null;
                  aId: string;
                }[];
              }
          )[];
          errors: {};
          success: boolean;
          status: string;
        }[];
      }
  )[];
}[];
