package com.a2soft.tej.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import com.fasterxml.jackson.annotation.JsonIgnore;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Invoice {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(nullable = false)
    private String numero;

    @Column(nullable = false)
    private LocalDate dateFacture;

    private LocalDate datePaiement;

    @Column(nullable = false)
    private Double montantHT;

    @Column(nullable = false)
    private Double tauxTVA;

    @Column(nullable = false)
    private Double montantTVA;

    @Column(nullable = false)
    private Double montantTTC;

    @Builder.Default
    private Double montantRS = 0.0;

    private String natureCharge;

    private String documentUrl;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "supplier_id", nullable = false)
    private Supplier supplier;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
