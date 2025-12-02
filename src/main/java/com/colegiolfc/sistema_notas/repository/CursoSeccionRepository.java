package com.colegiolfc.sistema_notas.repository;

import com.colegiolfc.sistema_notas.model.CursoSeccion;
import com.colegiolfc.sistema_notas.model.Docente;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CursoSeccionRepository extends JpaRepository<CursoSeccion, Long> {
    
    // ✅ Métodos que funcionan con tu estructura actual
    
    // 1. Buscar cursos sin docente asignado
    List<CursoSeccion> findByDocenteIsNull();
    
    // 2. Buscar cursos por docente
    List<CursoSeccion> findByDocente(Docente docente);
    
    // 3. Buscar cursos por ID de docente usando @Query
    @Query("SELECT cs FROM CursoSeccion cs WHERE cs.docente.id = :docenteId")
    List<CursoSeccion> findByDocenteId(@Param("docenteId") Long docenteId);
    @Query("SELECT cs FROM CursoSeccion cs WHERE cs.docente.id = :docenteId AND cs.seccion.nombre = :seccionNombre")
    List<CursoSeccion> findByDocenteAndSeccion(@Param("docenteId") Long docenteId, @Param("seccionNombre") String seccionNombre);
    // 4. Buscar cursos disponibles ordenados
    @Query("SELECT cs FROM CursoSeccion cs WHERE cs.docente IS NULL ORDER BY cs.curso.nombre, cs.seccion.nombre")
    List<CursoSeccion> findCursosDisponiblesOrdenados();
    
    // 5. Buscar si un curso específico tiene docente
    @Query("SELECT cs FROM CursoSeccion cs WHERE cs.curso.id = :cursoId AND cs.seccion.id = :seccionId")
    List<CursoSeccion> findByCursoAndSeccion(@Param("cursoId") Long cursoId, @Param("seccionId") Long seccionId);
}