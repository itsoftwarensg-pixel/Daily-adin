"use client";

import React, { useEffect, useState } from "react";
import { BiSearchAlt2 } from "react-icons/bi";
import { ArchiveType } from "@/lib/types/archive.types";
import { UpazilaType } from "@/lib/types/district.page";
import { DivisionType } from "@/lib/types/district.page";
import { CategoryType } from "@/lib/types/category.page";
import { DistrictType } from "@/lib/types/division.page";
import Container from "@/lib/components/common/container";
import Advertisement from "@/lib/components/common/advertisement";
import { getSearchArchiveAction } from "@/app/actions/archive";
import { getDistrictByDivisionIdAction } from "@/app/actions/division";
import { getUpazilasByDistrictIdAction } from "@/app/actions/district";
import NewsItemArchive from "@/lib/components/common/news-elements/news-item-archive";
import NoContentFound from "@/lib/components/no-content-found";

interface PropsType {
  divisionList: DivisionType[];
  categoryList: CategoryType[];
  archiveSearchResult: {
    from: number;
    per_page: number;
    current_page: number;
    last_page: number;
    to: number;
    total: number;
    data: ArchiveType[];
  };
}

const ArchivePage = ({ divisionList, categoryList, archiveSearchResult }: PropsType) => {
  const [contents, setContents] = useState<ArchiveType[]>(archiveSearchResult.data ?? []);
  const [currentPage, setCurrentPage] = useState(archiveSearchResult.current_page ?? 1);
  const [lastPage, setLastPage] = useState(archiveSearchResult.last_page ?? 1);
  const [perPage, setPerPage] = useState(archiveSearchResult.per_page || 12);
  const [loading, setLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedDivision, setSelectedDivision] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedUpazila, setSelectedUpazila] = useState("");
  const [districtList, setDistrictList] = useState<DistrictType[]>([]);
  const [upazilaList, setUpazilaList] = useState<UpazilaType[]>([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useEffect(() => {
    if (!selectedDivision) {
      setDistrictList([]);
      setSelectedDistrict("");
      setUpazilaList([]);
      setSelectedUpazila("");
      return;
    }
    getDistrictByDivisionIdAction(Number(selectedDivision)).then(setDistrictList);
    setSelectedDistrict("");
    setUpazilaList([]);
    setSelectedUpazila("");
  }, [selectedDivision]);

  useEffect(() => {
    if (!selectedDistrict) {
      setUpazilaList([]);
      setSelectedUpazila("");
      return;
    }
    getUpazilasByDistrictIdAction(Number(selectedDistrict)).then(setUpazilaList);
    setSelectedUpazila("");
  }, [selectedDistrict]);

  const search = async (page = 1, append = false) => {
    setLoading(true);
    try {
      const result = await getSearchArchiveAction(
        page,
        perPage,
        startDate || undefined,
        endDate || undefined,
        selectedCategory ? Number(selectedCategory) : undefined,
        selectedDivision ? Number(selectedDivision) : undefined,
        selectedDistrict ? Number(selectedDistrict) : undefined,
        selectedUpazila ? Number(selectedUpazila) : undefined
      );
      setContents((previous) => append ? [...previous, ...(result?.data ?? [])] : (result?.data ?? []));
      setCurrentPage(result?.current_page ?? page);
      setLastPage(result?.last_page ?? page);
      setPerPage(result?.per_page || perPage);
    } catch (error) {
      console.error("Error loading archives:", error);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setStartDate("");
    setEndDate("");
    setSelectedCategory("");
    setSelectedDivision("");
    setSelectedDistrict("");
    setSelectedUpazila("");
    setDistrictList([]);
    setUpazilaList([]);
    setLoading(true);
    getSearchArchiveAction(1, perPage).then((result) => {
      setContents(result?.data ?? []);
      setCurrentPage(result?.current_page ?? 1);
      setLastPage(result?.last_page ?? 1);
    }).finally(() => setLoading(false));
  };

  const inputClass = "w-full min-w-0 rounded border border-slate-300 bg-white px-3 py-2.5 text-base text-slate-800 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100";

  return (
    <div className="py-6 md:py-8">
      <Container>
        <div className="mx-auto max-w-[1280px]">
          <div className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1fr)_160px]">
            <main className="min-w-0">
              <h1 className="mb-6 text-3xl font-bold text-black md:text-[34px]">দৈনিক এদিন - আর্কাইভ</h1>

              <section aria-label="আর্কাইভ খুঁজুন" className="mb-8">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  <label className="sr-only" htmlFor="archive-start-date">তারিখ হতে</label>
                  <div className="relative">
                    <label htmlFor="archive-start-date" className={`pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 bg-white text-sm ${startDate ? "hidden" : "text-slate-600"}`}>তারিখ হতে</label>
                    <input id="archive-start-date" type="date" value={startDate} max={endDate || undefined} onChange={(event) => setStartDate(event.target.value)} onClick={(event) => event.currentTarget.showPicker()} className={`${inputClass} cursor-pointer date-input-bangla`} aria-label="তারিখ হতে" />
                  </div>
                  <label className="sr-only" htmlFor="archive-end-date">তারিখ পর্যন্ত</label>
                  <div className="relative">
                    <label htmlFor="archive-end-date" className={`pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 bg-white text-sm ${endDate ? "hidden" : "text-slate-600"}`}>তারিখ পর্যন্ত</label>
                    <input id="archive-end-date" type="date" value={endDate} min={startDate || undefined} onChange={(event) => setEndDate(event.target.value)} onClick={(event) => event.currentTarget.showPicker()} className={`${inputClass} cursor-pointer date-input-bangla`} aria-label="তারিখ পর্যন্ত" />
                  </div>
                  <label className="sr-only" htmlFor="archive-category">ক্যাটাগরি</label>
                  <select id="archive-category" value={selectedCategory} onChange={(event) => setSelectedCategory(event.target.value)} className={inputClass}>
                    <option value="">সব ক্যাটাগরি</option>
                    {categoryList.map((category) => <option key={category.id} value={category.id}>{category?.name_bn ?? category?.name}</option>)}
                  </select>
                </div>

                <details className="mt-3">
                  <summary className="w-fit cursor-pointer text-sm text-slate-600 hover:text-orange-600">এলাকা দিয়ে খুঁজুন</summary>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <select aria-label="বিভাগ" value={selectedDivision} onChange={(event) => setSelectedDivision(event.target.value)} className={inputClass}>
                      <option value="">সব বিভাগ</option>
                      {divisionList.map((item) => <option key={item.id} value={item.id}>{item.name_bn}</option>)}
                    </select>
                    <select aria-label="জেলা" value={selectedDistrict} onChange={(event) => setSelectedDistrict(event.target.value)} disabled={!selectedDivision} className={`${inputClass} disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400`}>
                      <option value="">সব জেলা</option>
                      {districtList.map((item) => <option key={item.id} value={item.id}>{item.name_bn ?? item.name}</option>)}
                    </select>
                    <select aria-label="উপজেলা" value={selectedUpazila} onChange={(event) => setSelectedUpazila(event.target.value)} disabled={!selectedDistrict} className={`${inputClass} disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400`}>
                      <option value="">সব উপজেলা</option>
                      {upazilaList.map((item) => <option key={item.id} value={item.id}>{item.name_bn ?? item.name}</option>)}
                    </select>
                  </div>
                </details>

                <div className="mt-4 flex justify-center gap-3">
                  <button type="button" onClick={reset} disabled={loading} className="rounded px-4 py-2.5 text-slate-600 hover:bg-slate-100 disabled:opacity-50">রিসেট</button>
                  <button type="button" onClick={() => search()} disabled={loading} className="flex min-w-52 items-center justify-center gap-2 bg-red-600 px-8 py-2.5 text-lg font-semibold text-white transition hover:bg-red-700 disabled:opacity-60">
                    <BiSearchAlt2 size={21} />{loading ? "খোঁজা হচ্ছে..." : "খুঁজুন"}
                  </button>
                </div>
              </section>

              <section aria-label="সংরক্ষিত সংবাদ" className="grid grid-cols-1 gap-x-5 md:grid-cols-2">
                {contents.length > 0 ? contents.map((item) => <NewsItemArchive key={item.id} newsItem={item} />) : <div className="col-span-full py-10"><NoContentFound /></div>}
              </section>

              {currentPage < lastPage && contents.length > 0 && (
                <div className="flex justify-center py-6">
                  <button type="button" onClick={() => search(currentPage + 1, true)} disabled={loading} className="rounded bg-orange-500 px-6 py-2.5 font-semibold text-white hover:bg-orange-600 disabled:opacity-50">
                    {loading ? "লোড হচ্ছে..." : "আরও দেখুন"}
                  </button>
                </div>
              )}
            </main>

            <aside className="hidden xl:block" aria-label="বিজ্ঞাপন">
              <div className="sticky top-4"><Advertisement width={160} height={600} label="বিজ্ঞাপন" /></div>
            </aside>
          </div>
        </div>
      </Container>
    </div>
  );
};

export default ArchivePage;
