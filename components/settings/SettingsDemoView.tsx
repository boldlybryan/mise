"use client";

import { useMise } from "@/context/MiseContext";
import { useToast } from "@/context/ToastContext";
import { btnSecondary, cardClass, sectionTitleClass } from "@/components/ui";

export default function SettingsDemoView() {
  const { resetDemo } = useMise();
  const { showToast } = useToast();

  const handleReset = () => {
    if (
      !window.confirm(
        "Reset all demo data? This clears local storage and restores seed data."
      )
    ) {
      return;
    }
    resetDemo();
    showToast("Demo data reset");
  };

  return (
    <div className={cardClass}>
      <h2 className={`${sectionTitleClass} mb-2`}>Demo data</h2>
      <p className="mb-4 text-sm text-gray-600">
        All changes are saved to your browser&apos;s local storage. Reset
        to start fresh with seed data.
      </p>
      <button type="button" onClick={handleReset} className={btnSecondary}>
        Reset demo data
      </button>
    </div>
  );
}
