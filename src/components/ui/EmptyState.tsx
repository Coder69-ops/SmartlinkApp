'use client';

import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div className={cn('flex min-h-[400px] flex-col items-center justify-center', className)}>
      <div className="mx-auto flex max-w-[420px] flex-col items-center justify-center text-center">
        {icon && (
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
            {icon}
          </div>
        )}
        <h2 className="mt-6 text-xl font-semibold">{title}</h2>
        {description && (
          <p className="mt-2 text-center text-sm text-muted-foreground">{description}</p>
        )}
        {action && (
          <Button onClick={action.onClick} className="mt-6">
            {action.label}
          </Button>
        )}
      </div>
    </div>
  );
}

interface ErrorStateProps extends EmptyStateProps {
  error?: Error | null;
  retry?: () => void;
}

export function ErrorState({
  error,
  retry,
  title = "Something went wrong",
  description,
  action,
  ...props
}: ErrorStateProps) {
  return (
    <EmptyState
      icon={
        <svg
          className="h-10 w-10 text-destructive"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
      }
      title={title}
      description={description || (error ? error.message : "An error occurred while loading this content.")}
      action={retry ? { label: "Try again", onClick: retry } : action}
      {...props}
    />
  );
}

interface NoResultsStateProps extends EmptyStateProps {
  query?: string;
  clearSearch?: () => void;
}

export function NoResultsState({
  query,
  clearSearch,
  title = "No results found",
  description,
  action,
  ...props
}: NoResultsStateProps) {
  return (
    <EmptyState
      icon={
        <svg
          className="h-10 w-10 text-muted-foreground"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      }
      title={title}
      description={
        description ||
        (query
          ? `No results found for "${query}". Try adjusting your search.`
          : "No items match your criteria.")
      }
      action={clearSearch ? { label: "Clear search", onClick: clearSearch } : action}
      {...props}
    />
  );
}

interface UnauthorizedStateProps extends EmptyStateProps {
  signIn?: () => void;
}

export function UnauthorizedState({
  signIn,
  title = "Access denied",
  description = "You don't have permission to access this resource. Please sign in or contact support.",
  action,
  ...props
}: UnauthorizedStateProps) {
  return (
    <EmptyState
      icon={
        <svg
          className="h-10 w-10 text-muted-foreground"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
          />
        </svg>
      }
      title={title}
      description={description}
      action={signIn ? { label: "Sign in", onClick: signIn } : action}
      {...props}
    />
  );
}