import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** UTC while the server renders, then undefined, which means the visitor's own time zone. */
export const useTimeZone = () => useSyncExternalStore(subscribe, () => undefined, () => "UTC");
