import { queryOptions } from "@tanstack/react-query";
import { getStore } from "./store.functions";
export const storeQuery = queryOptions({
  queryKey: ["jove-store"],
  queryFn: () => getStore(),
  staleTime: 30_000,
});
