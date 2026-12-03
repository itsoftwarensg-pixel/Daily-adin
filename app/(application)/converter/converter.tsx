"use client";

import { useRef, useState } from "react";
import { FiCopy, FiDownload, FiTrash2 } from "react-icons/fi";
import { convertBangla, MAX_CONVERTER_LENGTH, type ConversionDirection } from "@/lib/utils/bangla-converter";

const buttonClass = "inline-flex min-h-11 items-center justify-center gap-2 rounded border border-gray-300 px-3 py-2 text-base font-medium text-gray-800 hover:bg-gray-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:cursor-not-allowed disabled:opacity-40";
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
      setMessage(direction === "unicode-to-bijoy" ? "বিজয়ে রূপান্তর হয়েছে। নিচের বক্স থেকে কপি করুন।" : "ইউনিকোডে রূপান্তর হয়েছে। উপরের বক্স থেকে কপি করুন।");
    } catch {
      setMessage("একবারে সর্বোচ্চ ২০,০০০ অক্ষর রূপান্তর করুন। বড় লেখা কয়েক ভাগে দিন।");
    }
  }

  async function copy(kind: "unicode" | "bijoy") {
    const text = kind === "unicode" ? unicode : bijoy;
    try {
      await navigator.clipboard.writeText(text);
      setMessage(`${kind === "unicode" ? "ইউনিকোড" : "বিজয়"} লেখা কপি হয়েছে।`);
    } catch {
      const field = (kind === "unicode" ? unicodeRef : bijoyRef).current;
      field?.focus();
      field?.select();
      setMessage("স্বয়ংক্রিয় কপি হয়নি। লেখা নির্বাচন করা হয়েছে—Ctrl/Cmd+C চাপুন অথবা মোবাইলের কপি অপশন ব্যবহার করুন।");
    }
  }

  function download(kind: "unicode" | "bijoy") {
    const blob = new Blob([kind === "unicode" ? unicode : bijoy], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `dailyadin-${kind}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage("টেক্সট ফাইল ডাউনলোড শুরু হয়েছে।");
  }

  function editor(kind: "unicode" | "bijoy") {
    const isUnicode = kind === "unicode";
    const value = isUnicode ? unicode : bijoy;
    const title = isUnicode ? "ইউনিকোড" : "বিজয়";
    return (
      <section className="overflow-hidden rounded border border-gray-300 bg-white" aria-labelledby={`${kind}-label`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-gray-50 px-4 py-3 sm:px-5">
          <label id={`${kind}-label`} htmlFor={`${kind}-text`} className="text-xl font-bold text-black">
            {title} <span className="ml-2 text-sm font-normal text-gray-600">{isUnicode ? "অভ্র / Unicode" : "SutonnyMJ / Bijoy 2000"}</span>
          </label>
          <div className="flex gap-2">
            <button type="button" className={buttonClass} disabled={!value} onClick={() => copy(kind)} aria-label={`${title} লেখা কপি করুন`}><FiCopy aria-hidden="true" />কপি</button>
            <button type="button" className={buttonClass} disabled={!value} onClick={() => download(kind)} aria-label={`${title} লেখা ডাউনলোড করুন`}><FiDownload aria-hidden="true" /><span className="hidden sm:inline">ডাউনলোড</span></button>
          </div>
        </div>
        <textarea
          id={`${kind}-text`}
          ref={isUnicode ? unicodeRef : bijoyRef}
          value={value}
          onChange={(event) => { (isUnicode ? setUnicode : setBijoy)(event.target.value); setMessage(""); }}
          spellCheck={false}
          aria-describedby={`${kind}-hint`}
          placeholder={isUnicode ? "ইউনিকোডে লেখা এখানে লিখুন বা পেস্ট করুন…" : "বিজয়ের লেখা এখানে পেস্ট করুন…"}
          style={isUnicode || !value ? undefined : { fontFamily: '"SutonnyMJ", "SutonnyOMJ", Arial, sans-serif' }}
          className="block min-h-56 w-full resize-y bg-white p-4 text-xl leading-relaxed text-black placeholder:text-base placeholder:text-gray-500 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-red-700 sm:p-5"
        />
        <div id={`${kind}-hint`} className="flex flex-wrap justify-between gap-1 border-t border-gray-200 px-4 py-2 text-sm text-gray-600 sm:px-5">
          <span>{isUnicode ? "ওয়েবসাইট, ইমেইল ও সামাজিক মাধ্যমে ব্যবহারের জন্য" : "প্রিন্ট ও প্রকাশনার কাজে ব্যবহারের জন্য"}</span>
          <span className={value.length > MAX_CONVERTER_LENGTH ? "font-semibold text-red-700" : ""}>{number.format(value.length)} / {number.format(MAX_CONVERTER_LENGTH)} অক্ষর</span>
        </div>
      </section>
    );
  }

  return (
    <div>
      <p className="mb-4 text-sm text-gray-600">লেখা এই ব্রাউজারেই রূপান্তর হয়; সার্ভারে পাঠানো বা সংরক্ষণ করা হয় না।</p>
      {editor("unicode")}
      <div className="flex flex-wrap items-center justify-center gap-3 py-5">
        <button type="button" onClick={() => convert("unicode-to-bijoy")} className={`${buttonClass} !border-red-700 !bg-red-700 !px-5 !text-white hover:!bg-red-800`}>ইউনিকোড টু বিজয়</button>
        <button type="button" onClick={() => convert("bijoy-to-unicode")} className={`${buttonClass} !border-gray-800 !bg-gray-800 !px-5 !text-white hover:!bg-black`}>বিজয় টু ইউনিকোড</button>
        <button type="button" disabled={!unicode && !bijoy} className={buttonClass} onClick={() => { setUnicode(""); setBijoy(""); setMessage("দুটি বক্সের লেখা মুছে ফেলা হয়েছে।"); unicodeRef.current?.focus(); }}><FiTrash2 aria-hidden="true" />মুছে ফেলুন</button>
      </div>
      <p role="status" aria-live="polite" className="mb-3 min-h-6 text-center text-base font-medium text-red-800">{message}</p>
      {editor("bijoy")}
    </div>
  );
}
