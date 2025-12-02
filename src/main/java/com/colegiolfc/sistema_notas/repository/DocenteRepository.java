package com.colegiolfc.sistema_notas.repository;

import com.colegiolfc.sistema_notas.model.Docente;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface DocenteRepository extends JpaRepository<Docente, Long> {
    Optional<Docente> findByEmail(String email);
    
    @Query("SELECT d FROM Docente d WHERE d.codigo = :codigo")
    Optional<Docente> findByCodigo(@Param("codigo") String codigo);
    
    @Query("SELECT d FROM Docente d WHERE UPPER(d.nombres) LIKE UPPER(CONCAT('%', :nombre, '%')) OR UPPER(d.apellidos) LIKE UPPER(CONCAT('%', :nombre, '%'))")
    List<Docente> findByNombreContaining(@Param("nombre") String nombre);

    // Nuevo método para obtener el último docente por código
    Optional<Docente> findTopByOrderByCodigoDesc();
}