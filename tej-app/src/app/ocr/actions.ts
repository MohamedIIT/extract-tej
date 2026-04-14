'use server';

import { Mistral } from '@mistralai/mistralai';

const mistral = new Mistral({
  apiKey: process.env.MISTRAL_API_KEY || 'MISSING_KEY'
});

export async function extractPdfText(formData: FormData): Promise<{ text?: string, error?: string }> {
  try {
    const file = formData.get('file') as File;
    if (!file) {
      return { error: "Aucun fichier fourni" };
    }

    // Call Java Backend for robust PDF Box extraction
    const response = await fetch('http://localhost:8080/api/pdf/extract', {
        method: 'POST',
        body: formData
    });

    if (!response.ok) {
        const errText = await response.text();
        return { error: errText };
    }
    
    const text = await response.text();
    return { text };
  } catch (err: any) {
    console.error("Erreur PDF Parse:", err);
    return { error: err.message || "Impossible de lire le PDF" };
  }
}

export async function extractInvoiceWithAI(rawText: string) {
  try {
    if (!process.env.MISTRAL_API_KEY || process.env.MISTRAL_API_KEY === 'MISSING_KEY') {
      return { error: "Clé MISTRAL_API_KEY manquante dans le fichier .env" };
    }

    const prompt = `Voici le texte brut extrait d'une facture.
Analyse-le et retourne UNIQUEMENT un objet JSON valide avec les clés suivantes, sans aucun commentaire ni formatage markdown :
- "numero": le numéro de la facture
- "montantHT": le montant HT global (un nombre)
- "montantTVA": le montant de la TVA (un nombre)
- "montantTTC": le montant TTC à payer (un nombre)
- "supplierName": le nom du fournisseur (Raison Sociale)
- "supplierIdentifiant": le matricule fiscal / Code TVA / identifiant du fournisseur (ex: 828712/A/B/M/000)
- "supplierAdresse": l'adresse physique complète du fournisseur
- "supplierTelephone": le ou les numéros de téléphone du fournisseur
- "supplierEmail": l'adresse e-mail du fournisseur

Texte de la facture:
"""
${rawText}
"""
`;

    const chatCompletion = await mistral.chat.complete({
      model: 'mistral-large-latest',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0,
      responseFormat: { type: "json_object" }
    });

    // Mistral SDK v1 chat completion response structure: chatCompletion.choices[0].message.content
    const content = chatCompletion.choices?.[0]?.message?.content as string;
    if (!content) return { error: "L'IA n'a pas retourné de résultat" };

    return { data: JSON.parse(content) };
  } catch (err: any) {
    console.error("Erreur AI:", err);
    return { error: "Erreur lors de l'analyse IA de la facture" };
  }
}
