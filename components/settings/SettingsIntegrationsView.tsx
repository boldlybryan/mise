"use client";

import { integrations } from "@/lib/data";
import { cardClass, sectionTitleClass } from "@/components/ui";

export default function SettingsIntegrationsView() {
  return (
    <div className={cardClass}>
      <h2 className={`${sectionTitleClass} mb-4`}>Integrations</h2>
      <div className="divide-y divide-gray-200">
        {integrations.map((integration) => (
          <div
            key={integration.id}
            className="flex items-center justify-between py-4 first:pt-0 last:pb-0"
          >
            <div>
              <div className="font-medium text-gray-900">
                {integration.name}
              </div>
              <div className="text-sm text-gray-500">
                {integration.description}
              </div>
            </div>
            <span className="inline-flex rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
              Coming soon
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
