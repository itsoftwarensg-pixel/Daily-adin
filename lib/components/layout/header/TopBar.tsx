"use client";

import React, { useRef, useState, useEffect } from "react";
import Link from "next/link";
import logo from "@/public/logo.png";
import { usePathname } from "next/navigation";
import { globe } from "@/lib/components/icons";
import { RiNewspaperLine } from "react-icons/ri";
import {
  IoIosArrowDown,
  IoIosArrowUp,
  IoIosShareAlt,
  IoMdPaper,
} from "react-icons/io";
import { ImageWithFallback } from "@/lib/components/image";
import { TodayBnDate, TodayDate } from "@/lib/utils/helpers";
// Previous sponsor image: import headerBanner from "@/public/images/header-banner.svg";
import northSouthGroupLogo from "@/public/images/north-south-group-logo.jpg";
import topbarLogo from "@/public/images/topbar-logo.png";
import { x, youtube, facebook } from "@/lib/components/icons";
import SocialMediaDropdown from "@/lib/components/layout/header/SocialMediaDropdown";
import { navItems } from "@/lib/data";
import { FaBars } from "react-icons/fa6";
import { AiOutlineClose, AiOutlineHome } from "react-icons/ai";
import { FiSearch } from "react-icons/fi";
import { NavbarMenuItem } from "@/lib/types/common.types";
import { childMenuHref, MORE_MENU_HREF } from "./menu-order";
import { AJKER_PATRIKA_PAGE } from "@/lib/config/constant";

const socialLinks = [
  { href: "https://www.facebook.com/dailyadinbd", icon: facebook, alt: "facebook" },
  { href: "https://www.youtube.com/@dailyadinbd", icon: youtube, alt: "youtube" },
  { href: "https://x.com/dailyadinbd", icon: x, alt: "x" },
];

// Utility links previously used text-sm and an 8-unit minimum height.
// Previously utility links used text-lg and a 36px minimum height.
const utilityLinkClass = "inline-flex min-h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded px-2 text-[15px] font-normal leading-normal text-slate-950 hover:bg-red-50 hover:text-red-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-700";

// Props
interface Props {
  dateTimeBn: string;
  menus: NavbarMenuItem[];
  // Previous: personalityData?: Category; // সবিশেষ category data
}

