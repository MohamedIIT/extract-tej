package com.a2soft.tej.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Company {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(unique = true, nullable = false)
    private String matriculeFiscal;

    @Column(nullable = false)
    private String raisonSociale;

    @Column(nullable = false)
    private String adresse;

    private String codeActe;
    private String telephone;
    private String email;
    private String codeCategorie;
    private String codeTva;
    private String activite;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
