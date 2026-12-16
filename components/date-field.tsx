"use client";

import { useEffect, useRef, useState } from "react";
import { DayPicker } from "react-day-picker";
import { enGB, zhCN, zhTW } from "react-day-picker/locale";
import { useLocale, useTranslations } from "next-intl";
import "react-day-picker/style.css";
import type { AppLocale } from "@/lib/locale";

const locales = { "zh-tw": zhTW, "zh-cn": zhCN, en: enGB } as const;

export function DateField({
  name,
  defaultValue = "",
  required = false,
  className,
}: {
  name: string;
  defaultValue?: string;
  required?: boolean;
  className?: string;
}) {
  const locale = useLocale();
  const t = useTranslations("Calendar");
  const appLocale: AppLocale = locale === "zh-cn" || locale === "en" ? locale : "zh-tw";
  const [fine, setFine] = useState(false);
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const query = window.matchMedia("(pointer: fine)");
    const apply = () => setFine(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    }
    function onPointer(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  if (!fine) {
    return (
      <input
        type="date"
        name={name}
        required={required}
        defaultValue={defaultValue}
        className={className}
      />
    );
  }

  const selected = parseIso(value);
  const today = new Date();

  return (
    <div ref={root} className="relative">
      <input
        type="text"
        name={name}
        required={required}
        inputMode="numeric"
        autoComplete="off"
        spellCheck={false}
        placeholder="yyyy-mm-dd"
        pattern="\d{4}-\d{2}-\d{2}"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        className={`${className ?? ""} pr-12`}
      />
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={t("open")}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => setOpen((current) => !current)}
        className="absolute top-2 right-2 bottom-0 flex items-center px-2 text-[#6e6e73]"
      >
        <CalendarIcon />
      </button>
      {open ? (
        <div
          role="dialog"
          aria-label={t("open")}
          className="absolute top-full left-0 z-30 mt-2 max-w-[calc(100vw-2.5rem)] overflow-x-auto rounded-2xl border border-black/10 bg-white p-3 shadow-lg"
        >
          <DayPicker
            mode="single"
            selected={selected}
            onSelect={(date) => {
              if (!date) return;
              setValue(toIso(date));
              setOpen(false);
              button.current?.focus();
            }}
            weekStartsOn={1}
            locale={locales[appLocale]}
            captionLayout="dropdown"
            navLayout="after"
            autoFocus
            startMonth={new Date(today.getFullYear() - 20, 0)}
            endMonth={new Date(today.getFullYear() + 15, 11)}
            defaultMonth={selected ?? today}
            className="pp-daypicker"
          />
        </div>
      ) : null}
    </div>
  );
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path d="M8 3.5v3M16 3.5v3M4 10h16" strokeLinecap="round" />
    </svg>
  );
}

function parseIso(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return undefined;
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return undefined;
  return date;
}

function toIso(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}
