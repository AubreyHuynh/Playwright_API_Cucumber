export type QueryParamValue = string | number | boolean | undefined;
export type QueryParams = Record<string, QueryParamValue>;

export interface QueryParamBuildOptions {
  resolveValue?: (name: string) => QueryParamValue;
}
