package com.a2soft.tej.controller;

import com.a2soft.tej.entity.Company;
import com.a2soft.tej.entity.Invoice;
import com.a2soft.tej.entity.Supplier;
import com.a2soft.tej.repository.CompanyRepository;
import com.a2soft.tej.repository.InvoiceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/export")
public class ExportController {

    @Autowired
    private InvoiceRepository invoiceRepository;

    @Autowired
    private CompanyRepository companyRepository;

    @GetMapping("/xml")
    public ResponseEntity<byte[]> exportXml(
            @RequestParam int annee, 
            @RequestParam int mois,
            @RequestParam String companyId) {

        Company company = companyRepository.findById(companyId).orElse(null);
        if (company == null) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Société non trouvée.".getBytes());
        }

        LocalDate startDate = LocalDate.of(annee, mois, 1);
        LocalDate endDate = YearMonth.of(annee, mois).atEndOfMonth();

        List<Invoice> invoices = invoiceRepository.findByCompanyIdAndDateFactureBetween(companyId, startDate, endDate);

        // Group by Supplier
        Map<Supplier, List<Invoice>> bySupplier = invoices.stream()
                .collect(Collectors.groupingBy(Invoice::getSupplier));

        StringBuilder xml = new StringBuilder();
        xml.append("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n");
        xml.append("<DeclarationTEJ>\n");
        xml.append("  <Entete>\n");
        xml.append("    <MatriculeFiscal>").append(company.getMatriculeFiscal()).append("</MatriculeFiscal>\n");
        xml.append("    <RaisonSociale>").append(company.getRaisonSociale()).append("</RaisonSociale>\n");
        xml.append("    <Exercice>").append(annee).append("</Exercice>\n");
        xml.append("    <Periode>").append(String.format("%02d", mois)).append("</Periode>\n");
        xml.append("    <CodeActe>").append(company.getCodeActe() != null ? company.getCodeActe() : "0").append("</CodeActe>\n");
        xml.append("  </Entete>\n");
        xml.append("  <Lignes>\n");

        double totalGlobalTTC = 0;
        double totalGlobalRS = 0;

        for (Map.Entry<Supplier, List<Invoice>> entry : bySupplier.entrySet()) {
            Supplier s = entry.getKey();
            List<Invoice> invs = entry.getValue();

            double sumHT = invs.stream().mapToDouble(Invoice::getMontantHT).sum();
            double sumTVA = invs.stream().mapToDouble(Invoice::getMontantTVA).sum();
            double sumTTC = invs.stream().mapToDouble(Invoice::getMontantTTC).sum();
            double sumRS = invs.stream().mapToDouble(Invoice::getMontantRS).sum();

            totalGlobalTTC += sumTTC;
            totalGlobalRS += sumRS;

            xml.append("    <Fournisseur>\n");
            xml.append("      <Identifiant>").append(s.getIdentifiant()).append("</Identifiant>\n");
            xml.append("      <RaisonSociale>").append(s.getRaisonSociale()).append("</RaisonSociale>\n");
            xml.append("      <MontantHT>").append(String.format(java.util.Locale.US, "%.3f", sumHT)).append("</MontantHT>\n");
            xml.append("      <MontantTVA>").append(String.format(java.util.Locale.US, "%.3f", sumTVA)).append("</MontantTVA>\n");
            xml.append("      <MontantTTC>").append(String.format(java.util.Locale.US, "%.3f", sumTTC)).append("</MontantTTC>\n");
            xml.append("      <RetenueSource>").append(String.format(java.util.Locale.US, "%.3f", sumRS)).append("</RetenueSource>\n");
            xml.append("    </Fournisseur>\n");
        }

        xml.append("  </Lignes>\n");
        xml.append("  <Totaux>\n");
        xml.append("    <TotalMntTTC>").append(String.format(java.util.Locale.US, "%.3f", totalGlobalTTC)).append("</TotalMntTTC>\n");
        xml.append("    <TotalRetenue>").append(String.format(java.util.Locale.US, "%.3f", totalGlobalRS)).append("</TotalRetenue>\n");
        xml.append("  </Totaux>\n");
        xml.append("</DeclarationTEJ>\n");

        String filename = String.format("TEJ_%s_%d_%02d.xml", company.getMatriculeFiscal(), annee, mois);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_XML);
        headers.set(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"");

        return new ResponseEntity<>(xml.toString().getBytes(), headers, HttpStatus.OK);
    }
}
