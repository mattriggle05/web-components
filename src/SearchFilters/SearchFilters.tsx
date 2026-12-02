import React, { useId, useRef, useState } from "react";
import {
  Box,
  Divider,
  FormControl,
  IconButton,
  MenuItem,
  Select,
  Stack,
  Typography,
} from "@mui/material";
import { Add, Close } from "@mui/icons-material";
import { ActionConfig, DisplayColumn, TableData } from "../Table/types";
import { BaseFilter, Filter } from "./types";

export interface SearchFiltersProps<R extends TableData> {
  /** Columns without a FilterComponent are skipped, as Table falls back for a missing CellComponent. */
  columns: readonly (DisplayColumn<R> | ActionConfig<R>)[];
  /** Filters for columns without a row are kept as they are. */
  value: readonly Filter[];
  onChange: (next: Filter[]) => void;
}

interface FilterRow {
  key: number;
  columnId?: string;
}

const SearchFilters = <R extends TableData>({
  columns,
  value,
  onChange,
}: SearchFiltersProps<R>) => {
  const filterColumns = columns.filter(
    (c) => "FilterComponent" in c && c.FilterComponent,
  );
  const baseId = useId();
  const nextKey = useRef(0);
  const newRow = (columnId?: string): FilterRow => ({
    key: nextKey.current++,
    columnId,
  });

  // Rows hold order and unchosen rows; the filters themselves stay in `value`
  const [rows, setRows] = useState<FilterRow[]>(() =>
    [...new Set(value.map((f) => f.id))]
      .filter((id) => filterColumns.some((c) => c.id === id))
      .map((id) => newRow(id)),
  );

  const without = (columnId: string): Filter[] =>
    value.filter((f) => f.id !== columnId);

  const chooseColumn = (row: FilterRow, columnId: string) => {
    setRows((current) =>
      current.map((r) => (r.key === row.key ? { ...r, columnId } : r)),
    );
    if (row.columnId !== undefined && row.columnId !== columnId)
      onChange(without(row.columnId));
  };

  const removeRow = (row: FilterRow) => {
    setRows((current) => current.filter((r) => r.key !== row.key));
    if (row.columnId !== undefined) onChange(without(row.columnId));
  };

  const setColumnFilters = (columnId: string, next: BaseFilter[]) => {
    onChange([
      ...without(columnId),
      ...next.map((f) => ({ ...f, id: columnId })),
    ]);
  };

  return (
    <Stack divider={<Divider />} sx={{ minWidth: 560, typography: "body1" }}>
      {rows.map((row) => {
        const column = filterColumns.find((c) => c.id === row.columnId);
        const RowFilter =
          column && "FilterComponent" in column
            ? column.FilterComponent
            : undefined;
        return (
          <Stack
            key={row.key}
            direction="row"
            alignItems="center"
            spacing={1.5}
            sx={{ height: 60, px: 1.5 }}
          >
            <FormControl size="small" sx={{ width: 200, flexShrink: 0 }}>
              <Select
                value={row.columnId ?? ""}
                displayEmpty
                inputProps={{ "aria-label": "Filter column" }}
                renderValue={(selected) =>
                  selected ? (
                    filterColumns.find((c) => c.id === selected)?.name
                  ) : (
                    <Typography component="span" color="text.secondary">
                      Select a column
                    </Typography>
                  )
                }
                onChange={(e) => chooseColumn(row, e.target.value)}
              >
                {filterColumns.map((c) => (
                  <MenuItem
                    key={c.id}
                    value={c.id}
                    disabled={
                      c.id !== row.columnId &&
                      rows.some((r) => r.columnId === c.id)
                    }
                  >
                    {c.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              {column && RowFilter && (
                <RowFilter
                  id={`${baseId}-${row.key}`}
                  label={column.name}
                  filters={value.filter((f) => f.id === column.id)}
                  onChange={(next) => setColumnFilters(column.id, next)}
                />
              )}
            </Box>
            <IconButton
              size="small"
              aria-label="Remove filter"
              onClick={() => removeRow(row)}
            >
              <Close fontSize="small" />
            </IconButton>
          </Stack>
        );
      })}
      {rows.length < filterColumns.length && (
        <Stack
          direction="row"
          alignItems="center"
          sx={{ height: 60, px: 1.5 }}
        >
          <IconButton
            aria-label="Add filter"
            onClick={() => setRows((current) => [...current, newRow()])}
          >
            <Add />
          </IconButton>
        </Stack>
      )}
    </Stack>
  );
};

export default SearchFilters;
