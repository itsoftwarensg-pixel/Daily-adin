"use client";

import React, { useState } from "react";
import { ContentDetailsType } from "@/lib/types/details.page";
import Link from "@/lib/components/common/site-link";
import { FcGoogle } from "react-icons/fc";
import { GrFacebookOption } from "react-icons/gr";
import { IoIosShareAlt } from "react-icons/io";

import { RiWhatsappLine } from "react-icons/ri";

// Props
interface Props {
  contentDetails: ContentDetailsType;
  category: string;
  categoryUrl: string;
  showCategory?: boolean;
  showDetails?: boolean;
}

export const DetailsLeftSidebarCategory = ({
  category,
  categoryUrl,
}: {
  category: string;
  categoryUrl: string;
}) => (
  <Link
    href={categoryUrl}
    // Previously the category used a left rule and arrow in the side column.
    className="mb-2 inline-flex border-b border-red-200 pb-1 text-sm font-semibold leading-snug text-red-800 hover:border-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-700 print:border-none print:font-normal print:text-gray-800"
  >
    {category}
  </Link>
);

export const DetailsLeftSidebarDetails = ({
  contentDetails,
}: {
  contentDetails: ContentDetailsType;
}) => {
  const [copied, setCopied] = useState(false);
  const [recordedCount, setRecordedCount] = useState<{ id: number; total: number } | null>(null);
  const shareUrl = contentDetails.full_url;
  const title = contentDetails.heading;
  const writer = contentDetails.writer;
  const writerUrl = typeof writer?.full_url === "string" ? writer.full_url.trim() : "";

  const articleId = contentDetails.id;
  // Previously the total only reflected the cached article payload.
  const shareCount = Math.max(
    contentDetails.share_count ?? 0,
    recordedCount?.id === articleId ? recordedCount.total : 0,
  );
  const buttonClass = "inline-flex size-11 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-900 transition-colors hover:bg-slate-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-700 sm:size-9 sm:bg-slate-200 sm:hover:bg-slate-300";

  // The previous layout offered separate copy, X and print controls.
  const recordShare = async () => {
    try {
      const response = await fetch(`/api/article-share/${articleId}`, { method: "POST", keepalive: true });
      if (!response.ok) return;

      const { count } = await response.json();
      if (Number.isSafeInteger(count) && count >= 0) {
        setRecordedCount((previous) => ({
          id: articleId,
          total: Math.max(previous?.id === articleId ? previous.total : 0, count),
        }));
      }
    } catch {
      // The share action remains usable when the count cannot be recorded.
    }
  };

  const handleShare = async () => {
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title, url: shareUrl });
        void recordShare();
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      void recordShare();
      setCopied(true);
      window.setTimeout(() => setCopied(false), 3000);
    } catch {
      // A cancelled or unavailable share leaves the article in place.
    }
  };

  return (
    // Previously the metadata row used a blue-gray background.
    <div className="flex flex-col items-start gap-2 border-y border-slate-200 py-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-4 sm:border-0 sm:px-2 sm:py-1.5 print:px-0">
      <div className="min-w-0 text-sm leading-relaxed sm:text-base">
        <div className="font-semibold text-slate-950 sm:font-normal">
          {writer?.custom_writer || (writer?.name && /^(?:\/(?!\/)|https?:\/\/)/i.test(writerUrl) ? (
            <Link href={writerUrl} className="hover:text-blue-700">
              {writer.name}
            </Link>
          ) : writer?.name)}
        </div>
        <p className="text-slate-600">
          {contentDetails.created_at_bangla?.replace(/\s*(?:পিএম|এএম|PM|AM)\s*$/i, "").trim()}
        </p>
      </div>

      <div className="flex max-w-full flex-wrap items-center gap-2 sm:ml-auto print:hidden">
        {Number.isFinite(shareCount) && shareCount > 0 && (
          <span className="text-center leading-none text-slate-700">
            <span className="block">{shareCount.toLocaleString("en-US")}</span>
            <span className="block text-[10px] leading-tight">Shares</span>
          </span>
        )}
        <a
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClass}
          aria-label="ফেসবুকে শেয়ার করুন"
          onClick={() => void recordShare()}
        >
          <GrFacebookOption size={16} aria-hidden="true" />
        </a>
        <a
          href={`https://api.whatsapp.com/send?text=${encodeURIComponent(title + " " + shareUrl)}`}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClass}
          aria-label="হোয়াটসঅ্যাপে শেয়ার করুন"
          onClick={() => void recordShare()}
        >
          <RiWhatsappLine size={17} aria-hidden="true" />
        </a>
        <div className="relative">
          <button type="button" onClick={handleShare} className={buttonClass} aria-label="শেয়ার করুন">
            <IoIosShareAlt size={18} aria-hidden="true" />
          </button>
          {copied && (
            <span role="status" className="absolute right-0 top-full z-10 mt-1 whitespace-nowrap rounded bg-slate-900 px-2 py-1 text-xs text-white">
              লিঙ্ক কপি করা হয়েছে
            </span>
          )}
        </div>
        <a
          href="https://news.google.com/search?q=site%3Adailyadin.com"
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClass}
          aria-label="গুগল নিউজে দৈনিক এদিন দেখুন"
        >
          <FcGoogle size={20} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
};

const DetailsLeftSidebar = ({
  contentDetails,
  category,
  categoryUrl,
  showCategory = true,
  showDetails = true,
}: Props) => {
  return (
    <div className="mb-0">
      {showCategory && (
        <DetailsLeftSidebarCategory
          category={category}
          categoryUrl={categoryUrl}
        />
      )}
      {showDetails && (
        <DetailsLeftSidebarDetails contentDetails={contentDetails} />
      )}
    </div>
  );
};

export default DetailsLeftSidebar;
