'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getActiveCompanyId } from '@/app/companies/actions';

export async function createInvoice(formData: FormData) {
  const activeCompanyId = await getActiveCompanyId();
  if (!activeCompanyId) return { error: "Aucun dossier actif" };

  const response = await fetch('http://localhost:8080/api/invoices', {
    method: 'POST',
    headers: { 'X-Company-Id': activeCompanyId },
    body: formData
  });

  if (!response.ok) {
    const errorText = await response.text();
    return { error: 'Erreur: ' + errorText };
  }

  revalidatePath('/invoices');
  redirect('/invoices');
}
