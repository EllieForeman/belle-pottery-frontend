import { fetchFromCMS } from "../lib/api";
import { isCourse } from "../lib/courses";
import FilterControls from "../components/shopFilters";

export const metadata = {
  title: "Shop | Handmade Pottery & Ceramics",
  description: "Browse handcrafted ceramic mugs, jars, vaes, pins, buttons, bowls, and more.",
};

export default async function ShopPage() {
  const shopData = await fetchFromCMS("sale-items");
  // Courses have their own page
  const products = (shopData?.data ?? []).filter(
    (item: any) => !isCourse(item),
  );

  return (
    <div className="w-full sm:w-[95%] max-w-[1800px] mx-auto px-4 sm:px-2 pb-10">
      {/* <p className="pl-4 py-2 align-middle">Next shop update coming on ...</p> */}
      <FilterControls products={products} />
    </div>
  );
}
