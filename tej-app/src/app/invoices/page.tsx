import Link from 'next/link';
import { Plus, Download, FileText as FileIcon } from 'lucide-react';
import { getActiveCompanyId } from '@/app/companies/actions';

export default async function InvoicesPage() {
  const activeCompanyId = await getActiveCompanyId();
  if (!activeCompanyId) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center' }}>
        <h2>Aucun dossier actif</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Veuillez sélectionner un dossier client pour accéder aux factures.</p>
        <Link href="/companies" className="btn-primary">Choisir un dossier</Link>
      </div>
    );
  }

  const response = await fetch('http://localhost:8080/api/invoices', { 
    cache: 'no-store',
    headers: { 'X-Company-Id': activeCompanyId }
  });
  const invoices: any[] = response.ok ? await response.json() : [];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 600 }}>Gestion des Factures</h2>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Link href="/ocr" className="btn-primary">
            <Plus size={18} />
            Scanner une facture
          </Link>
          <Link href="/export" className="btn-outline">
            <Download size={18} />
            Export TEJ
          </Link>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}>
            <tr>
              <th style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', fontWeight: 500 }}>N° Facture</th>
              <th style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', fontWeight: 500 }}>Date</th>
              <th style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', fontWeight: 500 }}>Fournisseur</th>
              <th style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', fontWeight: 500 }}>Imputation</th>
              <th style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', fontWeight: 500 }}>Montant HT</th>
              <th style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', fontWeight: 500 }}>TVA</th>
              <th style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', fontWeight: 500 }}>Montant TTC</th>
              <th style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', fontWeight: 500 }}>Doc.</th>
            </tr>
          </thead>
          <tbody>
            {invoices.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  Aucune facture enregistrée.
                </td>
              </tr>
            ) : (
              invoices.map((inv) => (
                <tr key={inv.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '1rem', fontWeight: 500, color: 'var(--text-primary)' }}>{inv.numero}</td>
                  <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>
                    {new Date(inv.dateFacture).toLocaleDateString('fr-TN')}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ fontWeight: 500 }}>{inv.supplier.raisonSociale}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Identifiant: {inv.supplier.identifiant}</div>
                  </td>
                  <td style={{ padding: '1rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{inv.natureCharge || '-'}</td>
                  <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{inv.montantHT.toFixed(3)}</td>
                  <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{inv.montantTVA.toFixed(3)}</td>
                  <td style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>{inv.montantTTC.toFixed(3)}</td>
                  <td style={{ padding: '1rem', textAlign: 'center' }}>
                    {inv.documentUrl ? (
                      <a href={`http://localhost:8080${inv.documentUrl}`} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-primary)' }} title="Voir le document">
                        <FileIcon size={18} />
                      </a>
                    ) : (
                      <span style={{ color: '#ccc' }}>-</span>
                    )}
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
