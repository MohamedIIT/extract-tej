"use client";

import { useTransition } from "react";
import { Building2 } from "lucide-react";
import { setActiveCompany } from "@/app/companies/actions";

type Company = {
  id: string;
  raisonSociale: string;
};

export function CompanySwitcher({ companies, activeCompanyId }: { companies: Company[], activeCompanyId: string | undefined }) {
  const [isPending, startTransition] = useTransition();

  const handleSwitch = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newId = e.target.value;
    if (newId) {
      startTransition(() => {
        setActiveCompany(newId);
      });
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      alignItems: 'center', 
      background: 'var(--bg-secondary)', 
      padding: '0.4rem 0.6rem', 
      borderRadius: '8px', 
      border: '1px solid var(--border-color)', 
      gap: '0.5rem', 
      marginRight: '1rem',
      opacity: isPending ? 0.7 : 1
    }}>
      <Building2 size={16} color="var(--primary-color)" />
      <select 
        value={activeCompanyId || ""} 
        onChange={handleSwitch}
        disabled={isPending}
        style={{
          border: 'none',
          background: 'transparent',
          color: 'var(--text-primary)',
          fontWeight: 600,
          fontSize: '0.9rem',
          outline: 'none',
          cursor: 'pointer',
          maxWidth: '180px',
          textOverflow: 'ellipsis'
        }}
      >
        <option value="" disabled>-- Sélectionner un dossier --</option>
        {companies.map(c => (
          <option key={c.id} value={c.id}>{c.raisonSociale}</option>
        ))}
      </select>
    </div>
  );
}
