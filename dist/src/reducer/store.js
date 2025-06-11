import { configureStore } from "@reduxjs/toolkit";
import { gridReducer } from "./rows.slice";
import { configReducer } from "./config.slice";
import listenerMiddleware from "./listener";
export const store = configureStore({
    reducer: {
        grid: gridReducer,
        config: configReducer,
    },
    // TODO: fix the below error
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().prepend(listenerMiddleware.middleware),
});
