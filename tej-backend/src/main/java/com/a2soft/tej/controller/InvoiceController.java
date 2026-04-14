package com.a2soft.tej.controller;

import com.a2soft.tej.entity.Company;
import com.a2soft.tej.entity.Invoice;
import com.a2soft.tej.entity.Supplier;
import com.a2soft.tej.repository.CompanyRepository;
import com.a2soft.tej.repository.InvoiceRepository;
import com.a2soft.tej.repository.SupplierRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/invoices")
public class InvoiceController {

    @Autowired
    private InvoiceRepository invoiceRepository;
    
    @Autowired
    private SupplierRepository supplierRepository;
    
    @Autowired
    private CompanyRepository companyRepository;

    @GetMapping
    public ResponseEntity<List<Invoice>> getAllInvoices(@RequestHeader("X-Company-Id") String companyId) {
        return ResponseEntity.ok(invoiceRepository.findByCompanyId(companyId, Sort.by(Sort.Direction.DESC, "createdAt")));
    }

    @PostMapping
    public ResponseEntity<?> createInvoice(
            @RequestHeader("X-Company-Id") String companyId,
            @RequestParam("numero") String numero,
            @RequestParam("dateFacture") String dateFacture,
            @RequestParam(value = "datePaiement", required = false) String datePaiement,
            @RequestParam("montantHT") Double montantHT,
            @RequestParam("tauxTVA") Double tauxTVA,
            @RequestParam("montantTVA") Double montantTVA,
            @RequestParam("montantTTC") Double montantTTC,
            @RequestParam(value = "montantRS", defaultValue = "0") Double montantRS,
            @RequestParam(value = "natureCharge", required = false) String natureCharge,
            @RequestParam("supplierId") String supplierId,
            @RequestParam(value = "document", required = false) MultipartFile document) {

        Company company = companyRepository.findById(companyId).orElse(null);
        if (company == null) {
            return ResponseEntity.badRequest().body("Société non trouvée.");
        }

        Supplier supplier = supplierRepository.findById(supplierId).orElse(null);
        if (supplier == null) {
            return ResponseEntity.badRequest().body("Fournisseur invalide.");
        }

        String documentUrl = null;
        if (document != null && !document.isEmpty()) {
            try {
                String uploadDir = new File("../tej-app/public/uploads").getAbsolutePath();
                File dir = new File(uploadDir);
                if (!dir.exists()) dir.mkdirs();

                String filename = System.currentTimeMillis() + "_" + document.getOriginalFilename().replaceAll("[^a-zA-Z0-9.]", "_");
                Path filePath = Paths.get(uploadDir, filename);
                Files.write(filePath, document.getBytes());

                documentUrl = "/uploads/" + filename;
            } catch (IOException e) {
                e.printStackTrace();
            }
        }

        Invoice invoice = Invoice.builder()
                .numero(numero)
                .dateFacture(LocalDate.parse(dateFacture))
                .datePaiement(datePaiement != null && !datePaiement.isEmpty() && !datePaiement.equals("undefined") ? LocalDate.parse(datePaiement) : null)
                .montantHT(montantHT)
                .tauxTVA(tauxTVA)
                .montantTVA(montantTVA)
                .montantTTC(montantTTC)
                .montantRS(montantRS)
                .natureCharge(natureCharge)
                .documentUrl(documentUrl)
                .supplier(supplier)
                .company(company)
                .build();

        return ResponseEntity.ok(invoiceRepository.save(invoice));
    }
}
