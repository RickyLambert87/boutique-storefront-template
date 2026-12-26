import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

const CategoryItem = ({ category }) => {
  return (
    <Link
      to={`/category/${category.slug}`}
      className="group relative block overflow-hidden rounded-2xl border border-stone/70 bg-oat aspect-[4/3] shadow-card hover:shadow-soft transition-shadow duration-300"
    >
      {category.imageUrl ? (
        <img
          src={category.imageUrl}
          alt={category.name}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          loading="lazy"
        />
      ) : (
        <div
          aria-hidden="true"
          className="w-full h-full bg-gradient-to-br from-sand-soft via-oat to-sage-soft"
        />
      )}

      <div className="absolute inset-0 bg-gradient-to-t from-espresso/80 via-espresso/20 to-transparent" />

      <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-3">
        <div>
          <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-surface leading-tight">
            {category.name}
          </h3>
          {category.description && (
            <p className="mt-1 text-sm text-linen/90 line-clamp-2">
              {category.description}
            </p>
          )}
        </div>
        <span
          aria-hidden="true"
          className="shrink-0 inline-flex h-10 w-10 items-center justify-center rounded-full bg-surface/90 text-bark group-hover:bg-sage-deep group-hover:text-surface transition-colors"
        >
          <ArrowUpRight size={18} />
        </span>
      </div>
    </Link>
  );
};

export default CategoryItem;
