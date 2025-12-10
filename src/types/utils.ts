// Utility types for the Movie Booking project

import { Movie, User } from "./index";

// API Response wrapper type
export type AsyncState<T> = {
    loading: boolean;
    data: T | null;
    error: string | null;
};

// Pagination types
export interface Pagination {
    currentPage: number;
    totalPages: number;
    pageSize: number;
    totalCount: number;
}

export interface PaginatedResponse<T> {
    items: T[];
    pagination: Pagination;
}

// Form field types
export type FormField<T = string> = {
    value: T;
    error: string | null;
    touched: boolean;
};

// Optional utility
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

// Require utility - opposite of Partial
export type RequireAtLeastOne<T, Keys extends keyof T = keyof T> = Pick<
    T,
    Exclude<keyof T, Keys>
> &
    {
        [K in Keys]-?: Required<Pick<T, K>> & Partial<Pick<T, Exclude<Keys, K>>>;
    }[Keys];

// Deep Partial
export type DeepPartial<T> = T extends object
    ? {
        [P in keyof T]?: DeepPartial<T[P]>;
    }
    : T;

// Readonly Deep
export type DeepReadonly<T> = {
    readonly [P in keyof T]: DeepReadonly<T[P]>;
};

// Extract function return type
export type AsyncReturnType<T extends (...args: never[]) => Promise<unknown>> =
    T extends (...args: never[]) => Promise<infer R> ? R : never;

// Movie-specific utility types
export type MovieWithSchedule = Movie & {
    schedule?: unknown;
};

export type UserWithoutPassword = Omit<User, "matKhau">;

export type MovieListFilters = {
    search?: string;
    dangChieu?: boolean;
    sapChieu?: boolean;
    hot?: boolean;
};

// Component Props utilities
export type PropsWithClassName<P = {}> = P & {
    className?: string;
};

export type PropsWithChildren<P = Record<string, never>> = P & {
    children?: import('react').ReactNode;
};

// Redux Action Types
export type ActionStatus = "idle" | "loading" | "succeeded" | "failed";

export interface AsyncActionState<T = unknown> {
    status: ActionStatus;
    data: T | null;
    error: string | null;
}
