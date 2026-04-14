import Link from 'next/link';
import { Save, ArrowLeft } from 'lucide-react';
import { createCompany } from '../actions';

export default function NewCompanyPage() {
  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <Link href="/companies" style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center' }}>
          <ArrowLeft size={20} />
        </Link>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 600 }}>Nouveau Dossier (Société)</h2>
      </div>
      
      <div className="card">
        <form action={createCompany} style={{ display: 'grid', gap: '1rem' }}>
          
          <div className="form-group">
            <label className="form-label" htmlFor="matriculeFiscal">Matricule Fiscal *</label>
            <input 
              type="text" 
              id="matriculeFiscal"
              name="matriculeFiscal" 
              className="form-input" 
              placeholder="Ex: 1234567M"
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="raisonSociale">Raison Sociale *</label>
            <input 
              type="text" 
              id="raisonSociale"
              name="raisonSociale" 
              className="form-input" 
              placeholder="Ex: Société ABC"
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="adresse">Adresse complète</label>
            <input 
              type="text" 
              id="adresse"
              name="adresse" 
              className="form-input" 
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="telephone">Téléphone</label>
              <input type="text" id="telephone" name="telephone" className="form-input" />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="email">Email</label>
              <input type="email" id="email" name="email" className="form-input" />
            </div>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="codeCategorie">Code Catégorie</label>
              <input type="text" id="codeCategorie" name="codeCategorie" className="form-input" placeholder="Ex: M" />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="codeTva">Code TVA</label>
              <input type="text" id="codeTva" name="codeTva" className="form-input" placeholder="Ex: A" />
            </div>
          </div>

          <div className="form-group">
              <label className="form-label" htmlFor="activite">Activité</label>
              <input type="text" id="activite" name="activite" className="form-input" />
          </div>

          <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
            <Link href="/companies" className="btn-outline">
              Annuler
            </Link>
            <button type="submit" className="btn-primary">
              <Save size={18} />
              Créer la société
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
