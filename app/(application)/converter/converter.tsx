"use client";

import { useEffect, useRef, useState } from "react";
import { FiArrowDown, FiArrowUp, FiMaximize2, FiRefreshCw } from "react-icons/fi";
import { convertBangla, MAX_CONVERTER_LENGTH, type ConversionDirection } from "@/lib/utils/bangla-converter";

const number = new Intl.NumberFormat("bn-BD");
const draftKey = "dailyadin-bangla-converter-draft";
const toolClass = "rounded border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-semibold text-slate-800 hover:border-red-300 hover:text-red-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-700 disabled:opacity-40";
type EditorKind = "unicode" | "bijoy";

function wordDocument(value: string, kind: EditorKind) {
  const text = value.replace(/\r\n?/g, "\n").replace(/[\\{}\n\t\u0080-\uFFFF]/g, (character) => {
    if (character === "\n") return "\\par\n";
    if (character === "\t") return "\\tab ";
    const code = character.charCodeAt(0);
    return code < 128 ? `\\${character}` : `\\u${code > 32767 ? code - 65536 : code}?`;
  });
  const font = kind === "bijoy" ? "SutonnyMJ" : "Nirmala UI";
  return new File([`{\\rtf1\\ansi\\uc1{\\fonttbl{\\f0 ${font};}}\\f0\\fs28 ${text}}`], `daily-adin-${kind}.rtf`, { type: "application/rtf" });
}

