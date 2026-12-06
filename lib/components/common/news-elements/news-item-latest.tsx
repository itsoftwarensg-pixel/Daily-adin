import React from "react";
import Link from "@/lib/components/common/site-link";
import ImageWithFallback from "@/lib/components/image/ImageWithFallback";
import { ContentItemType } from "@/lib/types/latest.page";
import { parsePublicationDate } from "@/lib/utils/relativeTime";

const publicationTime = new Intl.DateTimeFormat("bn-BD", {
  timeZone: "Asia/Dhaka",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

interface Props {
  newsItem: ContentItemType;
}

const NewsItemLatest = ({ newsItem }: Props) => {
  if (!newsItem) {
    return null;
  }
  const published = newsItem.created_at ? parsePublicationDate(newsItem.created_at) : null;

  return (
    <>
      <Link href={newsItem.full_url} className="block group overflow-hidden">
        <div className={`w-full grid grid-cols-5 justify-center gap-4 overflow-hidden`}>
          <div className="col-span-2 aspect-[16/10]">
            <ImageWithFallback src={newsItem.full_image_path} height={300} width={400} alt={`${newsItem.heading}`} className="w-full object-cover h-full" />
          </div>
          <div className="col-span-3">
            <h4 className="pb-1 group-hover:text-blue-700 text-[17px] font-semibold">
              {newsItem.sub_heading &&
                <div className="inline-flex items-center gap-1 mr-1">
                  <span className="text-red-500">{newsItem.sub_heading}</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 inline-block"></span>
                </div>
              }
              {newsItem.heading}
            </h4>
            {/* <p className="text-sm text-gray-500">{newsItem.created_at_bangla}</p> */}
            {published && (
              <time dateTime={published.toISOString()} className="text-sm text-gray-500">
                {publicationTime.format(published)}
              </time>
            )}
          </div>
        </div>
      </Link>
    </>
  );
};

export default NewsItemLatest;
