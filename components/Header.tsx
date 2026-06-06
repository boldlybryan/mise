"use client";

import Link from "next/link";
import { useState } from "react";
import { currentUser } from "@/lib/data";
import { useMise } from "@/context/MiseContext";

export default function Header() {
  const { weekInfo, changeWeekOffset } = useMise();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-6">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <button
            type="button"
            onClick={() => changeWeekOffset(-1)}
            className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            aria-label="Previous week"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
          </button>
          <span className="font-medium text-gray-900">{weekInfo.label}</span>
          <button
            type="button"
            onClick={() => changeWeekOffset(1)}
            className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            aria-label="Next week"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
            </svg>
          </button>
          {weekInfo.weekOffset !== 0 && (
            <button
              type="button"
              onClick={() => changeWeekOffset(-weekInfo.weekOffset)}
              className="ml-1 text-xs font-medium text-blue-600 hover:text-blue-800"
            >
              Back to current week
            </button>
          )}
        </div>
        <span className="hidden text-sm text-gray-400 sm:inline">|</span>
        <span className="hidden text-sm text-gray-600 sm:inline">
          Today: {weekInfo.todayLabel}
        </span>
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex items-center gap-3 rounded-md px-2 py-1.5 hover:bg-gray-50"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-xs font-medium text-white">
            {currentUser.initials}
          </div>
          <div className="hidden text-left sm:block">
            <div className="text-sm font-medium text-gray-900">
              {currentUser.name}
            </div>
            <div className="text-xs text-gray-500">{currentUser.role}</div>
          </div>
          <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
          </svg>
        </button>

        {menuOpen && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setMenuOpen(false)}
            />
            <div className="absolute right-0 z-20 mt-2 w-48 rounded-md border border-gray-200 bg-white py-1 shadow-lg">
              <div className="border-b border-gray-100 px-4 py-2">
                <div className="text-sm font-medium text-gray-900">
                  {currentUser.name}
                </div>
                <div className="text-xs text-gray-500">{currentUser.role}</div>
              </div>
              <Link
                href="/settings"
                onClick={() => setMenuOpen(false)}
                className="block px-4 py-2 text-sm text-gray-600 hover:bg-gray-50"
              >
                Account settings
              </Link>
              <button
                type="button"
                className="block w-full px-4 py-2 text-left text-sm text-gray-600 hover:bg-gray-50"
              >
                Sign out
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
