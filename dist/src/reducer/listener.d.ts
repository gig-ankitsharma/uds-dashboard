declare const listenerMiddleware: import("@reduxjs/toolkit").ListenerMiddlewareInstance<
  {
    grid: import("./rows.slice").ROWS_SLICE_DATA_TYPE;
    config: import("./config.slice").INITIAL_STATE_TYPE;
  },
  import("redux-thunk").ThunkDispatch<
    {
      grid: import("./rows.slice").ROWS_SLICE_DATA_TYPE;
      config: import("./config.slice").INITIAL_STATE_TYPE;
    },
    unknown,
    import("redux").AnyAction
  >,
  unknown
>;
export default listenerMiddleware;
