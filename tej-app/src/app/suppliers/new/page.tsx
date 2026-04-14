import { createSupplier } from '../actions';
import { Save, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function NewSupplierPage() {
  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <Link href="/suppliers" style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center' }}>
          <ArrowLeft size={20} />
        </Link>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 600 }}>Nouveau Fournisseur</h2>
      </div>
      
      <div className="card">
        <form action={createSupplier} style={{ display: 'grid', gap: '1rem' }}>
          
          <div className="form-group">
            <label className="form-label" htmlFor="identifiant">Identifiant Fiscal (Matricule, CIN, Passeport)</label>
            <input 
              type="text" 
              id="identifiant"
              name="identifiant" 
              className="form-input" 
              placeholder="Ex: 1234567M"
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="raisonSociale">Raison Sociale</label>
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
              <input 
                type="text" 
                id="telephone"
                name="telephone" 
                className="form-input" 
                placeholder="Ex: 74 220 201"
              />
            </div>
            
            <div className="form-group">
              <label className="form-label" htmlFor="email">Email</label>
              <input 
                type="email" 
                id="email"
                name="email" 
                className="form-input" 
                placeholder="Ex: contact@fournisseur.tn"
              />
            </div>
          </div>

          <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
            <Link href="/suppliers" className="btn-outline">
              Annuler
            </Link>
            <button type="submit" className="btn-primary">
              <Save size={18} />
              Créer le fournisseur
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
