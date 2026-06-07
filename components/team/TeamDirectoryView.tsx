"use client";

import { useMise } from "@/context/MiseContext";
import {
  cardClass,
  sectionTitleClass,
  tableCellClass,
  tableClass,
  tableHeadClass,
} from "@/components/ui";

export default function TeamDirectoryView() {
  const { staff } = useMise();

  return (
    <div className={`${cardClass} overflow-x-auto`}>
      <h2 className={`${sectionTitleClass} mb-4`}>Team directory</h2>
      <p className="mb-4 text-sm text-gray-500">
        Same people as the schedule — hourly rates used for labor costs
      </p>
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
          {staff.map((member) => (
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
  );
}
