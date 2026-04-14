'use server';

import { revalidatePath } from 'next/cache';
import { getActiveCompanyId } from '@/app/companies/actions';

const API_BASE = 'http://localhost:8080/api';

export async function saveCompanyDetails(formData: FormData) {
  const activeCompanyId = await getActiveCompanyId();
  if (!activeCompanyId) throw new Error("Aucune société sélectionnée");

  const matriculeFiscal = formData.get('matriculeFiscal') as string;
  const raisonSociale = formData.get('raisonSociale') as string;
  const adresse = formData.get('adresse') as string;
  const codeActe = formData.get('codeActe') as string;
  const telephone = formData.get('telephone') as string;
  const email = formData.get('email') as string;
  const activite = formData.get('activite') as string;
  const codeCategorie = formData.get('codeCategorie') as string;
  const codeTva = formData.get('codeTva') as string;

  if (!matriculeFiscal || !raisonSociale) {
    throw new Error('Champs obligatoires manquants');
  }

  const payload = { 
    id: activeCompanyId, 
    matriculeFiscal, raisonSociale, adresse, codeActe,
    telephone, email, activite, codeCategorie, codeTva
  };

  const response = await fetch(`${API_BASE}/companies/${activeCompanyId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    return { error: 'Erreur API Spring Boot' };
  }

  revalidatePath('/settings');
  revalidatePath('/'); // Enforce layout sidebar refresh
  return { success: true };
}
