import React from "react";
import { Badge } from "@/components/ui/badge";
import { ROLE_META } from "@/constants";

export default function RoleBadge({ role }) {
  const m = ROLE_META[role] || ROLE_META.student;
  const Icon = m.icon;
  return (
    <Badge variant={m.badgeVariant} className="text-[10px] font-semibold py-0.5 px-2 gap-1">
      <Icon size={10} className="flex-none opacity-85" />
      <span>{m.label}</span>
    </Badge>
  );
}
