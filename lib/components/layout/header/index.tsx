import React from "react";
import Container from "@/lib/components/common/container";
import TopBar from "@/lib/components/layout/header/TopBar";
import Navbar from "@/lib/components/layout/header/Navbar";
import { orderHeaderMenus } from "./menu-order";
import { getBnDateTimeAction, getMenuAction } from "@/app/actions/utils";
import { AJKER_PATRIKA_PAGE } from "@/lib/config/constant";
import { ImageWithFallback } from "@/lib/components/image";
import headerBanner from "@/public/images/header-banner.svg";
import Link from "next/link";
import { RiNewspaperLine } from "react-icons/ri";
import { IoMdPaper } from "react-icons/io";

export default async function ApplicationHeader() {
  // Previously also fetched the personality category for the inactive TopBar card.
  // getCategoryBySlugAction(CATEGORY_SLUG.PERSONALITY, "position_contents")
  const [dateTimeBn, sourceMenus] = await Promise.all([
    getBnDateTimeAction(),
    getMenuAction(),
  ]);
  // The header previously rendered the order returned by getMenuAction directly.
  const menus = orderHeaderMenus(sourceMenus);

  return (
    <>
      {/* In Mobile view - Show dataTimeBn and links */}
      {/* Previously the date strip was hidden from 640px upward. */}
      {/* The previous mobile strip packed the date and both links into the same row. */}
      {/* Previously the utility links sat left-aligned when the date wrapped the row. */}
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-b border-slate-200 bg-slate-50 px-3 py-1.5 sm:justify-between sm:px-4 lg:hidden print:hidden">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-bold leading-snug text-slate-950 sm:text-sm">
            <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-red-700" />
            {dateTimeBn}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Link
            href={`/${AJKER_PATRIKA_PAGE.slug}`}
            className="inline-flex min-h-7 items-center gap-1 rounded bg-red-50 px-2 text-xs font-bold text-red-800 hover:bg-red-100 sm:text-sm"
          >
            <RiNewspaperLine aria-hidden="true" />
            আজকের পত্রিকা
          </Link>

          <Link
            href={"https://epaper.dailyadin.com/"}
            target="_blank"
            className="inline-flex min-h-7 items-center gap-1 rounded px-2 text-xs font-bold text-slate-950 hover:bg-white hover:text-red-800 sm:text-sm"
          >
            <IoMdPaper aria-hidden="true" className="text-red-700" />
            ই-পেপার
          </Link>
        </div>
      </div>
      <div data-adin-masthead className="w-full bg-white sticky top-0 z-50 lg:top-auto">

        <Container>
          <div className="w-full flex flex-col gap-2 pt-3">
            <TopBar menus={menus} dateTimeBn={dateTimeBn} />
          </div>
        </Container>
      </div>
      <div className="sticky top-0 hidden lg:block w-full bg-white z-[11] shadow-md shadow-gray-200 border-t">
        <Container>
          <Navbar menus={menus} />
        </Container>
      </div>

      {/* Mobile sponsor banner */}
      <div className="relative block overflow-hidden px-4 pt-2 sm:hidden print:hidden">

        <Link
          href="https://northsouthgroup.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="relative block overflow-hidden bg-gray-100"
        >
          <ImageWithFallback
            src={headerBanner}
            width={500}
            height={150}
            alt="North South Group"
            className="mx-auto h-auto w-full max-w-80 object-contain"
          />
          <span aria-hidden="true" className="north-south-mobile-shine pointer-events-none absolute inset-y-0 left-1/4 right-0 overflow-hidden" />
        </Link>
      </div>
    </>
  );
}
