import type { Metadata } from "next";
// import Image from "next/image";
import Container from "@/lib/components/common/container";
import BanglaConverter from "./converter";

export const metadata: Metadata = {
  title: "বাংলা কনভার্টার | ইউনিকোড টু বিজয় | দৈনিক এদিন",
  description: "দৈনিক এদিন বাংলা কনভার্টার দিয়ে ইউনিকোড থেকে বিজয় এবং বিজয় থেকে ইউনিকোডে বাংলা লেখা রূপান্তর করুন।",
  alternates: { canonical: "https://dailyadin.com/converter" },
};

export default function ConverterPage() {
  return (
    // Previously the converter used a solid gray page background.
    <div className="min-h-[calc(100vh-9rem)] border-t-2 border-red-700 bg-slate-50 py-5 sm:py-7">
      <Container>
        <div className="mx-auto max-w-[1110px]">
          {/* Previous page-level logo repeated the masthead.
          <div className="mb-5 flex justify-center sm:mb-6">
            <Image
              src="/logo.png"
              width={270}
              height={78}
              priority
              alt="দৈনিক এদিন"
              className="h-auto w-[190px] object-contain sm:w-[250px]"
            />
          </div>
          */}
          <h1 className="mb-4 border-b border-slate-200 pb-3 text-2xl font-bold text-slate-950 sm:text-3xl">বাংলা কনভার্টার</h1>
          <BanglaConverter />
        </div>
      </Container>
      {/* Previous implementation kept inactive per project instructions:
      <div className="mx-auto max-w-5xl py-7 sm:py-10">
        <header className="mb-6 border-b border-gray-200 pb-5">
          <p className="mb-2 text-base font-semibold text-red-700">দৈনিক এদিন · লেখার সরঞ্জাম</p>
          <h1 className="text-3xl font-bold text-black sm:text-4xl">বাংলা কনভার্টার</h1>
          <p className="mt-3 text-lg leading-relaxed text-gray-700">ইউনিকোড থেকে বিজয়, কিংবা বিজয় থেকে ইউনিকোড—আপনার বাংলা লেখা রূপান্তর করুন।</p>
        </header>
        <BanglaConverter />
        <section className="mt-8 border-t border-gray-200 pt-6 text-base leading-relaxed text-gray-700">
          <h2 className="mb-3 text-xl font-bold text-black">যেভাবে ব্যবহার করবেন</h2>
          <p>দুইটি লেখার বক্সে বাংলা লিখুন বা পেস্ট করুন এবং প্রয়োজনীয় রূপান্তর বাটনে চাপুন।</p>
        </section>
      </div>
      */}
    </div>
  );
}
