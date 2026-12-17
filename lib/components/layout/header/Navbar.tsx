"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import adinLogo from "@/public/logo.png";
import { usePathname } from "next/navigation";
import { FiSearch, FiX } from "react-icons/fi";
// import { AiOutlineHome } from "react-icons/ai";
import { NavbarMenuItem } from "@/lib/types/common.types";
import { IoIosArrowDown } from "react-icons/io";
import { childMenuHref, MORE_MENU_HREF } from "./menu-order";

interface Props {
  menus: NavbarMenuItem[];
}

const Navbar = ({ menus }: Props) => {
  const pathname = usePathname();
  const searchRef = useRef<HTMLDivElement>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [showCompactLogo, setShowCompactLogo] = useState(false);

  useEffect(() => {
    const masthead = document.querySelector("[data-adin-masthead]");
    if (!masthead) return;

    const observer = new IntersectionObserver(([entry]) => {
      setShowCompactLogo(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0);
    });
    observer.observe(masthead);
    return () => observer.disconnect();
  }, []);

  const submitSearch = () => {
    const url = `/search?q=${encodeURIComponent(searchQuery.trim())}`;

    // Force full page reload
    window.location.href = url;

    closeSearch();
  };

  const closeSearch = () => {
    setSearchOpen(false);
    setSearchQuery("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") submitSearch();
  };

  // Close search when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchOpen &&
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        closeSearch();
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeSearch();
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [searchOpen]);

  return (
    <div className="w-full flex flex-col items-start justify-between gap-3 print:hidden">
      <div className="w-full h-full flex items-stretch justify-between bg-slate-50">
        {showCompactLogo && (
          <Link
            href="/"
            aria-label="দৈনিক এদিন হোমপেজ"
            prefetch={false}
            className="mr-3 flex min-h-11 shrink-0 items-center border-r border-slate-200 pr-3 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-red-700"
          >
            <Image src={adinLogo} alt="" width={68} height={32} sizes="68px" className="h-auto w-[68px] object-contain" />
          </Link>
        )}
        {/* Dropdowns previously closed as soon as the pointer left an individual tab. */}
        <div ref={searchRef} className="relative flex min-w-0 flex-1 items-stretch pr-2" onMouseLeave={() => setOpenDropdown(null)}>
          {/* The previous single row hid items after the seventh or tenth at narrower desktop sizes. */}
          {/* Previously the links occupied only the left side of the row. */}
          {!searchOpen ? (
            <div className="flex w-full flex-nowrap items-stretch justify-between gap-2 overflow-x-auto whitespace-nowrap [scrollbar-width:none] lg:gap-3 [&::-webkit-scrollbar]:hidden">
              {/* <Link href="/" className="text-[18px] font-semibold text-black"><AiOutlineHome /></Link> */}
              {menus &&
                menus.length > 0 &&
                menus.map((item, index) => (
                  <div
                    key={index}
                    className="flex flex-1 shrink-0 basis-auto flex-col justify-center"
                    onMouseEnter={() =>
                      setOpenDropdown(item.children ? item.text : null)
                    }
                    onBlur={(event) => {
                      if (!event.currentTarget.contains(event.relatedTarget)) setOpenDropdown(null);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Escape") setOpenDropdown(null);
                    }}
                  >
                    <Link
                      href={item.href ?? "#"}
                      aria-expanded={item.href === MORE_MENU_HREF ? openDropdown === item.text : undefined}
                      onClick={item.href === MORE_MENU_HREF ? (event) => {
                        event.preventDefault();
                        setOpenDropdown(item.text);
                      } : undefined}
                      // Previous: visible menu links used Next.js' default prefetch.
                      prefetch={false}
                      aria-current={pathname === item.href ? "page" : undefined}
                      // Previously the labels used text-base and a flat hover background.
                      className={`flex min-h-12 items-center justify-center gap-1.5 rounded-t-md border-b-2 px-2 text-[17px] font-bold leading-normal transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-900 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-red-700 xl:text-lg ${pathname === item.href || openDropdown === item.text ? "border-red-700 bg-red-50 text-red-900" : "border-transparent text-slate-950"}`}
                    >
                      {item.text}
                      {item.children && (
                        <IoIosArrowDown
                          size={14}
                          className={`${openDropdown === item.text ? "rotate-180" : ""
                            } transition-all`}
                        />
                      )}
                    </Link>

                    {!item.isMegaMenu &&
                      item.children &&
                      openDropdown === item.text && (
                        <div className="absolute top-full z-50 w-36 rounded-md bg-[#F4F4F4] py-2 shadow-md">
                          {item.children.map((child) => {
                            const href = child.isCat
                              ? `${child.href}`
                              : `${item.href}/${child.href}`;
                            return (
                              <Link
                                key={child.text}
                                href={href}
                                className="block px-5 py-2 hover:bg-red-100 hover:text-red-600 font-medium"
                              >
                                {child.text}
                              </Link>
                            );
                          })}
                        </div>
                      )}

                    {/* The right-aligned panel previously sat away from its trigger. */}
                    {item.isMegaMenu &&
                      item.children &&
                      openDropdown === item.text && (
                        <div className="absolute inset-x-0 top-full z-50 max-h-[65vh] overflow-y-auto rounded-b-lg border border-slate-200 border-t-2 border-t-red-700 bg-white p-3 shadow-lg">
                          {/* Previous links used small text and a tighter grid gap. */}
                          <div className="grid grid-cols-2 gap-x-4 gap-y-1 lg:grid-cols-3 xl:grid-cols-4">
                            {item.children.map((child) => (
                              <Link
                              key={child.href}
                              href={childMenuHref(item, child)}
                              prefetch={false}
                                onClick={() => setOpenDropdown(null)}
                                className="flex min-h-11 items-center whitespace-normal rounded-md px-3 py-2 text-base font-semibold leading-relaxed text-slate-900 hover:bg-red-50 hover:text-red-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-700"
                              >
                                {child.text}
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}
                  </div>
                ))}
            </div>
          ) : (
            <div className="flex items-center w-full gap-2">
              <input
                autoFocus
                type="text"
                placeholder="সংবাদ খুঁজুন..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1 px-4 py-1 rounded-md text-sm focus:outline-none"
              />
              <button onClick={closeSearch} className="text-black shrink-0">
                <FiX size={24} />
              </button>
              {/* Search icon */}

              <div className="flex items-center justify-between">
                <a href={`/search?q=${encodeURIComponent(searchQuery.trim())}`}
                  className="group px-3 py-2 w-12 border-l border-r border-gray-200 ml-auto cursor-pointer"
                >
                  <FiSearch
                    size={24}
                    className="text-black group-hover:text-gray-600"
                  />
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Search icon */}
        {!searchOpen &&
          <div className="flex items-center justify-between">
            <div
              className="group px-3 py-2 w-12 border-l border-r border-gray-200 ml-auto cursor-pointer"
              onClick={() => setSearchOpen(true)}
            >
              <FiSearch
                size={24}
                className="text-black group-hover:text-gray-600"
              />
            </div>
          </div>
        }
      </div>
    </div>
  );
};

export default Navbar;
