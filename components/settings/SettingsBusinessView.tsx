"use client";

import { restaurant } from "@/lib/data";
import { cardClass, sectionTitleClass } from "@/components/ui";

export default function SettingsBusinessView() {
  return (
    <div className={cardClass}>
      <h2 className={`${sectionTitleClass} mb-4`}>Business Profile</h2>
      <dl className="grid gap-4 sm:grid-cols-2">
        <div>
          <dt className="text-sm font-medium text-gray-500">
            Restaurant name
          </dt>
          <dd className="mt-1 text-sm text-gray-900">{restaurant.name}</dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-gray-500">Address</dt>
          <dd className="mt-1 text-sm text-gray-900">{restaurant.address}</dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-gray-500">Timezone</dt>
          <dd className="mt-1 text-sm text-gray-900">{restaurant.timezone}</dd>
        </div>
        <div>
          <dt className="text-sm font-medium text-gray-500">
            Service hours
          </dt>
          <dd className="mt-1 text-sm text-gray-900">
            {restaurant.serviceHours}
          </dd>
        </div>
      </dl>
    </div>
  );
}
