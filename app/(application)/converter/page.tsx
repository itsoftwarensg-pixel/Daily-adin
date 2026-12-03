import type { Metadata } from "next";
import Container from "@/lib/components/common/container";
import BanglaConverter from "./converter";

export const metadata: Metadata = {
  title: "বাংলা কনভার্টার | ইউনিকোড টু বিজয় | দৈনিক এদিন",
  description: "দৈনিক এদিন বাংলা কনভার্টার দিয়ে ইউনিকোড থেকে বিজয় এবং বিজয় থেকে ইউনিকোডে বাংলা লেখা রূপান্তর করুন। কপি ও টেক্সট ডাউনলোড সুবিধা।",
  alternates: { canonical: "https://dailyadin.com/converter" },
};

export default function ConverterPage() {
  return (
    <Container>
      <div className="mx-auto max-w-5xl py-7 sm:py-10">
        <header className="mb-6 border-b border-gray-200 pb-5">
          <p className="mb-2 text-base font-semibold text-red-700">দৈনিক এদিন · লেখার সরঞ্জাম</p>
          <h1 className="text-3xl font-bold text-black sm:text-4xl">বাংলা কনভার্টার</h1>
          <p className="mt-3 text-lg leading-relaxed text-gray-700">ইউনিকোড থেকে বিজয়, কিংবা বিজয় থেকে ইউনিকোড—আপনার বাংলা লেখা রূপান্তর করুন।</p>
        </header>
        <BanglaConverter />
        <section aria-labelledby="converter-help" className="mt-8 border-t border-gray-200 pt-6 text-base leading-relaxed text-gray-700">
          <h2 id="converter-help" className="mb-3 text-xl font-bold text-black">যেভাবে ব্যবহার করবেন</h2>
          <ol className="list-decimal space-y-2 pl-6">
            <li>অভ্র বা অন্য ইউনিকোড কিবোর্ডের লেখা উপরের বক্সে পেস্ট করে ‘ইউনিকোড টু বিজয়’ চাপুন।</li>
            <li>বিজয় / SutonnyMJ-এর লেখা নিচের বক্সে পেস্ট করে ‘বিজয় টু ইউনিকোড’ চাপুন।</li>
            <li>রূপান্তরিত লেখা কপি করুন অথবা .txt ফাইল হিসেবে ডাউনলোড করুন।</li>
          </ol>
          <p className="mt-4">বিজয়ের লেখা বাংলায় দেখতে আপনার কম্পিউটারে SutonnyMJ ফন্ট থাকতে হবে। Word বা প্রকাশনার সফটওয়্যারে বিজয়ের ফলাফল পেস্ট করে ওই ফন্ট নির্বাচন করুন।</p>
          <p className="mt-2">বিজয় থেকে রূপান্তরের সময় শুধু বাংলা অংশ দিন। একই বক্সের ইংরেজি লেখাও বিজয় কোড হিসেবে বদলে যেতে পারে। এটি সাধারণ টেক্সটের কনভার্টার; ডকুমেন্টের ফরম্যাট সংরক্ষণ করে না।</p>
        </section>
      </div>
    </Container>
  );
}
