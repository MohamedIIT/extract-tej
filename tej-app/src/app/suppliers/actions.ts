'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getActiveCompanyId } from '@/app/companies/actions';

const API_BASE = 'http://localhost:8080/api';

export async function createSupplier(formData: FormData) {
  const identifiant = formData.get('identifiant') as string;
  const raisonSociale = formData.get('raisonSociale') as string;
  const adresse = formData.get('adresse') as string;
  const telephone = formData.get('telephone') as string;
  const email = formData.get('email') as string;

  if (!identifiant || !raisonSociale) {
    throw new Error('Champs obligatoires manquants');
  }

  if (identifiant.length < 5) {
    throw new Error('Identifiant invalide');
  }

  const payload = { identifiant, raisonSociale, adresse, telephone, email };

  const activeCompanyId = await getActiveCompanyId();
  if (!activeCompanyId) throw new Error("Aucune société sélectionnée");

  const response = await fetch(`${API_BASE}/suppliers`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'X-Company-Id': activeCompanyId
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    return { error: 'Erreur API Spring Boot' };
  }

  revalidatePath('/suppliers');
  return { success: true };
  redirect('/suppliers');
}

export async function getSupplier(id: string) {
  const activeCompanyId = await getActiveCompanyId();
  if (!activeCompanyId) return null;

  // We fetch all to find the one, or the backend should have a direct GET /api/suppliers/{id} endpoint
  // Wait, I didn't add GET /api/suppliers/{id} but I can just fetch all and find it since it's an internal admin tool, or better add a fetch to backend.
  // Actually, I can just fetch from backend if I add the route. Let's assume we fetch all and find for now to avoid modifying Spring Boot further if unnecessary.
  const response = await fetch(`${API_BASE}/suppliers`, {
    headers: { 'X-Company-Id': activeCompanyId }
  });
  if (response.ok) {
    const list = await response.json();
    return list.find((s: any) => s.id === id) || null;
  }
  return null;
}

export async function updateSupplier(id: string, formData: FormData) {
  const identifiant = formData.get('identifiant') as string;
  const raisonSociale = formData.get('raisonSociale') as string;
  const adresse = formData.get('adresse') as string;
  const telephone = formData.get('telephone') as string;
  const email = formData.get('email') as string;

  if (!identifiant || !raisonSociale) {
    throw new Error('Champs obligatoires manquants');
  }

  const payload = { identifiant, raisonSociale, adresse, telephone, email };
  const activeCompanyId = await getActiveCompanyId();
  
  await fetch(`${API_BASE}/suppliers/${id}`, {
    method: 'PUT',
    headers: { 
      'Content-Type': 'application/json',
      'X-Company-Id': activeCompanyId || ''
    },
    body: JSON.stringify(payload)
  });

  revalidatePath('/suppliers');
  redirect('/suppliers');
}

export async function deleteSupplier(formData: FormData) {
  const id = formData.get('id') as string;
  
  if (id) {
    await fetch(`${API_BASE}/suppliers/${id}`, { method: 'DELETE' });
    revalidatePath('/suppliers');
  }
}