const TopBar = ({ dateTimeBn, menus }: Props) => {
  const pathname = usePathname();
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const [openSocialMediaDropdown, setOpenSocialMediaDropdown] = useState(false);
  const [todayDate, setTodayDate] = useState(dateTimeBn);
  // const personalityNews = personalityData?.position_contents?.[0] ?? null;

  // Mobile menu toggle
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openSubmenus, setOpenSubmenus] = useState<number[]>([]); // store open submenu indexes

  // Toogle menu click
  const toggleSubmenu = (index: number) => {
    setOpenSubmenus((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setOpenSocialMediaDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Set today's date based on pathname
  useEffect(() => {
    const date =
      pathname === "/home-old" ? `আজ ${TodayDate()}` : `${dateTimeBn}`;
    setTodayDate(date);
  }, [pathname, dateTimeBn]);

  // Disable background scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      // Disable background scroll
      document.body.style.overflow = "hidden";
    } else {
      // Restore scroll
      document.body.style.overflow = "";
    }

    // Cleanup (important)
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setMobileMenuOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };
    desktop.addEventListener("change", closeOnDesktop);
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      desktop.removeEventListener("change", closeOnDesktop);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [mobileMenuOpen]);

  return (
    <div className="w-full bg-white pb-2 md:pb-0 print:border-b-[#d4d4d4] print:border-b print:border-dashed border-b-red-500 border-b-2 md:border-none">
      {/* Previous masthead used a fixed 40px gap from medium screens upward. */}
      {/* Previous columns: Daily Adin, North South, and Titanic Bay, with auto-width outer tracks. */}
      <div className="z-50 flex items-center justify-between gap-2 md:gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-x-8 lg:gap-y-3 lg:border-t-2 lg:border-red-700 lg:pt-3 print:!flex print:justify-center">
        <Link
          href={"/"}
          className="relative w-28 shrink-0 overflow-hidden sm:w-40 md:w-44 lg:col-start-2 lg:row-start-1 lg:w-52 xl:h-[170px] xl:w-[360px]"
        >
          <ImageWithFallback
            src={logo}
            alt="The Daily Adin Logo"
            className="object-contain"
            priority={true}
            unoptimized
          />
        </Link>

        {/* The previous logo wrapper had no explicit minimum width. */}
        <div className="relative hidden min-w-0 md:block lg:col-start-1 lg:row-start-1 lg:w-full lg:max-w-[350px] lg:justify-self-center print:hidden">
            {/* The desktop banner previously opened in the current tab. */}
            <Link
              href="https://northsouthgroup.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="north-south-card group mx-auto flex max-w-[310px] flex-col items-center rounded-lg border border-emerald-200 bg-gradient-to-b from-white to-emerald-50 px-3 py-1.5 text-center hover:border-emerald-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
            >
          <ImageWithFallback
            src={northSouthGroupLogo}
            width={500}
            height={150}
            alt="North South Group"
            unoptimized
            priority
            className="north-south-card-logo h-[72px] w-full max-w-[270px] mix-blend-multiply object-cover"
          />
            {/* Previous tagline: প্লট বিক্রয় · স্বপ্নের আবাসন গড়ুন */}
            {/* The tagline previously sat in its own outlined box. */}
            <span className="north-south-card-tagline hidden w-full border-t border-emerald-200 pt-1 text-base font-semibold leading-snug text-emerald-950 lg:block">
              স্বপ্নের আবাসনের নিরাপদ ঠিকানা
            </span>
            <span className="hidden items-center gap-1 text-sm font-semibold text-emerald-800 group-hover:underline lg:inline-flex">
              বিস্তারিত জানতে
              <span aria-hidden="true" className="north-south-card-arrow inline-block">↗</span>
            </span>
          </Link>
          {/* <p className="text-[18px] text-center font-normal">{todayDate}</p> */}
        </div>

        {/* Titanic Bay previously appeared as a bare image on mobile. */}
        <Link href="https://www.titanicbay.com/" target="_blank" rel="noopener noreferrer" className="flex min-w-0 items-center rounded-md border border-teal-200 bg-teal-50/40 px-1.5 py-1 hover:border-teal-600 lg:hidden print:hidden" aria-label="Titanic Bay Hotel & Resort">
          <ImageWithFallback src={topbarLogo} alt="Titanic Bay" width={120} height={50} unoptimized priority className="masthead-titanic-spin h-auto w-[90px] sm:w-[120px] object-contain" />
          <span className="hidden border-l border-slate-200 pl-2 text-sm font-semibold text-teal-900 sm:block">হোটেল ও রিসোর্ট</span>
        </Link>

        <div className="flex shrink-0 items-center gap-0 sm:gap-2 lg:hidden print:hidden">
          <Link
            href="/search"
            aria-label="অনুসন্ধান"
            className="flex h-10 w-10 items-center justify-center text-black hover:text-red-600"
          >
            <FiSearch size={24} />
          </Link>
          <button
            aria-label={mobileMenuOpen ? "মেনু বন্ধ করুন" : "মেনু খুলুন"}
            aria-expanded={mobileMenuOpen}
            aria-controls={mobileMenuOpen ? "mobile-category-menu" : undefined}
            className="flex h-10 w-10 items-center justify-center"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <AiOutlineClose size={24} />
            ) : (
              <FaBars size={24} />
            )}
          </button>
        </div>

        {/* <div className="hidden lg:flex flex-col gap-2 border min-h-[85px] items-end print:hidden w-[362px] max-w-[362px]"> */}
        {/* The previous desktop utility column could shrink and wrap. */}
        <div className="hidden lg:contents print:!hidden">
          {/* Previously the logo stood alone and the date appeared on a separate line. */}
          {/* The previous sponsor card was content-width with a 120px logo. */}
          {/* The previous card was up to 365px wide and sized its height to the content. */}
          {/* The sponsor tile previously used a 122px minimum height and a 90px logo panel. */}
          {/* The previous desktop card gave most of its width to the text. */}
          {/* Previous design used a square slate card and a separate white logo panel. */}
          {/* The previous card was up to 365px wide with a 124px minimum height. */}
          <Link href="https://www.titanicbay.com/" target="_blank" rel="noopener noreferrer" className="group grid min-h-[100px] w-full max-w-[310px] grid-cols-[minmax(0,0.72fr)_minmax(0,1fr)] items-center gap-2 rounded-lg border border-teal-200 bg-gradient-to-b from-white to-teal-50 px-2.5 py-1.5 hover:border-teal-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-700 motion-safe:transition-shadow hover:shadow-sm lg:col-start-3 lg:row-start-1 lg:justify-self-center">
            <span className="grid min-h-[72px] place-items-center overflow-hidden mix-blend-multiply">
              <ImageWithFallback src={topbarLogo} alt="Titanic Bay" width={142} height={60} sizes="142px" unoptimized priority className="masthead-titanic-spin h-auto w-full object-contain" />
            </span>
            <span className="border-l border-teal-200 pl-3">
              <span className="block text-base font-bold leading-snug text-teal-950">হোটেল ও রিসোর্টে মালিকানার সুযোগ</span>
              {/* Previous description also listed stay benefits and payment terms. */}
              <span className="mt-1 block text-sm leading-snug text-slate-700">একক ও যৌথ মালিকানা, স্যুট ও ভিলা।</span>
              <span className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-teal-800">
                বিস্তারিত দেখুন
                <span aria-hidden="true" className="inline-block motion-safe:transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-focus-visible:translate-x-1">→</span>
              </span>
            </span>
          </Link>
          {/* The previous utility row used plain links and a right border after the date. */}
          {/* The utility strip previously aligned its contents to the right. */}
          {/* The previous strip wrapped and displayed the date in a gray box. */}
          {/* The previous utility row used a 24px right inset only on extra-wide screens. */}
          {/* Previously the date and utility links were centered as a single compact group. */}
          {/* The date previously shared a growing wrapper with the first utility link. */}
          {/* Previous utility strip used a full-width pale red background and a left date rule. */}
          {/* The previous strip had a rounded panel and a separate date box. */}
          {/* Previously the strip had 4px vertical padding and a 16px date. */}
          <div className="col-span-3 flex items-center justify-between gap-4 whitespace-nowrap border-t border-slate-200 bg-white px-3 xl:px-4">
            <p className="flex items-center gap-2 text-[15px] font-normal leading-normal text-slate-900">
              <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-slate-500" />
              {todayDate}
            </p>
            <div className="flex shrink-0 items-center gap-1 divide-x divide-slate-200 xl:gap-2">
              <Link
                href={`/${AJKER_PATRIKA_PAGE.slug}`}
                className={utilityLinkClass}
              >
                <RiNewspaperLine size={16} aria-hidden="true" className="text-slate-700" />
                আজকের পত্রিকা
              </Link>
            <Link
              href={"https://epaper.dailyadin.com/"}
              target="_blank"
              className={utilityLinkClass}
            >
              <IoMdPaper size={16} aria-hidden="true" className="text-slate-700" />
              ই-পেপার
            </Link>

            {/* <Link href="/converter" prefetch={false} className={utilityLinkClass}>বাংলা কনভার্টার</Link> */}

            <div
              ref={dropdownRef}
              className="relative"
              onMouseEnter={() => setOpenSocialMediaDropdown(true)}
              onMouseLeave={() => setOpenSocialMediaDropdown(false)}
            >
              <button className={utilityLinkClass}>
                <IoIosShareAlt
                  size={16}
                  aria-hidden="true"
                  className="text-slate-700"
                />
                সোশ্যাল মিডিয়া
              </button>

              {openSocialMediaDropdown && <SocialMediaDropdown />}
            </div>
            </div>
          </div>

          <div className="flex items-center gap-3 hidden">
            <div className="bg-gray-4 px-3 py-2 rounded-[5px] flex items-center gap-2">
              {socialLinks.map((item) => (
                <Link key={item.alt} target="_blank" href={item.href}>
                  <ImageWithFallback
                    src={item.icon}
                    width={22}
                    height={22}
                    alt={item.alt}
                  />
                </Link>
              ))}
            </div>
            <div className="w-auto h-full bg-gray-4 px-3 py-2 shrink-0 rounded-[5px]">
              <div className="flex items-center gap-2">
                <ImageWithFallback
                  src={globe}
                  width={24}
                  height={24}
                  alt="globe"
                />
                <p className="text-[18px] font-medium leading-none">ENG</p>
              </div>
            </div>
          </div>
          {/* --{JSON.stringify(personalityData)} */}
          {/* {personalityNews && (
            <Link className="block group overflow-hidden w-[360px] max-w-[360px]" href={personalityNews.full_url}>
              <div className="w-full grid grid-cols-5 items-center justify-center bg-gray-100 gap-2 overflow-hidden">
                <div className="col-span-2 aspect-[16/10]">
                  <ImageWithFallback
                    src={personalityNews.full_image_path}
                    height={600}
                    width={900}
                    alt={`${personalityNews.heading}`}
                    className="w-full object-cover h-full"
                  />
                </div>
                <div className="col-span-3">
                  <h4 className="p-2 group-hover:text-blue-700 text-[17px] font-semibold">
                    {personalityNews.sub_heading ? (
                      <>
                        <span className="text-red-500">
                          {personalityNews.sub_heading}
                        </span>
                        <span className="w-1.5 h-1.5 rounded-full bg-red-400 inline-block mx-1"></span>
                        <span>{personalityNews.heading}</span>
                      </>
                    ) :
                      personalityNews.heading
                    }
                  </h4>
                </div>
              </div>
            </Link>
          )} */}
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden print:hidden">
          {/* Overlay */}
          <div
            className="flex-1 bg-black/30"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Drawer */}
          <nav id="mobile-category-menu" aria-label="বিভাগসমূহ" className="h-dvh w-[min(20rem,90vw)] overflow-y-auto overscroll-contain bg-white pb-16 shadow-lg">
            {/* Header */}
            <div className="sticky top-0 bg-gray-100 px-4 py-4 flex justify-between z-50">
              <Link
                href={"/"}
                className="text-[22px] font-semibold text-black"
                onClick={() => setMobileMenuOpen(false)}
              >
                <AiOutlineHome />
              </Link>
              <button type="button" aria-label="মেনু বন্ধ করুন" onClick={() => setMobileMenuOpen(false)}>
                <AiOutlineClose size={24} />
              </button>
            </div>

            {/* Navigation */}
            <div>
              {menus &&
                menus.length > 0 &&
                menus.map((item, index) => {
                  const isOpen = openSubmenus.includes(index);

                  return (
                    <div key={index} className="border-b border-gray-200">
                      {/* Parent row */}
                      <div className="group relative flex items-stretch justify-between">
                        <Link
                          href={item.href}
                          className={`px-4 py-3 font-medium hover:bg-gray-100 transition-colors hover:text-red-500
      ${item.children ? "w-[85%]" : "w-full"}
    `}
                          aria-expanded={item.href === MORE_MENU_HREF ? isOpen : undefined}
                          onClick={(event) => {
                            if (item.href === MORE_MENU_HREF) {
                              event.preventDefault();
                              toggleSubmenu(index);
                            } else setMobileMenuOpen(false);
                          }}
                        >
                          {item.text}
                        </Link>

                        {/* Arrow */}
                        {item.children && (
                          <button
                            onClick={() => toggleSubmenu(index)}
                            className="
                            absolute
                            right-0
                            inset-y-0
                            w-[15%]
                            flex items-center justify-center
                            text-gray-500
                            transition-all
                            hover:text-red-500
                            hover:bg-gray-100
                            border-l
                          "
                          >
                            <span
                              className={`transition-transform duration-200
          ${isOpen ? "rotate-180" : ""}
        `}
                            >
                              <IoIosArrowDown />
                            </span>
                          </button>
                        )}
                      </div>

                      {/* Submenu */}
                      {item.children && isOpen && (
                        <div className="pl-4 pb-2 bg-gray-50">
                          {item.children.map((child, i) => {
                            const href = child.isCat
                              ? `${child.href}`
                              : `${item.href}/${child.href}`;
                            return (
                              <Link
                                key={i}
                                href={item.isMegaMenu ? childMenuHref(item, child) : href}
                                onClick={() => setMobileMenuOpen(false)}
                                className="block px-4 py-2 text-gray-600
                                 hover:text-red-500 hover:bg-gray-100
                                 transition-colors"
                              >
                                {child.text}
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
            </div>
          </nav>
        </div>
      )}
    </div>
  );
};

export default TopBar;
