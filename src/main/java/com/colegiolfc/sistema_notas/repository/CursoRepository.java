package com.colegiolfc.sistema_notas.repository;

import com.colegiolfc.sistema_notas.model.Curso;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CursoRepository extends JpaRepository<Curso, Long> {
    
    // ✅ Métodos SEGUROS (no usan 'estado')
    List<Curso> findByNombreContaining(String nombre);
    
    List<Curso> findAllByOrderByNombreAsc();
    
    @Query("SELECT c FROM Curso c WHERE LOWER(c.nombre) LIKE LOWER(CONCAT('%', :nombre, '%'))")
    List<Curso> buscarPorNombre(@Param("nombre") String nombre);
    
    @Query("SELECT c FROM Curso c ORDER BY c.nombre")
    List<Curso> obtenerTodosOrdenados();
    
    // ❌ NO agregues métodos con 'estado' hasta que agregues el campo a la entidad
}