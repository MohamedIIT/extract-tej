import React from 'react';
import { 
  FileText, 
  Users, 
  Activity, 
  Download,
  AlertCircle
} from 'lucide-react';
import { DashboardChart } from '@/components/dashboard/DashboardChart';
import { getActiveCompanyId } from '@/app/companies/actions';
import Link from 'next/link';

export default async function DashboardPage() {
  const activeCompanyId = await getActiveCompanyId();
  if (!activeCompanyId) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center' }}>
        <h2>Bienvenue sur TEJ Export Pro</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Veuillez sélectionner ou créer un dossier client pour commencer.</p>
        <Link href="/companies" className="btn-primary">Accéder à mes dossiers</Link>
      </div>
    );
  }
  let stats: any = {
    totalSuppliers: 0,
    totalInvoices: 0,
    totalGlobalTTC: 0,
    chartData: [],
    recentInvoices: []
  };

  try {
    const res = await fetch('http://localhost:8080/api/dashboard', { 
      cache: 'no-store',
      headers: { 'X-Company-Id': activeCompanyId }
    });
    if (res.ok) {
      stats = await res.json();
    }
  } catch (err) {
    console.error('Impossible de charger les statistiques', err);
  }

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 600 }}>Tableau de bord</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Aperçu de vos factures et exports TEJ</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        
        {/* Widget 1 */}
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ padding: '1rem', backgroundColor: 'var(--bg-tertiary)', borderRadius: '12px', color: 'var(--accent-primary)' }}>
            <FileText size={24} />
          </div>
          <div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Factures Traitées</p>
            <h3 style={{ fontSize: '1.875rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.25rem' }}>
              {stats.totalInvoices}
            </h3>
          </div>
        </div>

        {/* Widget 2 */}
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ padding: '1rem', backgroundColor: '#ecfdf5', borderRadius: '12px', color: '#10b981' }}>
            <Users size={24} />
          </div>
          <div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Fournisseurs</p>
            <h3 style={{ fontSize: '1.875rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.25rem' }}>
              {stats.totalSuppliers}
            </h3>
          </div>
        </div>

        {/* Widget 3 */}
        <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ padding: '1rem', backgroundColor: '#fef3c7', borderRadius: '12px', color: '#f59e0b' }}>
            <Activity size={24} />
          </div>
          <div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Total Général TTC</p>
            <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '0.25rem' }}>
              {stats.totalGlobalTTC.toFixed(3)} <span style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--text-muted)' }}>TND</span>
            </h3>
          </div>
        </div>

      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
        {/* Recent Invoices Table */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 600 }}>Activité Récente</h3>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}>
              <tr>
                <th style={{ padding: '1rem', fontWeight: 500 }}>Fournisseur</th>
                <th style={{ padding: '1rem', fontWeight: 500 }}>Date</th>
                <th style={{ padding: '1rem', fontWeight: 500 }}>Montant TTC</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentInvoices.length === 0 ? (
                <tr>
                  <td colSpan={3} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                    Aucune activité récente. Veuillez uploader des factures.
                  </td>
                </tr>
              ) : (
                stats.recentInvoices.map((inv: any) => (
                  <tr key={inv.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '1rem' }}>
                      <div style={{ fontWeight: 500 }}>{inv.supplier.raisonSociale}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{inv.numero}</div>
                    </td>
                    <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>
                      {new Date(inv.dateFacture).toLocaleDateString('fr-TN')}
                    </td>
                    <td style={{ padding: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {inv.montantTTC.toFixed(3)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Chart */}
        <div className="card">
          <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '1.5rem' }}>Ventilation HT par Nature de Charge</h3>
          <DashboardChart data={stats.chartData} />
        </div>
      </div>

    </div>
  );
}
