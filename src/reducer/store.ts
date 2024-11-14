import { configureStore } from "@reduxjs/toolkit";
import { rowReducer } from "./rows.slice";
import { configReducer } from "./config.slice";

export const store = configureStore({
  reducer: {
    rows: rowReducer,
    config: configReducer,
  },
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type ROOT_STORE_TYPE = ReturnType<typeof store.getState>;
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type ROOT_STORE_DISPATCH_TYPE = typeof store.dispatch;
