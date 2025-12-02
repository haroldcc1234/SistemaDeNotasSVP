package com.colegiolfc.sistema_notas.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.colegiolfc.sistema_notas.model.Seccion;

import java.util.List;
import java.util.Optional;

@Repository
public interface SeccionRepository extends JpaRepository<Seccion, Long> {
    Optional<Seccion> findByNombre(String nombre);

    // En SeccionRepository.java
    @Query("SELECT DISTINCT cs.seccion FROM CursoSeccion cs WHERE cs.docente.id = :docenteId")
    List<Seccion> findByDocenteId(@Param("docenteId") Long docenteId);
}