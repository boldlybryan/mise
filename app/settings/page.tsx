"use client";

import { restaurant, teamMembers, integrations } from "@/lib/data";
import {
  cardClass,
  pageContainerClass,
  pageTitleClass,
  sectionTitleClass,
  tableCellClass,
  tableClass,
  tableHeadClass,
} from "@/components/ui";

export default function SettingsPage() {
  return (
    <div className={pageContainerClass}>
      <div className="mb-8">
        <h1 className={pageTitleClass}>Settings</h1>
        <p className="mt-1 text-sm text-gray-600">
          Manage your restaurant profile and team
        </p>
      </div>

      <div className="space-y-6">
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

        <div className={`${cardClass} overflow-x-auto`}>
          <h2 className={`${sectionTitleClass} mb-4`}>Team</h2>
          <table className={tableClass}>
            <thead>
              <tr>
                <th className={`${tableHeadClass} px-4 py-3`}>Name</th>
                <th className={`${tableHeadClass} px-4 py-3`}>Role</th>
                <th className={`${tableHeadClass} px-4 py-3`}>Email</th>
                <th className={`${tableHeadClass} px-4 py-3`}>Access</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {teamMembers.map((member) => (
                <tr key={member.id} className="hover:bg-gray-50">
                  <td className={tableCellClass}>{member.name}</td>
                  <td className={`${tableCellClass} text-gray-600`}>
                    {member.role}
                  </td>
                  <td className={`${tableCellClass} text-gray-600`}>
                    {member.email}
                  </td>
                  <td className={tableCellClass}>
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        member.access === "Admin"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {member.access}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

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
      </div>
    </div>
  );
}
