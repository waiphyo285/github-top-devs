import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";

interface TablePaginationProps {
  page: number;
  totalPages: number;
  basePath: string;
  queryParams?: Record<string, string | undefined>;
}

/** Builds a pagination href preserving active filter/sort query params. */
function buildPageHref(
  basePath: string,
  queryParams: Record<string, string | undefined>,
  targetPage: number,
): string {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(queryParams)) {
    if (value) {
      qs.set(key, value);
    }
  }
  qs.set("page", String(targetPage));
  const str = qs.toString();
  return str ? `${basePath}?${str}` : basePath;
}

/** Shared card-footer pagination bar used inside leaderboard table cards. */
export function TablePagination({
  page,
  totalPages,
  basePath,
  queryParams = {},
}: TablePaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/10 bg-neutral-50/80 px-4 py-3.5 sm:px-6">
      <div className="text-sm text-muted-foreground font-mono">
        Page <span className="text-foreground font-bold">{page}</span> of{" "}
        <span className="text-foreground font-bold">{totalPages}</span>
      </div>

      <div className="flex items-center space-x-2">
        {page > 1 ? (
          <Link
            href={buildPageHref(basePath, queryParams, page - 1)}
            className={buttonVariants({
              variant: "outline",
              className:
                "h-9 border-border bg-white hover:bg-secondary flex items-center gap-1 px-3 text-sm",
            })}
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Prev</span>
          </Link>
        ) : (
          <Button
            variant="outline"
            className="h-9 border-border bg-white disabled:opacity-50 flex items-center gap-1 cursor-not-allowed px-3 text-sm"
            disabled
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Prev</span>
          </Button>
        )}

        <div className="hidden sm:flex space-x-1">
          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
            let p = page;
            if (page <= 3) {
              p = i + 1;
            } else if (page >= totalPages - 2) {
              p = totalPages - 4 + i;
            } else {
              p = page - 2 + i;
            }

            if (p < 1 || p > totalPages) return null;

            const isCurrent = page === p;
            return isCurrent ? (
              <Button
                key={p}
                variant="default"
                className="h-9 w-9 p-0 font-mono bg-primary text-primary-foreground font-bold text-sm"
              >
                <span>{p}</span>
              </Button>
            ) : (
              <Link
                key={p}
                href={buildPageHref(basePath, queryParams, p)}
                className={buttonVariants({
                  variant: "outline",
                  className:
                    "h-9 w-9 p-0 font-mono border-border bg-white hover:bg-secondary flex items-center justify-center text-sm",
                })}
              >
                {p}
              </Link>
            );
          })}
        </div>

        {page < totalPages ? (
          <Link
            href={buildPageHref(basePath, queryParams, page + 1)}
            className={buttonVariants({
              variant: "outline",
              className:
                "h-9 border-border bg-white hover:bg-secondary flex items-center gap-1 px-3 text-sm",
            })}
          >
            <span>Next</span>
            <ChevronRight className="h-4 w-4" />
          </Link>
        ) : (
          <Button
            variant="outline"
            className="h-9 border-border bg-white disabled:opacity-50 flex items-center gap-1 cursor-not-allowed px-3 text-sm"
            disabled
          >
            <span>Next</span>
            <ChevronRight className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
