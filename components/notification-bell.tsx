"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { markNotificationsRead } from "@/lib/office-actions";
import type { NoticeItem } from "@/lib/office";

export function NotificationBell({ items }: { items: NoticeItem[] }) {
  const t = useTranslations("Notifications");
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(items.filter((item) => item.unread).length);
  const [, startTransition] = useTransition();

  function toggle() {
    const next = !open;
    setOpen(next);
    if (next && unread > 0) {
      setUnread(0);
      startTransition(() => {
        void markNotificationsRead();
      });
    }
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-label={unread > 0 ? t("labelUnread", { count: unread }) : t("label")}
        className="relative flex size-11 items-center justify-center text-[#1d1d1f]"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
          <path d="M6 9a6 6 0 1 1 12 0c0 7 3 7 3 7H3s3 0 3-7" strokeLinejoin="round" />
          <path d="M10 19a2 2 0 0 0 4 0" strokeLinecap="round" />
        </svg>
        {unread > 0 ? (
          <span className="absolute top-1 right-1 flex min-w-4 items-center justify-center rounded-full bg-[#ff3b30] px-1 text-[10px] font-medium text-white">
            {unread}
          </span>
        ) : null}
      </button>
      {open ? (
        <div className="absolute top-full right-0 z-30 mt-1 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-black/10 bg-white p-3 text-sm shadow-lg">
          {items.length === 0 ? (
            <p className="px-2 py-3 text-[#6e6e73]">{t("empty")}</p>
          ) : (
            <ul className="max-h-80 space-y-3 overflow-y-auto">
              {items.map((item) => {
                const path = item.pathName || t("unknownPath");
                const email = item.email || t("someone");
                const organisation = item.organisation || t("unknownOrganisation");
                const text =
                  item.kind === "application_approved"
                    ? t("approved", { path })
                    : item.kind === "application_rejected"
                      ? t("rejected", { path })
                      : item.kind === "newcomer_linked"
                        ? t("newcomerLinked", { email })
                        : item.kind === "newcomer_unlinked"
                          ? t("newcomerUnlinked", { email })
                          : item.kind === "coordinator_unlinked"
                            ? t("coordinatorUnlinked", { organisation })
                            : item.kind === "rule_change"
                              ? item.changeTitle
                              : path;
                return (
                  <li key={item.id} className="border-b border-black/5 pb-3 last:border-0 last:pb-0">
                    {item.kind === "rule_change" && item.stepHref && text ? (
                      <Link href={item.stepHref} className="font-medium text-[#0066cc]">
                        {text}
                      </Link>
                    ) : (
                      <p>{text}</p>
                    )}
                    {item.note ? <p className="mt-1 text-[#6e6e73]">{item.note}</p> : null}
                    <p className="mt-1 text-xs text-[#6e6e73]">{item.createdAt}</p>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}
