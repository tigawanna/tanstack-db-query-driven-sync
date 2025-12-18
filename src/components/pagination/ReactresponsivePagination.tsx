import { useLocation, useNavigate, useSearch } from "@tanstack/react-router";
import ResponsivePagination from "react-responsive-pagination";

interface ListingsPaginationProps {
  total_pages: number;
}

export function ListPagination({ total_pages }: ListingsPaginationProps) {
  const location = useLocation();
  const { globalPage } = useSearch({
    from: "__root__",
  });
  const navigate = useNavigate({
    // @ts-expect-error ts-router types do not like dynamic stuff like this
    from: location.pathname,
  });

  return (
    <div className="flex w-full items-center justify-center">
      <ResponsivePagination
        current={globalPage ?? 1}
        total={total_pages}
        onPageChange={(e) => {
          navigate({
            search: {
              // @ts-expect-error we know it's a number from the zod schema
              globalPage: e,
            },
          });
        }}
      />
    </div>
  );
}
