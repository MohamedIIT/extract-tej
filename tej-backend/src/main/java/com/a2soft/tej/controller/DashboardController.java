package com.a2soft.tej.controller;

import com.a2soft.tej.entity.Invoice;
import com.a2soft.tej.repository.InvoiceRepository;
import com.a2soft.tej.repository.SupplierRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestHeader;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    @Autowired
    private InvoiceRepository invoiceRepository;

    @Autowired
    private SupplierRepository supplierRepository;

    @GetMapping
    public Map<String, Object> getDashboardStats(@RequestHeader("X-Company-Id") String companyId) {
        Map<String, Object> stats = new HashMap<>();

        long totalSuppliers = supplierRepository.countByCompanyId(companyId);
        long totalInvoices = invoiceRepository.countByCompanyId(companyId);

        List<Invoice> allInvoices = invoiceRepository.findByCompanyId(companyId, Sort.by(Sort.Direction.DESC, "createdAt"));
        
        double totalGlobalTTC = allInvoices.stream().mapToDouble(Invoice::getMontantTTC).sum();
        
        // Stats by nature of charge for pie chart
        Map<String, Double> montantByCharge = allInvoices.stream()
                .filter(i -> i.getNatureCharge() != null && !i.getNatureCharge().isEmpty())
                .collect(Collectors.groupingBy(
                        Invoice::getNatureCharge,
                        Collectors.summingDouble(Invoice::getMontantHT)
                ));
                
        // Format for recharts
        List<Map<String, Object>> chartData = montantByCharge.entrySet().stream()
                .map(e -> {
                    Map<String, Object> item = new HashMap<>();
                    item.put("name", e.getKey());
                    item.put("value", Math.round(e.getValue() * 1000.0) / 1000.0);
                    return item;
                })
                .collect(Collectors.toList());

        // Recent limit 5
        List<Invoice> recent = invoiceRepository.findByCompanyId(
                companyId,
                Sort.by(Sort.Direction.DESC, "createdAt")
        );
        if (recent.size() > 5) {
            recent = recent.subList(0, 5);
        }

        stats.put("totalSuppliers", totalSuppliers);
        stats.put("totalInvoices", totalInvoices);
        stats.put("totalGlobalTTC", Math.round(totalGlobalTTC * 1000.0) / 1000.0);
        stats.put("chartData", chartData);
        stats.put("recentInvoices", recent);

        return stats;
    }
}
