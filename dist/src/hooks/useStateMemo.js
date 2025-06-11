import { useEffect, useRef, useState } from "react";
function isCustomDispatchCb(arg) {
    return typeof arg === "function";
}
export const useStateMemo = function (value, comparator) {
    const prevStateRef = useRef(value);
    const [state, dispatch] = useState(value);
    function customDispatch(arg) {
        if (isCustomDispatchCb(arg)) {
            const newVal = arg(state);
            if (comparator(prevStateRef.current, newVal)) {
                dispatch(newVal);
            }
        }
        else {
            const newVal = arg;
            if (comparator(prevStateRef.current, newVal)) {
                dispatch(newVal);
            }
        }
    }
    useEffect(() => {
        prevStateRef.current = state;
    }, [state]);
    return [state, customDispatch];
};
