import React from "react";
import { FilterComponent } from "../SearchFilters/types";

export interface SortState<K extends string = string> {
  columnId: K;
  direction: "asc" | "desc";
}

export interface BaseColumn<R extends TableData> {
  id: keyof R & string;
  name: string;
}

export interface DisplayColumn<R extends TableData> extends BaseColumn<R> {
  value?: (r: R) => R[keyof R];
  CellComponent?: React.FC<CellComponentProps<R, keyof R>>;
  FilterComponent?: FilterComponent;
}

export interface ColumnConfig<R extends TableData> extends DisplayColumn<R> {
  sort?: (a: R[keyof R], b: R[keyof R]) => number;
  onSort?: ({ columnId, direction }: SortState) => void;
}

export interface ActionConfig<R extends TableData> {
  id: string;
  name: string;
  value?: (r: R) => R[keyof R];
  onClick?: (r: R) => void;
  CellComponent?: React.FC<CellComponentProps<R, keyof R>>;
}

export type CellComponentProps<R extends TableData, K extends keyof R> = {
  row: R;
  value: R[K];
};

export type TableData = object;
