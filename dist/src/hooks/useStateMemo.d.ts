type TWO_ITEM_ARRAY_TYPE<T, U> = [T, U];
type CUSTOM_DISPATCH_CALLBACK_TYPE<T> = (curState: T) => T;
type COMPARATOR_CALLBACK_TYPE<T> = (prevState: T, curState: T) => boolean;
export declare const useStateMemo: <T>(
  value: T,
  comparator: COMPARATOR_CALLBACK_TYPE<T>,
) => TWO_ITEM_ARRAY_TYPE<
  T,
  (arg: T | CUSTOM_DISPATCH_CALLBACK_TYPE<T>) => void
>;
export {};
