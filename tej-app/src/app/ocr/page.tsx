import { OcrUploader } from '@/components/ocr/OcrUploader';
import { getActiveCompanyId } from '@/app/companies/actions';
import Link from 'next/link';

export default async function OCRPage() {
  const activeCompanyId = await getActiveCompanyId();
  if (!activeCompanyId) {
    return (
      <div style={{ padding: '3rem', textAlign: 'center' }}>
        <h2>Aucun dossier actif</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Veuillez sélectionner un dossier client pour numériser des factures.</p>
        <Link href="/companies" className="btn-primary">Choisir un dossier</Link>
      </div>
    );
  }

  const response = await fetch('http://localhost:8080/api/suppliers', { 
    cache: 'no-store',
    headers: { 'X-Company-Id': activeCompanyId }
  });
  const suppliers = response.ok ? await response.json() : [];

  let companyName = "Dossier Actif";
  const companyRes = await fetch(`http://localhost:8080/api/companies/${activeCompanyId}`, { cache: 'no-store' });
  if (companyRes.ok) {
    const c = await companyRes.json();
    companyName = c.raisonSociale;
  }

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 600 }}>Numérisation des Factures (OCR)</h2>
        <p style={{ color: 'var(--text-secondary)' }}>
          Importez une facture. L'IA tentera d'extraire automatiquement les montants et le numéro.
        </p>
      </div>
      
      <OcrUploader suppliers={suppliers} activeCompanyId={activeCompanyId} companyName={companyName} />
    </div>
  );
}
