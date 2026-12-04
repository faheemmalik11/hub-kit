import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  Loader2,
  Search,
} from "lucide-react";

import { Button } from "./button";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { cn } from "../lib/class-names";
import { FocusPause } from "./focus-pause";

export interface TreePickerNode {
  value: string;
  label: string;
  children?: TreePickerNode[];
  /**
   * Whether this node can be opened, when that is not the same as "children are already here".
   *
   * A tree read one level at a time knows a folder HAS children long before it has fetched them,
   * and a folder with none must not offer a chevron that opens onto nothing. Left undefined the
   * answer is the old one: a node opens when children are loaded, which is what every host that
   * hands over a whole tree still means.
   */
  hasChildren?: boolean;
  /** Children are on their way. Shows a quiet note under the row rather than an empty branch. */
  loadingChildren?: boolean;
}

export interface TreePickerProps {
  nodes: TreePickerNode[];
  values: string[];
  onChange: (values: string[]) => void;
  multi: boolean;
  placeholder: string;
  searchPlaceholder?: string;
  emptyText?: string;
  /** The row that clears a single selection, offered at the top of the list. */
  noneText?: string;
  selectedCountText?: (count: number) => string;
  disabled?: boolean;
  className?: string;
  /**
   * Called the first time a node is opened, for a host that fetches children on demand.
   *
   * Optional, and absent for every host that passes a finished tree: without it the picker behaves
   * exactly as before. A host that supplies it is expected to answer by handing back `nodes` with
   * that node's `children` filled in.
   */
  onExpand?: (value: string) => void;
  loadingText?: string;
  readsInside?: Record<string, boolean>;
  onReadsInside?: (value: string, inside: boolean) => void;
  readsInsideLabel?: string;
}

