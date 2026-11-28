"use client";

import { Pagination } from "@/components/ui/pagination";
import { useQueryParamUpdater } from "@/hooks/useQueryParamUpdater";

/** Page buttons for the flags list; the page number lives in the URL (`?page=`). */
export function FlagsPagination({ page, pageSize, total }: { page: number; pageSize: number; total: number }) {
  const { update } = useQueryParamUpdater();

  return (
    <Pagination
      itemLabel="flags"
      onPageChange={(next) => update({ page: next === 1 ? null : String(next) })}
      page={page}
      pageSize={pageSize}
      total={total}
    />
  );
}
