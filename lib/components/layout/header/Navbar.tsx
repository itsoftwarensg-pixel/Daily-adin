"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import adinLogo from "@/public/logo.png";
import { useRouter } from "next/navigation";
import { FiSearch, FiX } from "react-icons/fi";
// import { AiOutlineHome } from "react-icons/ai";
import { NavbarMenuItem } from "@/lib/types/common.types";
import { IoIosArrowDown } from "react-icons/io";

interface Props {
  menus: NavbarMenuItem[];
}

const Navbar = ({ menus }: Props) => {
  const router = useRouter();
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
      <div className="w-full h-full flex items-stretch justify-between bg-white">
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
        <div ref={searchRef} className="relative flex min-w-0 flex-1 items-stretch pr-2">
          {/* The previous single row hid items after the seventh or tenth at narrower desktop sizes. */}
          {!searchOpen ? (
            <div className="flex w-full flex-nowrap items-stretch gap-2.5 overflow-x-auto whitespace-nowrap [scrollbar-width:none] 2xl:gap-4 [&::-webkit-scrollbar]:hidden">
              {/* <Link href="/" className="text-[18px] font-semibold text-black"><AiOutlineHome /></Link> */}
              {menus &&
                menus.length > 0 &&
                menus.map((item, index) => (
                  <div
                    key={index}
                    className="flex shrink-0 flex-col justify-center"
                    onMouseEnter={() =>
                      item.children && setOpenDropdown(item.text)
                    }
                    onMouseLeave={() => item.children && setOpenDropdown(null)}
                  >
                    <Link
                      href={item.href ?? "#"}
                      // Previous: visible menu links used Next.js' default prefetch.
                      prefetch={false}
                      className={`flex min-h-11 items-center gap-1 border-b-2 border-transparent text-base font-semibold hover:border-red-700 hover:text-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-red-700 ${item.href === "/latest" ? "text-red-800" : "text-slate-950"}`}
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

                    {item.isMegaMenu &&
                      item.children &&
                      openDropdown === item.text && (
                        <div className="absolute right-0 top-full z-50 w-[600px] max-w-full">
                          <div className="grid grid-cols-3 bg-[#F4F4F4] rounded-md shadow-md z-50 overflow-hidden py-2">
                            {item.children.map((child) => (
                              <Link
                                key={child.text}
                                href={`/${child.href}`}
                                className="block px-5 py-2 hover:bg-red-100 hover:text-red-600 font-medium"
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
