'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';

const API_BASE = 'http://localhost:8080/api';

export async function setActiveCompany(companyId: string) {
    (await cookies()).set('activeCompanyId', companyId, { maxAge: 60 * 60 * 24 * 30 }); // 30 days
    revalidatePath('/');
    redirect('/');
}

export async function clearActiveCompany() {
    (await cookies()).delete('activeCompanyId');
    redirect('/companies');
}

export async function getActiveCompanyId() {
    return (await cookies()).get('activeCompanyId')?.value;
}

export async function createCompany(formData: FormData) {
  const matriculeFiscal = formData.get('matriculeFiscal') as string;
  const raisonSociale = formData.get('raisonSociale') as string;
  const adresse = formData.get('adresse') as string;
  const telephone = formData.get('telephone') as string;
  const email = formData.get('email') as string;
  const activite = formData.get('activite') as string;
  const codeCategorie = formData.get('codeCategorie') as string;
  const codeTva = formData.get('codeTva') as string;
  
  if (!matriculeFiscal || !raisonSociale) {
    throw new Error('Champs obligatoires manquants');
  }

  const payload = { matriculeFiscal, raisonSociale, adresse, telephone, email, activite, codeCategorie, codeTva };

  const response = await fetch(`${API_BASE}/companies`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error('Erreur API lors de la création de la société');
  }

  const savedCompany = await response.json();
  await setActiveCompany(savedCompany.id);
}

export async function deleteActiveCompany() {
  const activeCompanyId = await getActiveCompanyId();
  if (!activeCompanyId) return;

  const response = await fetch(`${API_BASE}/companies/${activeCompanyId}`, {
    method: 'DELETE'
  });

  if (response.ok) {
    (await cookies()).delete('activeCompanyId');
    revalidatePath('/');
    redirect('/companies');
  }
}

export async function deleteCompanyById(formData: FormData) {
  const id = formData.get('id') as string;
  if (!id) return;

  const response = await fetch(`${API_BASE}/companies/${id}`, {
    method: 'DELETE'
  });

  if (response.ok) {
    const currentActive = await getActiveCompanyId();
    if (currentActive === id) {
      (await cookies()).delete('activeCompanyId');
    }
    revalidatePath('/');
    revalidatePath('/companies');
  }
}
