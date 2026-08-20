import { createContext, useContext, useState } from "react";

const RoleContext = createContext(null);

export function RoleProvider({ children }) {
  const [role, setRole] = useState("owner");
  return <RoleContext.Provider value={{ role, setRole }}>{children}</RoleContext.Provider>;
}

export function useRole() {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error("useRole must be used within RoleProvider");
  return ctx;
}

export const ROLE_META = {
  owner: { label: "Owner", desc: "Personal batteries, SoH & charging tips", color: "teal" },
  oem: { label: "OEM / Fleet", desc: "Fleet analytics & batch operations", color: "indigo" },
  recycler: { label: "Recycler", desc: "Passport lookup & second-life routing", color: "amber" },
  auditor: { label: "Auditor", desc: "Verification & compliance", color: "slate" },
};
