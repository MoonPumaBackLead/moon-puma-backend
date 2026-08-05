export type Paginated<ViewModelType> = {
  pagesCount: number;
  page: number;
  pageSize: number;
  totalCount: number;
  items: ViewModelType[] | null;
};

export function Paginate<ViewModelType>(
  items: ViewModelType[] | null,
  pageNumber: number,
  pageSize: number,
  itemsCount: number
): Paginated<ViewModelType> {
  return {
    pageSize: pageSize,
    page: pageNumber,
    pagesCount: Math.ceil(itemsCount / pageSize),
    totalCount: itemsCount,
    items: items
  };
}
