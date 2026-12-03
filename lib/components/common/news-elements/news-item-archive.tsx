import React from "react";
import { ArchiveType } from "@/lib/types/archive.types";
import ImageWithFallback from "@/lib/components/image/ImageWithFallback";
import Link from "@/lib/components/common/site-link";

interface Props {
  newsItem: ArchiveType;
}

const NewsItemArchive = ({ newsItem }: Props) => {
  if (!newsItem) return null;

  return (
    <article className="border-b border-slate-300 py-3 first:pt-0">
      <Link href={newsItem.full_url} className="group grid grid-cols-[minmax(0,1fr)_minmax(130px,46%)] items-start gap-3 sm:gap-4">
        <div className="min-w-0">
          <h2 className="line-clamp-2 text-[17px] font-semibold leading-7 text-slate-800 transition-colors group-hover:text-orange-600">
            {newsItem.sub_heading && <><span className="text-orange-600">{newsItem.sub_heading}</span><span className="mx-1 text-slate-400">|</span></>}
            {newsItem.heading}
          </h2>
          <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">{newsItem.description}</p>
          <p className="mt-2 text-xs text-slate-500">আপডেট: {newsItem.created_at_bangla}</p>
        </div>
        <div className="relative aspect-[16/10] overflow-hidden rounded-md bg-slate-100">
          <ImageWithFallback src={newsItem.full_image_path} fill sizes="(max-width: 767px) 45vw, 300px" alt={newsItem.heading} className="object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
        </div>
      </Link>
    </article>
  );
};

export default NewsItemArchive;
