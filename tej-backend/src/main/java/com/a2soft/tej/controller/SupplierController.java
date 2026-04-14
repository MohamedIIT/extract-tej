package com.a2soft.tej.controller;

import com.a2soft.tej.entity.Supplier;
import com.a2soft.tej.entity.Company;
import com.a2soft.tej.repository.SupplierRepository;
import com.a2soft.tej.repository.CompanyRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/suppliers")
public class SupplierController {

    @Autowired
    private SupplierRepository repository;

    @Autowired
    private CompanyRepository companyRepository;

    @GetMapping
    public ResponseEntity<List<Supplier>> getAllSuppliers(@RequestHeader("X-Company-Id") String companyId) {
        return ResponseEntity.ok(repository.findByCompanyId(companyId, Sort.by(Sort.Direction.DESC, "createdAt")));
    }

    @PostMapping
    public ResponseEntity<Supplier> createSupplier(@RequestHeader("X-Company-Id") String companyId, @RequestBody Supplier supplier) {
        Company company = companyRepository.findById(companyId).orElse(null);
        if (company == null) {
            return ResponseEntity.badRequest().build();
        }
        
        if (supplier.getIdentifiant() == null || supplier.getIdentifiant().length() < 5) {
            return ResponseEntity.badRequest().build();
        }
        
        supplier.setCompany(company);
        Supplier saved = repository.save(supplier);
        return ResponseEntity.ok(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Supplier> updateSupplier(@PathVariable String id, @RequestBody Supplier supplier) {
        Supplier existing = repository.findById(id).orElse(null);
        if (existing == null) {
            return ResponseEntity.notFound().build();
        }
        
        existing.setIdentifiant(supplier.getIdentifiant());
        existing.setRaisonSociale(supplier.getRaisonSociale());
        existing.setAdresse(supplier.getAdresse());
        existing.setTelephone(supplier.getTelephone());
        existing.setEmail(supplier.getEmail());
        
        return ResponseEntity.ok(repository.save(existing));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSupplier(@PathVariable String id) {
        if (repository.existsById(id)) {
            repository.deleteById(id);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
}