export function TreePicker({
  nodes,
  values,
  onChange,
  multi,
  placeholder,
  searchPlaceholder,
  emptyText,
  noneText,
  selectedCountText = (count) => `${count} selected`,
  disabled,
  className,
  onExpand,
  readsInside,
  onReadsInside,
  readsInsideLabel,
}: TreePickerProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<Set<string>>(() =>
    expandedForSelection(nodes, values),
  );

  const triggerRef = useRef<HTMLButtonElement>(null);
  const [inDialog, setInDialog] = useState(false);
  useEffect(() => {
    setInDialog(!!triggerRef.current?.closest('[role="dialog"], [role="alertdialog"]'));
  }, []);

  const labelByValue = useMemo(() => {
    const labels = new Map<string, string>();
    const walk = (list: TreePickerNode[]) => {
      for (const node of list) {
        labels.set(node.value, node.label);
        walk(node.children ?? []);
      }
    };
    walk(nodes);
    return labels;
  }, [nodes]);

  const triggerLabel =
    values.length === 0
      ? placeholder
      : values.length === 1
        ? (labelByValue.get(values[0]) ?? values[0])
        : selectedCountText(values.length);

  const searching = query.trim().length > 0;
  const visibleRows = useMemo(
    () =>
      searching
        ? searchRows(nodes, query.trim().toLowerCase())
        : treeRows(nodes, expanded),
    [nodes, expanded, searching, query],
  );

  const toggleExpand = (row: TreeRow) => {
    const { value } = row.node;
    // Asked only on the way OPEN, and only while nothing is there yet: a branch already fetched
    // must not be re-read every time somebody folds and unfolds it.
    if (
      !expanded.has(value) &&
      onExpand &&
      (row.node.children ?? []).length === 0
    ) {
      onExpand(value);
    }
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(value)) {
        next.delete(value);
      } else {
        next.add(value);
      }
      return next;
    });
  };

  const chosenInside = useMemo(
    () => foldersHoldingAChoice(nodes, new Set(values)),
    [nodes, values],
  );

  const toggleSelect = (value: string) => {
    if (multi) {
      const taking = !values.includes(value);
      onChange(
        taking ? [...values, value] : values.filter((id) => id !== value),
      );
      if (taking && onReadsInside) {
        for (const above of chosenAbove(nodes, value)) {
          if (readsInside?.[above]) onReadsInside(above, false);
        }
      }
      return;
    }
    onChange(values.includes(value) ? [] : [value]);
    setOpen(false);
  };

  const panel = (
    <div>
      <div className="flex items-center gap-2 border-b border-border px-3">
        <Search className="size-4 shrink-0 text-muted-foreground" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={searchPlaceholder ?? "Search …"}
          className="h-9 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
      </div>
      <div
        className="max-h-72 overflow-y-auto p-1"
        onWheel={(event) => {
          // Inside a Sheet/Dialog, react-remove-scroll locks <body> and isolates wheel scrolling
          // to the locked container's own subtree. This popover portals to document.body, outside
          // that subtree, so the mouse wheel never reached it even though the list genuinely has
          // room to scroll (dragging the scrollbar still worked, since that never goes through a
          // wheel event). Scrolling this element by hand is what actually reaches it regardless.
          event.currentTarget.scrollTop += event.deltaY;
          event.stopPropagation();
        }}
      >
          {/* Always offered, not only once something is picked: "no folder" is a choice somebody
              can see and take, rather than a state reached by clicking the chosen row again. */}
          {!multi && noneText && (
            <button
              type="button"
              onClick={() => {
                onChange([]);
                setOpen(false);
              }}
              className="mb-0.5 w-full cursor-pointer rounded-md px-2 py-1.5 text-left text-sm text-muted-foreground hover:bg-accent"
            >
              {noneText}
            </button>
          )}
          {visibleRows.length === 0 && (
            <p className="px-3 py-2 text-sm text-muted-foreground">
              {emptyText ?? "No match found."}
            </p>
          )}
          {visibleRows.map((row) => {
            const isSelected = values.includes(row.node.value);
            return (
              <div key={row.node.value}>
                <div
                  className="flex cursor-pointer items-center rounded-md text-sm hover:bg-accent"
                  onClick={() => toggleSelect(row.node.value)}
                >
                  {row.depth > 0 && (
                    <span
                      aria-hidden="true"
                      className="self-stretch shrink-0"
                      style={{
                        width: row.depth * 16,
                        backgroundImage:
                          "repeating-linear-gradient(to right, transparent 0, transparent 7px, var(--border) 7px, var(--border) 8px, transparent 8px, transparent 16px)",
                      }}
                    />
                  )}
                  {row.hasChildren && !searching ? (
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        toggleExpand(row);
                      }}
                      className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      {row.node.loadingChildren === true &&
                      (row.node.children ?? []).length === 0 ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : row.isExpanded ? (
                        <ChevronDown className="size-4" />
                      ) : (
                        <ChevronRight className="size-4" />
                      )}
                    </button>
                  ) : (
                    <span className="size-6 shrink-0" />
                  )}
                  <span
                    className={cn(
                      "mr-2 flex size-4 shrink-0 items-center justify-center rounded-[4px] border",
                      isSelected
                        ? "border-brand bg-brand text-primary-foreground"
                        : "border-input bg-background",
                    )}
                  >
                    {isSelected && <Check className="size-3" />}
                  </span>
                  <span
                    className={cn(
                      "min-w-0 flex-1 truncate py-1.5 pr-2",
                      isSelected && "font-medium",
                    )}
                  >
                    {row.node.label}
                  </span>
                  {isSelected && onReadsInside && !chosenInside.has(row.node.value) && (
                    <label
                      className="flex shrink-0 cursor-pointer items-center gap-2 pr-2 text-[0.6875rem] text-muted-foreground"
                      onClick={(event) => event.stopPropagation()}
                    >
                      {readsInsideLabel ?? "Read sub-folders as well"}
                      <input
                        type="checkbox"
                        className="peer sr-only"
                        checked={Boolean(readsInside?.[row.node.value])}
                        onChange={(event) =>
                          onReadsInside(row.node.value, event.target.checked)
                        }
                      />
                      <span className="relative h-4 w-7 rounded-full bg-foreground/25 transition-colors peer-checked:bg-brand peer-checked:[&>span]:translate-x-3">
                        <span className="absolute left-0.5 top-0.5 size-3 rounded-full bg-background transition-transform" />
                      </span>
                    </label>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      </div>
  );

  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (nextOpen) {
          setQuery("");
          setExpanded(expandedForSelection(nodes, values));
        }
      }}
    >
      <PopoverTrigger asChild>
        <Button
          ref={triggerRef}
          type="button"
          variant="outline"
          disabled={disabled}
          className={cn(
            "h-auto min-h-9 w-full cursor-pointer justify-between whitespace-normal px-3 py-2 text-left font-normal",
            values.length === 0 && "text-muted-foreground",
            className,
          )}
        >
          <span className="min-w-0 truncate">{triggerLabel}</span>
          <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-[var(--radix-popover-trigger-width)] p-0"
      >
        {inDialog ? <FocusPause>{panel}</FocusPause> : panel}
      </PopoverContent>
    </Popover>
  );
}

