import { DownloadCloud } from 'lucide-react';

export default function ExportPage() {
  const currentYear = new Date().getFullYear();

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 600 }}>Génération Déclaration TEJ (XML)</h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          Sélectionnez la période pour générer le fichier XML conforme aux normes de la plateforme TEJ.
        </p>
      </div>

      <div className="card">
        <form action="http://localhost:8080/api/export/xml" method="GET" style={{ display: 'grid', gap: '1.5rem' }}>
          
          <div className="form-group">
            <label className="form-label">Exercice (Année)</label>
            <input 
              type="number" 
              name="annee" 
              className="form-input" 
              defaultValue={currentYear}
              min="2020" 
              max="2050" 
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Période (Mois)</label>
            <select name="mois" className="form-input" required>
              <option value="01">01 - Janvier</option>
              <option value="02">02 - Février</option>
              <option value="03">03 - Mars</option>
              <option value="04">04 - Avril</option>
              <option value="05">05 - Mai</option>
              <option value="06">06 - Juin</option>
              <option value="07">07 - Juillet</option>
              <option value="08">08 - Août</option>
              <option value="09">09 - Septembre</option>
              <option value="10">10 - Octobre</option>
              <option value="11">11 - Novembre</option>
              <option value="12">12 - Décembre</option>
            </select>
          </div>

          <div style={{ marginTop: '1rem' }}>
            <button type="submit" className="btn-primary" style={{ width: '100%' }}>
              <DownloadCloud size={20} />
              Générer et Télécharger XML (UTF-8)
            </button>
          </div>
          
          <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: '#fcf8e3', border: '1px solid #faebcc', color: '#8a6d3b', borderRadius: '0.5rem', fontSize: '0.875rem' }}>
            <strong>Note :</strong> Assurez-vous d'avoir enregistré le Référentiel Déclarant (Matricule Fiscal) et saisi toutes les factures du mois sélectionné avant de générer le fichier.
          </div>
        </form>
      </div>
    </div>
  );
}