export default function BanglaConverter() {
  const [unicode, setUnicode] = useState("");
  const [bijoy, setBijoy] = useState("");
  const [message, setMessage] = useState("");
  const [draftLoaded, setDraftLoaded] = useState(false);
  const [expanded, setExpanded] = useState<EditorKind | null>(null);
  // The previous Bijoy preview was read-only and decoded from the result on every update.
  const [bijoyPreview, setBijoyPreview] = useState<string | null>(null);
  const unicodeRef = useRef<HTMLTextAreaElement>(null);
  const bijoyRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(draftKey);
      if (raw) {
        const draft = JSON.parse(raw);
        if (typeof draft?.unicode === "string") setUnicode(draft.unicode);
        if (typeof draft?.bijoy === "string") {
          setBijoy(draft.bijoy);
          if (typeof draft.bijoyPreview === "string" && draft.bijoyPreview.length <= MAX_CONVERTER_LENGTH) {
            setBijoyPreview(draft.bijoyPreview);
          } else if (draft.bijoy && draft.bijoy.length <= MAX_CONVERTER_LENGTH) {
            setBijoyPreview(convertBangla(draft.bijoy, "bijoy-to-unicode"));
          }
        }
      }
    } catch {
      // Conversion also works when browser storage is unavailable.
    }
    setDraftLoaded(true);
  }, []);

  useEffect(() => {
    if (!draftLoaded) return;
    try {
      if (unicode || bijoy) localStorage.setItem(draftKey, JSON.stringify({ unicode, bijoy, bijoyPreview }));
      else localStorage.removeItem(draftKey);
    } catch {
      // Keep the active text when browser storage is unavailable.
    }
  }, [draftLoaded, unicode, bijoy, bijoyPreview]);

  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setMessage("লেখা কপি হয়েছে।");
    } catch {
      setMessage("কপি করা যায়নি। লেখা নির্বাচন করে কপি করুন।");
    }
  }

  function download(file: File) {
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = file.name;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage("Word ফাইল ডাউনলোড শুরু হয়েছে।");
  }

  async function share(file: File) {
    if (!navigator.canShare?.({ files: [file] })) {
      download(file);
      return;
    }
    try {
      await navigator.share({ files: [file] });
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setMessage("শেয়ার করা যায়নি। Word ফাইলটি ডাউনলোড করে পাঠাতে পারেন।");
      }
    }
  }

  function convert(direction: ConversionDirection) {
    const source = direction === "unicode-to-bijoy" ? unicode : bijoy;
    if (!source.trim()) {
      setMessage("আগে নির্দিষ্ট বক্সে কিছু লেখা দিন।");
      (direction === "unicode-to-bijoy" ? unicodeRef : bijoyRef).current?.focus();
      return;
    }
    try {
      const result = convertBangla(source, direction);
      if (direction === "unicode-to-bijoy") {
        setBijoy(result);
        setBijoyPreview(source);
      }
      else setUnicode(result);
      setMessage(direction === "unicode-to-bijoy" ? "বিজয়ে রূপান্তর হয়েছে।" : "ইউনিকোডে রূপান্তর হয়েছে।");
    } catch {
      setMessage("একবারে সর্বোচ্চ ২০,০০০ অক্ষর রূপান্তর করুন। বড় লেখা কয়েক ভাগে দিন।");
    }
  }

  function clear() {
    if ((unicode || bijoy) && !window.confirm("দুই ঘরের লেখা ও সংরক্ষিত খসড়া মুছে ফেলবেন?")) return;
    setUnicode("");
    setBijoy("");
    setBijoyPreview(null);
    setMessage("দুই বক্সের লেখা মুছে ফেলা হয়েছে।");
    unicodeRef.current?.focus();
  }

  function editor(kind: EditorKind) {
    const isUnicode = kind === "unicode";
    const value = isUnicode ? unicode : bijoy;
    const isPreview = !isUnicode && bijoyPreview !== null;
    // Previous labels described pasting instead of identifying each editor.
    const title = isUnicode ? "ইউনিকোড বাংলা" : "বিজয় ক্লাসিক";
    const displayedText = isPreview ? bijoyPreview : value;
    function setValue(text: string) {
      if (isUnicode) setUnicode(text);
      else if (isPreview) {
        if (text.length > MAX_CONVERTER_LENGTH) {
          setMessage("সর্বোচ্চ ২০,০০০ অক্ষর লিখতে পারবেন।");
          return;
        }
        setBijoy(convertBangla(text, "unicode-to-bijoy"));
        setBijoyPreview(text);
      } else setBijoy(text);
      setMessage("");
    }

    function toggleBijoyView() {
      if (isPreview) setBijoyPreview(null);
      else if (bijoy.length <= MAX_CONVERTER_LENGTH) setBijoyPreview(convertBangla(bijoy, "bijoy-to-unicode"));
      else setMessage("বাংলায় দেখতে বিজয় কোডটি ছোট অংশে ভাগ করুন।");
      ref.current?.focus();
    }
    const ref = isUnicode ? unicodeRef : bijoyRef;
    const isExpanded = expanded === kind;
    const words = displayedText.trim() ? displayedText.trim().split(/\s+/u).length : 0;
    const paragraphs = displayedText.split(/\r?\n/).filter((line) => line.trim()).length;

    function moveCursor(toEnd: boolean) {
      const field = ref.current;
      if (!field) return;
      const position = toEnd ? field.value.length : 0;
      field.focus({ preventScroll: true });
      field.setSelectionRange(position, position);
      field.scrollTop = toEnd ? field.scrollHeight : 0;
    }

    function changeLineGap(add: boolean) {
      setValue(displayedText.replace(/(\S[^\S\r\n]*)(?:\r?\n[^\S\r\n]*)+(?=\S)/g, add ? "$1\n\n" : "$1\n"));
    }
    return (
      <section aria-labelledby={`${kind}-label`} className={isExpanded ? "fixed inset-0 z-[100] flex flex-col overflow-y-auto bg-white p-4 sm:p-6" : "overflow-hidden rounded-md border border-slate-200 bg-white"} onKeyDown={(event) => { if (event.key === "Escape" && isExpanded) setExpanded(null); }}>
        {/* The editor label and expand control previously appeared in separate rows. */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2 sm:px-4">
          <label id={`${kind}-label`} htmlFor={`${kind}-text`} className="border-l-[3px] border-red-700 pl-2 text-lg font-bold text-slate-950">
            {title}
          </label>
          <div className="flex flex-wrap justify-end gap-2">
            {!isUnicode && (
              <button type="button" className={toolClass} aria-pressed={isPreview} disabled={!bijoy && !isPreview} onClick={toggleBijoyView}>
                {isPreview ? "বিজয় কোড সম্পাদনা" : "বাংলায় দেখুন"}
              </button>
            )}
            <button type="button" className={`${toolClass} inline-flex items-center gap-1.5`} onClick={() => setExpanded(isExpanded ? null : kind)}>
              <FiMaximize2 aria-hidden="true" /> {isExpanded ? "ছোট করুন" : "বড় করে লিখুন"}
            </button>
          </div>
        </div>
        <textarea
          id={`${kind}-text`}
          ref={isUnicode ? unicodeRef : bijoyRef}
          value={displayedText}
          onChange={(event) => setValue(event.target.value)}
          onCopy={(event) => {
            if (!isPreview) return;
            const { selectionStart, selectionEnd } = event.currentTarget;
            if (selectionStart === selectionEnd) return;
            event.preventDefault();
            event.clipboardData.setData("text/plain", selectionStart === 0 && selectionEnd === displayedText.length
              ? bijoy
              : convertBangla(displayedText.slice(selectionStart, selectionEnd), "unicode-to-bijoy"));
          }}
          spellCheck={false}
          aria-describedby={`${kind}-hint`}
          // Previously the Bijoy output always depended on a locally installed legacy font.
          style={isUnicode || isPreview || !value ? undefined : { fontFamily: '"SutonnyMJ", "SutonnyOMJ", Arial, sans-serif' }}
          className={`block w-full bg-white px-3 py-2.5 text-lg leading-relaxed text-slate-950 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-red-700 sm:px-4 ${isExpanded ? "min-h-40 flex-1 resize-none" : "h-56 resize-y sm:h-64"}`}
        />
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 bg-slate-50 px-3 py-2 sm:px-4">
          {/* The five primary actions previously used Bangla labels mixed with sharing controls. */}
          <button
            type="button"
            title={isUnicode ? "বিজয় থেকে ইউনিকোডে রূপান্তর" : "ইউনিকোড থেকে বিজয়ে রূপান্তর"}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded bg-red-700 px-3 py-1.5 text-sm font-bold text-white hover:bg-red-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
            onClick={() => convert(isUnicode ? "bijoy-to-unicode" : "unicode-to-bijoy")}
          >
            {isUnicode ? <FiArrowUp aria-hidden="true" /> : <FiArrowDown aria-hidden="true" />}
            {isUnicode ? "Unicode Bangla" : "Bijoy Classic"}
          </button>
          <button type="button" className={toolClass} disabled={!value} onClick={() => void copy(value)}>{isUnicode ? "Copy Unicode" : "Copy Bijoy"}</button>
          <button type="button" className={toolClass} disabled={!value} onClick={() => { setValue(""); if (!isUnicode) setBijoyPreview(null); setMessage("এই ঘরের লেখা মুছে ফেলা হয়েছে।"); }}>Clear Text</button>
          <button type="button" className={toolClass} disabled={!value} onClick={() => changeLineGap(true)}>Line Gap</button>
          <button type="button" className={toolClass} disabled={!value} onClick={() => changeLineGap(false)}>Remove Gap</button>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 px-3 py-2 sm:px-4">
          <button type="button" className={toolClass} disabled={!value} onClick={() => void share(wordDocument(value, kind))}>শেয়ার করুন</button>
          <button type="button" className={toolClass} disabled={!value} onClick={() => download(wordDocument(value, kind))}>Word ফাইল</button>
          <button type="button" className={toolClass} disabled={!value} onClick={() => moveCursor(false)}>শুরুতে যান</button>
          <button type="button" className={toolClass} disabled={!value} onClick={() => moveCursor(true)}>শেষে যান</button>
        </div>
        <div id={`${kind}-hint`} className="border-t border-red-100 bg-red-50 px-3 py-1 text-sm text-slate-700 sm:px-4">
          {isPreview && <span className="mr-3 font-semibold text-red-800">বাংলায় সম্পাদনা করুন · কপি করলে বিজয় কোড যাবে</span>}
          শব্দ {number.format(words)} · অক্ষর {number.format(displayedText.length)} / {number.format(MAX_CONVERTER_LENGTH)} · অনুচ্ছেদ {number.format(paragraphs)}
        </div>
        {isExpanded && <p role="status" className="mt-2 text-sm text-slate-700">{message}</p>}
      </section>
    );
  }

  return (
    <div>
      {editor("unicode")}
      <div className="flex min-h-11 items-center justify-center py-1">
        <p role="status" className="text-sm text-slate-700">{expanded ? "" : message}</p>
      </div>
      {editor("bijoy")}
      <div className="mt-4 flex justify-center">
        <button type="button" onClick={clear} className={`${toolClass} inline-flex items-center gap-2 text-red-800`}>
          <FiRefreshCw aria-hidden="true" /> সব লেখা মুছুন
        </button>
      </div>
      {/* Previous central conversion toolbar
      <div className="flex flex-wrap items-center justify-center gap-3 py-4 sm:py-[15px]">
        <button type="button" onClick={() => convert("unicode-to-bijoy")} className="inline-flex min-h-[38px] items-center justify-center gap-3 rounded-[4px] border border-[#2e6da4] bg-[#337ab7] px-3 py-1.5 text-base font-semibold text-white shadow-sm hover:bg-[#286090] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#23527c]">
          <FiArrowRight className="text-[#ffdf00]" aria-hidden="true" /> ইউনিকোড টু বিজয়
        </button>
        <button type="button" onClick={() => convert("bijoy-to-unicode")} className="inline-flex min-h-[38px] items-center justify-center gap-3 rounded-[4px] border border-[#4cae4c] bg-[#5cb85c] px-3 py-1.5 text-base font-semibold text-white shadow-sm hover:bg-[#449d44] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398439]">
          <FiArrowLeft className="text-[#ffdf00]" aria-hidden="true" /> বিজয় টু ইউনিকোড
        </button>
        <button type="button" onClick={clear} className="inline-flex min-h-[38px] items-center justify-center gap-3 rounded-[4px] border border-[#d43f3a] bg-[#d9534f] px-3 py-1.5 text-base font-semibold text-white shadow-sm hover:bg-[#c9302c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ac2925]">
          <FiRefreshCw className="text-[#ffdf00]" aria-hidden="true" /> সব লেখা মুছুন
        </button>
      </div>
      */}
      {/* The previous version rendered branded cards, copy/download controls, and help text. */}
    </div>
  );
}
