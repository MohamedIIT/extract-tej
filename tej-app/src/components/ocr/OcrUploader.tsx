"use client";

import React, { useState, useEffect } from 'react';
import { UploadCloud, CheckCircle, Loader2 } from 'lucide-react';
import Tesseract from 'tesseract.js';
import styles from './OcrUploader.module.css';
import { createInvoice } from '@/app/invoices/actions';
import { extractPdfText, extractInvoiceWithAI } from '@/app/ocr/actions';
import { useTransition } from 'react';

type Supplier = {
  id: string;
  identifiant: string;
  raisonSociale: string;
};

export function OcrUploader({ suppliers, activeCompanyId, companyName }: { suppliers: Supplier[], activeCompanyId: string, companyName?: string }) {
  const [localSuppliers, setLocalSuppliers] = useState<Supplier[]>(suppliers);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [progress, setProgress] = useState(0);
  const [extractedText, setExtractedText] = useState("");
  const isPdf = file?.type === 'application/pdf';
  
  // Form fields
  const [numero, setNumero] = useState("");
  const [montantHT, setMontantHT] = useState("");
  const [montantTTC, setMontantTTC] = useState("");
  const [montantTVA, setMontantTVA] = useState("");
  const [supplierId, setSupplierId] = useState("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
      setExtractedText(""); // Reset
    }
  };

  const processOCR = async () => {
    if (!file) return;
    
    setIsProcessing(true);
    setProgress(0);
    
    try {
      let text = "";
      
      if (isPdf) {
        setProgress(50); // Mettre à jour l'état
        const formData = new FormData();
        formData.append('file', file);
        const result = await extractPdfText(formData);
        
        if (result.error || !result.text || result.text.trim().length === 0) {
          throw new Error("Impossible de lire ce PDF. S'agit-il d'un fichier scanné ? Seuls les PDF numériques sont supportés (sinon convertissez-le en JPG pour forcer l'OCR).");
        }
        text = result.text;
        setProgress(100);
      } else {
        const result = await Tesseract.recognize(
          file,
          'fra',
          {
            logger: m => {
              if (m.status === 'recognizing text') {
                setProgress(Math.round(m.progress * 100));
              }
            }
          }
        );
        text = result.data.text;
      }
      
      setProgress(75);
      setExtractedText(text);
      
      // Essayer avec l'IA Groq d'abord
      const aiResult = await extractInvoiceWithAI(text);
      if (aiResult.data) {
        if (aiResult.data.numero) setNumero(aiResult.data.numero);
        if (aiResult.data.montantHT) setMontantHT(String(aiResult.data.montantHT));
        if (aiResult.data.montantTVA) setMontantTVA(String(aiResult.data.montantTVA));
        if (aiResult.data.montantTTC) setMontantTTC(String(aiResult.data.montantTTC));
        
        // Match supplier with simple fuzzy
        let validSupplierId = "";
        if (aiResult.data.supplierName) {
           for (const sup of localSuppliers) {
             if (aiResult.data.supplierName.toLowerCase().includes(sup.raisonSociale.toLowerCase()) || 
                 sup.raisonSociale.toLowerCase().includes(aiResult.data.supplierName.toLowerCase()) ||
                 (aiResult.data.supplierIdentifiant && sup.identifiant && sup.identifiant.includes(aiResult.data.supplierIdentifiant))) {
               validSupplierId = sup.id;
               setSupplierId(sup.id);
               break;
             }
           }
        }
        
        // Auto-création si non trouvé
        if (!validSupplierId && aiResult.data.supplierName) {
            try {
                let identif = aiResult.data.supplierIdentifiant;
                if (!identif || identif.toString().length < 5 || identif.toLowerCase() === 'null') {
                   identif = "A-COMPLETER-" + Math.floor(Math.random()*10000);
                }

                const res = await fetch('http://localhost:8080/api/suppliers', {
                    method: 'POST',
                    headers: { 
                      'Content-Type': 'application/json',
                      'X-Company-Id': activeCompanyId
                    },
                    body: JSON.stringify({ 
                        raisonSociale: aiResult.data.supplierName, 
                        identifiant: identif,
                        adresse: aiResult.data.supplierAdresse || "",
                        telephone: aiResult.data.supplierTelephone || "",
                        email: aiResult.data.supplierEmail || ""
                    })
                });
                if (res.ok) {
                   const newSup = await res.json();
                   setLocalSuppliers(prev => [...prev, newSup]);
                   setSupplierId(newSup.id);
                } else {
                   const errText = await res.text();
                   console.error("Erreur de création fournisseur (Backend):", res.status, errText);
                }
            } catch (err) {
                console.error("Impossible de créer le fournisseur auto", err);
            }
        }
      } else {
        // Fallback simple logic (Regex based) if AI fails or no API key
        if(aiResult.error) {
           console.warn("AI Fallback déclenché:", aiResult.error);
        }
        extractDataAndAutoFill(text);
      }
      
      setProgress(100);
    } catch (err: any) {
      console.error(err);
      alert("Erreur lors du traitement OCR : " + (err.message || ""));
    } finally {
      setIsProcessing(false);
    }
  };

  const submitWithFile = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    if (file) {
      formData.append('document', file);
    }
    
    startTransition(async () => {
      const result = await createInvoice(formData);
      if (result?.error) {
        alert(result.error);
      }
    });
  };

  const extractDataAndAutoFill = (text: string) => {
    // 1. Chercher un numéro de facture
    const numMatch = text.match(/Facture (?:N°|No|Num|#)?\s*([A-Za-z0-9_-]+)/i);
    if (numMatch) setNumero(numMatch[1]);

    // 2. Chercher les montants (TTC, HT)
    // RegExp pour trouver un nombre (ex: 1 200,50 ou 1200.50)
    const amountRegex = /(?:TTC|Total|Net à payer)[\s:]*([\d\s,.]+)/i;
    const ttcMatch = text.match(amountRegex);
    if (ttcMatch) {
      const cleanNum = ttcMatch[1].replace(/\s/g, '').replace(',', '.');
      setMontantTTC(cleanNum);
    }

    const htRegex = /(?:HT|Total HT)[\s:]*([\d\s,.]+)/i;
    const htMatch = text.match(htRegex);
    if (htMatch) {
      const cleanNum = htMatch[1].replace(/\s/g, '').replace(',', '.');
      setMontantHT(cleanNum);
    }
    
    // 3. Chercher un fournisseur par nom
    for (const sup of suppliers) {
      if (text.toLowerCase().includes(sup.raisonSociale.toLowerCase())) {
        setSupplierId(sup.id);
        break;
      }
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.uploadSection}>
        {preview ? (
          <div className={styles.previewContainer}>
            {isPdf ? (
              <iframe src={preview} title="Facture PDF" className={styles.previewImage} style={{ backgroundColor: '#fff', minHeight: '500px', border: '1px solid var(--border-color)' }} />
            ) : (
              <img src={preview} alt="Facture" className={styles.previewImage} />
            )}
            <div className={styles.actionsBox}>
              {!extractedText && !isProcessing && (
                <button onClick={processOCR} className="btn-primary" type="button">
                  {isPdf ? "Extraire les données du PDF" : "Lancer l'extraction OCR"}
                </button>
              )}
              {isProcessing && (
                <div className={styles.progressBox}>
                  <Loader2 className={styles.spin} />
                  <span>Traitement en cours... {progress}%</span>
                </div>
              )}
            </div>
          </div>
        ) : (
          <label className={styles.dropzone}>
            <input name="document" type="file" accept="image/*,application/pdf" onChange={handleFileChange} hidden />
            <UploadCloud size={48} color="var(--accent-primary)" />
            <h3>Cliquez ou glissez une facture ici</h3>
            <p>Formats supportés: JPG, PNG, PDF</p>
          </label>
        )}

        {extractedText && (
          <div className={styles.extractedText}>
            <h4>Texte Brut Extrait</h4>
            <pre>{extractedText.substring(0, 500)}...</pre>
          </div>
        )}
      </div>

      <div className={styles.formSection}>
        <h3>Vérification et Validation</h3>
        <form onSubmit={submitWithFile} className={styles.form}>
          <div className="form-group" style={{ marginBottom: '1.5rem', padding: '0.5rem', backgroundColor: 'var(--bg-secondary)', borderLeft: '4px solid var(--primary-color)', borderRadius: '4px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Dossier Client Actif</span>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginTop: '0.2rem' }}>
              {companyName || "Société sélectionnée"}
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.2rem', marginField: 0 }}>
              Cette facture sera enregistrée sous cette organisation.
            </p>
          </div>

          <div className="form-group">
            <label className="form-label">Fournisseur</label>
            <select name="supplierId" className="form-input" value={supplierId} onChange={e => setSupplierId(e.target.value)} required>
              <option value="">Sélectionnez un fournisseur</option>
              {localSuppliers.map(s => (
                <option key={s.id} value={s.id}>{s.raisonSociale} ({s.identifiant})</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Numéro de Facture</label>
            <input type="text" name="numero" className="form-input" value={numero} onChange={e => setNumero(e.target.value)} required />
          </div>

          <div className="form-group" style={{ marginTop: '1rem' }}>
            <label className="form-label">Nature de Charge (Imputation)</label>
            <select name="natureCharge" className="form-input" required>
              <option value="">Sélectionnez l'imputation</option>
              <option value="Achats de marchandises">Achats de marchandises</option>
              <option value="Services extérieurs">Services extérieurs</option>
              <option value="Loyers et charges locatives">Loyers et charges locatives</option>
              <option value="Entretien et réparations">Entretien et réparations</option>
              <option value="Frais de télécommunication">Frais de télécommunication</option>
              <option value="Fournitures de bureau">Fournitures de bureau</option>
              <option value="Honoraires">Honoraires</option>
              <option value="Autres">Autres charges externes</option>
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Date Facture</label>
              <input type="date" name="dateFacture" className="form-input" required defaultValue={new Date().toISOString().split('T')[0]} />
            </div>
            <div className="form-group">
              <label className="form-label">Date Paiement</label>
              <input type="date" name="datePaiement" className="form-input" />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Montant HT</label>
              <input type="number" step="0.001" name="montantHT" className="form-input" value={montantHT} onChange={e => setMontantHT(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Montant TVA</label>
              <input type="number" step="0.001" name="montantTVA" className="form-input" value={montantTVA} onChange={e => setMontantTVA(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Montant TTC</label>
              <input type="number" step="0.001" name="montantTTC" className="form-input" value={montantTTC} onChange={e => setMontantTTC(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">Taux TVA (%)</label>
              <input type="number" step="0.01" name="tauxTVA" className="form-input" required defaultValue="19" />
            </div>
            <div className="form-group">
              <label className="form-label">Mnt Retenue (RS)</label>
              <input type="number" step="0.001" name="montantRS" className="form-input" defaultValue="0" />
            </div>
          </div>

          <button type="submit" className="btn-primary" style={{ marginTop: '1rem', width: '100%' }} disabled={isPending}>
            {isPending ? <Loader2 size={18} className={styles.spin} /> : <CheckCircle size={18} />}
            {isPending ? 'Sauvegarde...' : 'Valider et Sauvegarder'}
          </button>
        </form>
      </div>
    </div>
  );
}