function foldersHoldingAChoice(
  nodes: TreePickerNode[],
  chosen: Set<string>,
): Set<string> {
  const found = new Set<string>();
  const walk = (node: TreePickerNode): boolean => {
    let below = false;
    for (const child of node.children ?? []) {
      const deeper = walk(child);
      if (chosen.has(child.value) || deeper) below = true;
    }
    if (below) found.add(node.value);
    return below;
  };
  nodes.forEach(walk);
  return found;
}

/** The chosen folders one folder sits inside. */
function chosenAbove(nodes: TreePickerNode[], value: string): string[] {
  const found: string[] = [];
  const walk = (node: TreePickerNode, above: string[]): boolean => {
    if (node.value === value) {
      found.push(...above);
      return true;
    }
    return (node.children ?? []).some((child) =>
      walk(child, [...above, node.value]),
    );
  };
  nodes.forEach((node) => walk(node, []));
  return found;
}

interface TreeRow {
  node: TreePickerNode;
  depth: number;
  hasChildren: boolean;
  isExpanded: boolean;
}

function treeRows(
  nodes: TreePickerNode[],
  expanded: Set<string>,
  depth = 0,
): TreeRow[] {
  return nodes.flatMap((node) => {
    const children = node.children ?? [];
    const isExpanded = expanded.has(node.value);
    const row: TreeRow = {
      node,
      depth,
      // `hasChildren` when the host said so, otherwise the old rule. A lazily read tree knows a
      // folder opens before its children exist, and would otherwise show no chevron to open it.
      hasChildren: node.hasChildren ?? children.length > 0,
      isExpanded,
    };
    return isExpanded
      ? [row, ...treeRows(children, expanded, depth + 1)]
      : [row];
  });
}

function searchRows(
  nodes: TreePickerNode[],
  query: string,
  depth = 0,
): TreeRow[] {
  return nodes.flatMap((node) => {
    const children = searchRows(node.children ?? [], query, depth + 1);
    const matches = node.label.toLowerCase().includes(query);
    if (!matches && children.length === 0) {
      return [];
    }
    const row: TreeRow = { node, depth, hasChildren: false, isExpanded: true };
    return matches || children.length > 0 ? [row, ...children] : children;
  });
}

function expandedForSelection(
  nodes: TreePickerNode[],
  values: string[],
): Set<string> {
  const expanded = new Set<string>();
  const walk = (list: TreePickerNode[], ancestors: string[]): void => {
    for (const node of list) {
      if (values.includes(node.value)) {
        for (const ancestor of ancestors) {
          expanded.add(ancestor);
        }
      }
      walk(node.children ?? [], [...ancestors, node.value]);
    }
  };
  walk(nodes, []);
  return expanded;
}
