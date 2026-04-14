import Link from 'next/link';
import { Plus, Trash2 } from 'lucide-react';
import { deleteSupplier } from './actions';
import { getActiveCompanyId } from '@/app/companies/actions';

export default async function SuppliersPage() {
  const activeCompanyId = await getActiveCompanyId();
  if (!activeCompanyId) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center' }}>
        <h2>Aucun dossier actif</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Veuillez sélectionner un dossier client pour accéder aux fournisseurs.</p>
        <Link href="/companies" className="btn-primary">Choisir un dossier</Link>
      </div>
    );
  }

  const response = await fetch('http://localhost:8080/api/suppliers', { 
    cache: 'no-store',
    headers: { 'X-Company-Id': activeCompanyId }
  });
  const suppliers: any[] = response.ok ? await response.json() : [];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 600 }}>Gestion des Fournisseurs</h2>
        <Link href="/suppliers/new" className="btn-primary">
          <Plus size={18} />
          Nouveau Fournisseur
        </Link>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}>
            <tr>
              <th style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', fontWeight: 500 }}>Identifiant Fiscal</th>
              <th style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', fontWeight: 500 }}>Raison Sociale</th>
              <th style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', fontWeight: 500 }}>Contact (Tél / Email)</th>
              <th style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', fontWeight: 500 }}>Adresse</th>
              <th style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', fontWeight: 500, textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {suppliers.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  Aucun fournisseur enregistré. Cliquez sur "Nouveau Fournisseur" pour commencer.
                </td>
              </tr>
            ) : (
              suppliers.map((supplier) => (
                <tr key={supplier.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '1rem' }}>{supplier.identifiant}</td>
                  <td style={{ padding: '1rem', fontWeight: 500, color: 'var(--text-primary)' }}>{supplier.raisonSociale}</td>
                  <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>
                     <div>{supplier.telephone || '-'}</div>
                     <div style={{ fontSize: '0.85em', color: 'var(--text-muted)' }}>{supplier.email || ''}</div>
                  </td>
                  <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{supplier.adresse || '-'}</td>
                  <td style={{ padding: '1rem', textAlign: 'right' }}>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                      <Link href={`/suppliers/${supplier.id}/edit`} style={{ color: 'var(--text-secondary)', padding: '0.5rem', display: 'inline-block' }} title="Éditer">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
                      </Link>
                      <form action={deleteSupplier} style={{ display: 'inline' }}>
                        <input type="hidden" name="id" value={supplier.id} />
                        <button type="submit" style={{ color: 'var(--danger)', padding: '0.5rem', background: 'transparent', border: 'none', cursor: 'pointer' }} title="Supprimer">
                          <Trash2 size={18} />
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
