import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import AddToCartButton from "@/app/components/addToCartButton";
import RichText from "@/app/components/richText";
import { fetchFromCMS } from "@/app/lib/api";
import { isCourse } from "@/app/lib/courses";

type Course = {
  id: number;
  title: string;
  price: number;
  itemDescription?: string | null;
  productMainImage?: { url: string } | null;
  productImages?: { url: string }[] | null;
  stock: number;
  filters?: { id: number; filter: string }[];
};

type Props = {
  params: Promise<{ id: string; slug: string }>;
};

export const dynamic = "force-dynamic";

async function getCourseById(id: string): Promise<Course | null> {
  const res = await fetchFromCMS(
    "sale-items",
    `filters[id][$eq]=${encodeURIComponent(id)}`,
  );
  if (!res) throw new Error("Could not load course from the CMS");

  const item = res.data?.[0];
  return item && isCourse(item) ? item : null;
}

// The first paragraph is the summary beside the photo; the rest goes below.
// If the text opens with a heading, list or quote, it all goes below.
function splitDescription(description?: string | null) {
  const text = (description ?? "").replace(/\r\n/g, "\n").trim();
  if (/^(#{1,6}\s|[-*+]\s|\d+\.\s|>)/.test(text)) {
    return { summary: "", details: text };
  }
  const [summary, ...rest] = text.split(/\n\s*\n/);
  return { summary, details: rest.join("\n\n").trim() };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const course = await getCourseById((await params).id);
  return course ? { title: `${course.title} | Courses` } : {};
}

export default async function CoursePage({ params }: Props) {
  const course = await getCourseById((await params).id);
  if (!course) notFound();

  const { title, price, productMainImage, productImages } = course;
  const { summary, details } = splitDescription(course.itemDescription);

  return (
    <div className="w-full sm:w-[95%] max-w-[1400px] mx-auto px-4 sm:px-2 pb-16">
      <p className="text-sm mb-4">
        <Link href="/courses" className="hover:underline">
          Courses
        </Link>{" "}
        &gt; {title}
      </p>

      {/* Photo and key details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-14 items-start">
        {productMainImage && (
          <Image
            src={productMainImage.url}
            alt={title}
            width={1000}
            height={1000}
            className="w-full h-auto rounded-sm"
            priority
          />
        )}

        <div className="max-w-[520px]">
          <h1 className="text-2xl lg:text-3xl mb-4">{title}</h1>
          <p className="text-xl mb-6">£{price}</p>
          {course.stock > 0 && (
            <p className="mb-6">
              {course.stock} {course.stock === 1 ? "space" : "spaces"} left
            </p>
          )}
          {summary && <RichText text={summary} />}
          {summary && details && <p className="mt-6">More info below</p>}
          <AddToCartButton
            soldOutLabel="To be released"
            product={{
              id: course.id,
              title,
              price,
              image: productMainImage?.url,
              stock: course.stock,
              type: "courses",
            }}
          />
        </div>
      </div>

      {details && (
        <div className="mt-12 pt-12 border-t border-[rgba(69,56,29,0.3)]">
          <RichText text={details} className="mx-auto" />
        </div>
      )}

      {productImages && productImages.length > 0 && (
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {productImages.map((img, index) => (
            <Image
              key={img.url}
              src={img.url}
              alt={`${title}, photo ${index + 2}`}
              width={800}
              height={800}
              className="w-full h-auto rounded-sm"
            />
          ))}
        </div>
      )}
    </div>
  );
}
