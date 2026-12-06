"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button.ui";
import { Select } from "@/components/ui/select.ui";
import { useCommonCopy } from "@/hooks/useCommonCopy.hook";
import { cn } from "@/lib/utils";

const DEFAULT_PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

/** Số trang tối đa hiển thị trước khi rút gọn bằng dấu "…". */
const MAX_VISIBLE_PAGES = 7;

type PageItem = number | "ellipsis-start" | "ellipsis-end";

/**
 * Trang đầu + các trang quanh trang hiện tại + trang cuối; khoảng ở giữa thay bằng "…"
 * để thanh phân trang không tràn khi có rất nhiều trang.
 */
export function getPageItems(page: number, totalPages: number): PageItem[] {
  const total = Math.max(1, totalPages);
  if (total <= MAX_VISIBLE_PAGES) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const current = Math.min(Math.max(1, page), total);
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  const items: PageItem[] = [1];
  if (start > 2) items.push("ellipsis-start");
  for (let p = start; p <= end; p += 1) items.push(p);
  if (end < total - 1) items.push("ellipsis-end");
  items.push(total);
  return items;
}

export type PaginationProps = {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  pageSize?: number;
  onPageSizeChange?: (pageSize: number) => void;
  pageSizeOptions?: number[];
  className?: string;
};

function Pagination({
  page,
  totalPages,
  onPageChange,
  pageSize,
  onPageSizeChange,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  className,
}: PaginationProps) {
  const { pagination: paginationCopy } = useCommonCopy();

  return (
    <div
      data-slot="pagination"
      className={cn("flex items-center justify-between gap-3", className)}
    >
      {onPageSizeChange ? (
        <div className="flex items-center gap-2 text-sm text-[#16302b] dark:text-foreground">
          <span className="whitespace-nowrap text-[#8AA09B] dark:text-muted-foreground">
            {paginationCopy.rowsPerPage}
          </span>
          <Select
            value={String(pageSize ?? pageSizeOptions[0])}
            onValueChange={(value) => onPageSizeChange(Number(value))}
            options={pageSizeOptions.map((size) => ({
              label: String(size),
              value: String(size),
            }))}
            className="h-9! w-20!"
          />
        </div>
      ) : (
        <div />
      )}

      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page === 1}
          aria-label={paginationCopy.previous}
          className="size-8! rounded-lg text-[#16302b] dark:text-foreground hover:bg-[#F3F7F5] dark:hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft className="size-4" />
        </Button>
        {getPageItems(page, totalPages).map((item) =>
          typeof item === "number" ? (
            <Button
              key={item}
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => onPageChange(item)}
              aria-current={item === page ? "page" : undefined}
              className={cn(
                "size-8! rounded-lg text-sm font-medium hover:bg-[#F3F7F5] dark:hover:bg-muted",
                item === page
                  ? "bg-[#0E9F8E]! text-white hover:bg-[#0E9F8E]!"
                  : "text-[#16302b] dark:text-foreground",
              )}
            >
              {item}
            </Button>
          ) : (
            <span
              key={item}
              aria-hidden
              className="flex size-8 items-center justify-center text-sm text-[#8AA09B] dark:text-muted-foreground"
            >
              …
            </span>
          ),
        )}
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page === totalPages}
          aria-label={paginationCopy.next}
          className="size-8! rounded-lg text-[#16302b] dark:text-foreground hover:bg-[#F3F7F5] dark:hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}

export { Pagination };
