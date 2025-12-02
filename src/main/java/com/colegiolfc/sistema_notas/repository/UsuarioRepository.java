package com.colegiolfc.sistema_notas.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.colegiolfc.sistema_notas.model.Usuario;

import java.util.Optional;

@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    Optional<Usuario> findByEmail(String email);
    Optional<Usuario> findByCodigo(String codigo);
    boolean existsByEmail(String email);
    boolean existsByCodigo(String codigo);
}