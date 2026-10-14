import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { categories, categoryHref } from "@/lib/categories";

export default function CategorySection() {
  return (
    <section className="bg-white pt-16">
      <div className="container mx-auto px-4">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
            Kategori
          </h2>
          <Link
            href="/catalog"
            className="flex items-center gap-1 text-sm font-medium text-gray-900 underline-offset-4 hover:underline"
          >
            Lihat Semua
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <ul className="grid grid-cols-4 gap-x-2 gap-y-6 sm:grid-cols-6">
          {categories.map(({ slug, label, description, icon: Icon }) => (
            <li key={slug}>
              <Link
                href={categoryHref(slug)}
                title={description}
                className="group flex flex-col items-center gap-2 text-center"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white border-1 text-gray-900 transition-colors group-hover:bg-black group-hover:text-white md:h-16 md:w-16">
                  <Icon className="h-6 w-6 md:h-7 md:w-7" />
                </span>
                <span className="line-clamp-2 text-xs font-medium leading-tight text-gray-900 sm:text-sm">
                  {label}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
