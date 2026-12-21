// Courses are sale items in the CMS, tagged with the "Courses" filter.
export const isCourse = (item: {
  filters?: { filter: string }[] | null;
}): boolean =>
  (item.filters ?? []).some(
    (f) => f.filter?.toLowerCase().trim() === "courses",
  );
