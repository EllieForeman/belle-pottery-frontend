import { fetchFromCMS } from "../lib/api";
import { isCourse } from "../lib/courses";
import FilterControls from "../components/shopFilters";

export const metadata = {
  title: "Courses | Pottery Courses & Workshops",
  description: "Pottery courses and workshops with Isabelle Proffitt.",
};

// Load stock from the CMS on every visit, not just when the site is deployed.
export const dynamic = "force-dynamic";

export default async function CoursesPage() {
  const saleItems = await fetchFromCMS("sale-items");
  const courses = (saleItems?.data ?? []).filter(isCourse);

  return (
    <div className="w-full sm:w-[95%] max-w-[1800px] mx-auto px-4 sm:px-2 pb-10">
      {courses.length > 0 ? (
        <FilterControls
          products={courses}
          basePath="/courses"
          showFilters={false}
          soldOutLabel="To be released"
        />
      ) : (
        <p className="py-10">There are no courses listed at the moment.</p>
      )}
    </div>
  );
}
