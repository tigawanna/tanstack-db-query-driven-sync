import type { UseMutationResult } from "@tanstack/react-query";
import { Loader } from "lucide-react";
import { twMerge } from "tailwind-merge";

interface MutationButtonProps<TData = unknown, TError = unknown, TVariables = void, TContext = unknown>
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label?: React.ReactNode;
  mutation: UseMutationResult<TData, TError, TVariables, TContext>;
  className?: string;
  loaderClassname?: string;
}

export function MutationButton<TData = unknown, TError = unknown, TVariables = void, TContext = unknown>({
  mutation,
  label,
  className,
  loaderClassname,
  ...props
}: MutationButtonProps<TData, TError, TVariables, TContext>) {
  return (
    <button
      className={twMerge(
        "btn  btn-wide flex items-center justify-center gap-2",
        className,
      )}
      disabled={mutation.isPending}
      {...props}
    >
      {label || <div> Submit</div>}
      {mutation.isPending && (
        <Loader className={twMerge("animate-spin", loaderClassname)} />
      )}
    </button>
  );
}
