package com.a2soft.tej.repository;

import com.a2soft.tej.entity.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.data.domain.Sort;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, String> {

    List<Invoice> findByCompanyId(String companyId, Sort sort);
    long countByCompanyId(String companyId);
    
    @Query("SELECT i FROM Invoice i WHERE i.company.id = :companyId AND i.dateFacture >= :startDate AND i.dateFacture <= :endDate")
    List<Invoice> findByCompanyIdAndDateFactureBetween(@Param("companyId") String companyId, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);
}
