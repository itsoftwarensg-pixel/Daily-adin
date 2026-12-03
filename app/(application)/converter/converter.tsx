"use client";

import { useRef, useState } from "react";
import { FiArrowLeft, FiArrowRight, FiRefreshCw } from "react-icons/fi";
import { convertBangla, MAX_CONVERTER_LENGTH, type ConversionDirection } from "@/lib/utils/bangla-converter";

const number = new Intl.NumberFormat("bn-BD");

export default function BanglaConverter() {
  const [unicode, setUnicode] = useState("");
  const [bijoy, setBijoy] = useState("");
  const [message, setMessage] = useState("");
  const unicodeRef = useRef<HTMLTextAreaElement>(null);
  const bijoyRef = useRef<HTMLTextAreaElement>(null);

  function convert(direction: ConversionDirection) {
    const source = direction === "unicode-to-bijoy" ? unicode : bijoy;
    if (!source.trim()) {
      setMessage("আগে নির্দিষ্ট বক্সে কিছু লেখা দিন।");
      (direction === "unicode-to-bijoy" ? unicodeRef : bijoyRef).current?.focus();
      return;
    }
    try {
      const result = convertBangla(source, direction);
      if (direction === "unicode-to-bijoy") setBijoy(result);
      else setUnicode(result);
      setMessage(direction === "unicode-to-bijoy" ? "বিজয়ে রূপান্তর হয়েছে।" : "ইউনিকোডে রূপান্তর হয়েছে।");
    } catch {
      setMessage("একবারে সর্বোচ্চ ২০,০০০ অক্ষর রূপান্তর করুন। বড় লেখা কয়েক ভাগে দিন।");
    }
  }

  function clear() {
    setUnicode("");
    setBijoy("");
    setMessage("দুই বক্সের লেখা মুছে ফেলা হয়েছে।");
    unicodeRef.current?.focus();
  }

  function editor(kind: "unicode" | "bijoy") {
    const isUnicode = kind === "unicode";
    const value = isUnicode ? unicode : bijoy;
    const title = isUnicode ? "ইউনিকোড কি-বোর্ডের লেখা এখানে পেস্ট করুন" : "বিজয় কি-বোর্ডের লেখা এখানে পেস্ট করুন";
    return (
      <section aria-labelledby={`${kind}-label`}>
        <label id={`${kind}-label`} htmlFor={`${kind}-text`} className="mb-2 block text-lg font-bold leading-snug text-[#303030] sm:text-xl">
          {title}
        </label>
        <textarea
          id={`${kind}-text`}
          ref={isUnicode ? unicodeRef : bijoyRef}
          value={value}
          onChange={(event) => { (isUnicode ? setUnicode : setBijoy)(event.target.value); setMessage(""); }}
          spellCheck={false}
          aria-describedby={`${kind}-hint`}
          style={isUnicode || !value ? undefined : { fontFamily: '"SutonnyMJ", "SutonnyOMJ", Arial, sans-serif' }}
          className="block h-[250px] w-full resize-y rounded-[5px] border border-[#aaa] bg-[#fffaf0] p-2 text-lg leading-relaxed text-[#222] shadow-sm focus:border-[#66afe9] focus:outline-none focus:ring-[3px] focus:ring-[#66afe9]/30 sm:h-[300px] sm:p-3"
        />
        <div id={`${kind}-hint`} className="sr-only">{number.format(value.length)} / {number.format(MAX_CONVERTER_LENGTH)} অক্ষর</div>
      </section>
    );
  }

  return (
    <div>
      {editor("unicode")}
      <div className="flex flex-wrap items-center justify-center gap-3 py-4 sm:py-[15px]">
        <button type="button" onClick={() => convert("unicode-to-bijoy")} className="inline-flex min-h-[38px] items-center justify-center gap-3 rounded-[4px] border border-[#2e6da4] bg-[#337ab7] px-3 py-1.5 text-base font-semibold text-white shadow-sm hover:bg-[#286090] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#23527c]">
          <FiArrowRight className="text-[#ffdf00]" aria-hidden="true" /> ইউনিকোড টু বিজয়
        </button>
        <button type="button" onClick={() => convert("bijoy-to-unicode")} className="inline-flex min-h-[38px] items-center justify-center gap-3 rounded-[4px] border border-[#4cae4c] bg-[#5cb85c] px-3 py-1.5 text-base font-semibold text-white shadow-sm hover:bg-[#449d44] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398439]">
          <FiArrowLeft className="text-[#ffdf00]" aria-hidden="true" /> বিজয় টু ইউনিকোড
        </button>
        <button type="button" onClick={clear} className="inline-flex min-h-[38px] items-center justify-center gap-3 rounded-[4px] border border-[#d43f3a] bg-[#d9534f] px-3 py-1.5 text-base font-semibold text-white shadow-sm hover:bg-[#c9302c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ac2925]">
          <FiRefreshCw className="text-[#ffdf00]" aria-hidden="true" /> মুছে ফেলুন
        </button>
      </div>
      <p role="status" aria-live="polite" className="sr-only">{message}</p>
      {editor("bijoy")}
      {/* The previous version rendered branded cards, copy/download controls, and help text. */}
    </div>
  );
}
