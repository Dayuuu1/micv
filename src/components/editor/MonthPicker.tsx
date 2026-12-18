"use client";

import { useId } from "react";
import { Label, Select } from "@/components/ui";

const MONTHS = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
const THIS_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: THIS_YEAR + 6 - 1950 }, (_, i) => THIS_YEAR + 5 - i);

/** Selector de mes (opcional) y año. Valor: 'YYYY-MM', 'YYYY' o ''. */
export function MonthPicker({
  label,
  value,
  onChange,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  const id = useId();
  const [year = "", month = ""] = value ? value.split("-") : [];

  const set = (y: string, m: string) => onChange(y ? (m ? `${y}-${m}` : y) : "");

  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <div className="grid grid-cols-[1fr_1.1fr] gap-1.5">
        <Select
          aria-label={`${label}: mes`}
          value={month}
          disabled={disabled || !year}
          onChange={(e) => set(year, e.target.value)}
          className="px-2.5"
        >
          <option value="">Mes</option>
          {MONTHS.map((m, i) => (
            <option key={m} value={String(i + 1).padStart(2, "0")}>
              {m}
            </option>
          ))}
        </Select>
        <Select id={id} aria-label={`${label}: año`} value={year} disabled={disabled} onChange={(e) => set(e.target.value, month)} className="px-2.5">
          <option value="">Año</option>
          {YEARS.map((y) => (
            <option key={y} value={String(y)}>
              {y}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
