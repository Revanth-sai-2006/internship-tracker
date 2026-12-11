// The six application statuses, in pipeline order. Must match the API enum.
export const STATUSES = [
  "Wishlist",
  "Applied",
  "Assessment",
  "Interview",
  "Offer",
  "Rejected",
];

// Options for the list-page status filter (includes "all").
export const STATUS_FILTER_OPTIONS = [
  { value: "", label: "All statuses" },
  ...STATUSES.map((status) => ({ value: status, label: status })),
];
