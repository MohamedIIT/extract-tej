package com.a2soft.tej.repository;

import com.a2soft.tej.entity.Supplier;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import org.springframework.data.domain.Sort;
import java.util.List;

@Repository
public interface SupplierRepository extends JpaRepository<Supplier, String> {
    List<Supplier> findByCompanyId(String companyId, Sort sort);
    long countByCompanyId(String companyId);
}
