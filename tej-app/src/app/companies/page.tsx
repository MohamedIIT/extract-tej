import Link from 'next/link';
import { Plus, Building2, CheckCircle, Trash2 } from 'lucide-react';
import { getActiveCompanyId, setActiveCompany, deleteCompanyById } from './actions';

export default async function CompaniesPage() {
  const response = await fetch('http://localhost:8080/api/companies', { cache: 'no-store' });
  const companies: any[] = response.ok ? await response.json() : [];
  
  const activeCompanyId = await getActiveCompanyId();

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 600 }}>Mes Dossiers / Sociétés</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Sélectionnez la société sur laquelle vous souhaitez travailler.</p>
        </div>
        <Link href="/companies/new" className="btn-primary">
          <Plus size={18} />
          Nouveau Dossier
        </Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
        {companies.length === 0 ? (
          <div style={{ gridColumn: '1 / -1', padding: '3rem', textAlign: 'center', backgroundColor: 'var(--bg-secondary)', borderRadius: '12px' }}>
            <Building2 size={48} style={{ margin: '0 auto 1rem', color: 'var(--text-muted)' }} />
            <h3 style={{ marginBottom: '0.5rem' }}>Aucun dossier trouvé</h3>
            <p style={{ color: 'var(--text-secondary)' }}>Commencez par créer votre première société cliente.</p>
          </div>
        ) : (
          companies.map(company => {
            const isActive = company.id === activeCompanyId;
            return (
              <div 
                key={company.id} 
                className="card"
                style={{ 
                  cursor: 'pointer', 
                  border: isActive ? '2px solid var(--primary-color)' : '1px solid var(--border-color)',
                  position: 'relative'
                }}
              >
                {isActive && (
                  <div style={{ position: 'absolute', top: 12, right: 12, color: 'var(--primary-color)' }}>
                    <CheckCircle size={20} />
                  </div>
                )}
                
                <form action={setActiveCompany.bind(null, company.id)} style={{ padding: '0.5rem 0' }}>
                  <button type="submit" style={{ all: 'unset', width: '100%', cursor: 'pointer' }}>
                    <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', paddingRight: '20px' }}>{company.raisonSociale}</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.2rem' }}>
                      <strong>Matricule:</strong> {company.matriculeFiscal}
                    </p>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                      {company.adresse || 'Adresse non renseignée'}
                    </p>
                  </button>
                </form>

                {/* Delete button positioned absolute at bottom right */}
                <div style={{ position: 'absolute', bottom: 12, right: 12 }}>
                  <form action={deleteCompanyById}>
                    <input type="hidden" name="id" value={company.id} />
                    <button type="submit" style={{ all: 'unset', cursor: 'pointer', color: 'var(--text-muted)', padding: '0.2rem' }} title="Supprimer">
                      <Trash2 size={16} />
                    </button>
                  </form>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
