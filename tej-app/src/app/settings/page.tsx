import { saveCompanyDetails } from './actions';
import { Save, AlertCircle } from 'lucide-react';
import { getActiveCompanyId } from '@/app/companies/actions';
import Link from 'next/link';

export default async function SettingsPage() {
  const activeCompanyId = await getActiveCompanyId();
  
  if (!activeCompanyId) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center' }}>
        <AlertCircle size={48} style={{ margin: '0 auto 1rem', color: 'var(--warning)' }} />
        <h2>Aucun dossier actif</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Veuillez sélectionner un dossier client pour modifier ses paramètres.</p>
        <Link href="/companies" className="btn-primary">Choisir un dossier</Link>
      </div>
    );
  }

  const response = await fetch(`http://localhost:8080/api/companies/${activeCompanyId}`, { cache: 'no-store' });
  const company = response.ok ? await response.json() : null;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem', fontWeight: 600 }}>Paramètres du Dossier (Déclarant)</h2>
      
      <div className="card">
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
          Ces informations concernent la société <strong>{company?.raisonSociale}</strong> et seront utilisées dans l'en-tête du fichier XML destiné à la plateforme TEJ.
        </p>
        
        <form action={saveCompanyDetails} style={{ display: 'grid', gap: '1.5rem' }}>
          
          <div style={{ padding: '1rem', backgroundColor: 'var(--bg-secondary)', borderRadius: '8px' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Informations Fiscales</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="matriculeFiscal">Matricule Fiscal *</label>
                <input type="text" id="matriculeFiscal" name="matriculeFiscal" className="form-input" defaultValue={company?.matriculeFiscal} required />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="raisonSociale">Raison Sociale *</label>
                <input type="text" id="raisonSociale" name="raisonSociale" className="form-input" defaultValue={company?.raisonSociale} required />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="codeCategorie">Code Catégorie</label>
                <input type="text" id="codeCategorie" name="codeCategorie" className="form-input" defaultValue={company?.codeCategorie || ''} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="codeTva">Code TVA</label>
                <input type="text" id="codeTva" name="codeTva" className="form-input" defaultValue={company?.codeTva || ''} />
              </div>
            </div>

            <div className="form-group" style={{ marginTop: '1rem' }}>
              <label className="form-label" htmlFor="codeActe">Code Acte (Optionnel)</label>
              <input type="text" id="codeActe" name="codeActe" className="form-input" defaultValue={company?.codeActe || ''} />
            </div>
            
            <div className="form-group" style={{ marginTop: '1rem' }}>
              <label className="form-label" htmlFor="activite">Activité principale</label>
              <input type="text" id="activite" name="activite" className="form-input" defaultValue={company?.activite || ''} />
            </div>
          </div>

          <div style={{ padding: '1rem', backgroundColor: 'var(--bg-secondary)', borderRadius: '8px' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>Contact & Localisation</h3>
            
            <div className="form-group">
              <label className="form-label" htmlFor="adresse">Adresse complète</label>
              <input type="text" id="adresse" name="adresse" className="form-input" defaultValue={company?.adresse} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="telephone">Téléphone</label>
                <input type="text" id="telephone" name="telephone" className="form-input" defaultValue={company?.telephone || ''} />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="email">Email</label>
                <input type="email" id="email" name="email" className="form-input" defaultValue={company?.email || ''} />
              </div>
            </div>
          </div>

          <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
            <button type="submit" className="btn-primary">
              <Save size={18} />
              Mettre à jour les paramètres
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
