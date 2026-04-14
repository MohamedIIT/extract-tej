import Link from 'next/link';
import { Save, ArrowLeft } from 'lucide-react';
import { updateSupplier, getSupplier } from '../../actions';

export default async function EditSupplierPage({ params }: { params: { id: string } }) {
  const { id } = await params;
  const supplier = await getSupplier(id);

  if (!supplier) {
    return <div>Fournisseur introuvable.</div>;
  }

  const bindedUpdate = updateSupplier.bind(null, id);

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <Link href="/suppliers" style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center' }}>
          <ArrowLeft size={20} />
        </Link>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 600 }}>Éditer le Fournisseur</h2>
      </div>
      
      <div className="card">
        <form action={bindedUpdate} style={{ display: 'grid', gap: '1rem' }}>
          
          <div className="form-group">
            <label className="form-label" htmlFor="identifiant">Identifiant Fiscal (Matricule, CIN, Passeport)</label>
            <input 
              type="text" 
              id="identifiant"
              name="identifiant" 
              className="form-input" 
              defaultValue={supplier.identifiant}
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
              defaultValue={supplier.raisonSociale}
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
              defaultValue={supplier.adresse || ''}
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
                defaultValue={supplier.telephone || ''}
              />
            </div>
            
            <div className="form-group">
              <label className="form-label" htmlFor="email">Email</label>
              <input 
                type="email" 
                id="email"
                name="email" 
                className="form-input" 
                defaultValue={supplier.email || ''}
              />
            </div>
          </div>

          <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
            <Link href="/suppliers" className="btn-outline">
              Annuler
            </Link>
            <button type="submit" className="btn-primary">
              <Save size={18} />
              Enregistrer les modifications
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
