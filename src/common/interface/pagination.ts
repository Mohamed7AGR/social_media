export interface IPagination<T=any> {
    data: T[]|T;
    metadata: {
        documentCount: number;
        currentPage: number;
        totalPages: number;
        hasNextPage: boolean;
        hasPreviousPage: boolean;
    }
}