package com.colegiolfc.sistema_notas.repository;

import com.colegiolfc.sistema_notas.model.Alumno;
import com.colegiolfc.sistema_notas.model.CursoSeccion;
import com.colegiolfc.sistema_notas.model.Nota;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface NotaRepository extends JpaRepository<Nota, Long> {
    // ✅ Métodos existentes
    Optional<Nota> findByAlumnoAndCursoSeccionAndBimestre(Alumno alumno, CursoSeccion cursoSeccion, Integer bimestre);
    
    Optional<Nota> findByAlumnoIdAndCursoSeccionIdAndBimestre(Long alumnoId, Long cursoSeccionId, Integer bimestre);
    
    // ✅ Métodos requeridos
    List<Nota> findByAlumno(Alumno alumno);
    List<Nota> findByAlumnoId(Long alumnoId);
    
    List<Nota> findByAlumnoAndBimestre(Alumno alumno, Integer bimestre);
    List<Nota> findByAlumnoIdAndBimestre(Long alumnoId, Integer bimestre);
    
    List<Nota> findByCursoSeccionAndBimestre(CursoSeccion cursoSeccion, Integer bimestre);
    
    // ✅ CORREGIDO: Reemplazar con consulta JPQL
    @Query("SELECT n FROM Nota n WHERE n.cursoSeccion.seccion.nombre = :seccionNombre AND n.bimestre = :bimestre")
    List<Nota> findBySeccionAndBimestre(@Param("seccionNombre") String seccionNombre, @Param("bimestre") Integer bimestre);
    List<Nota> findByCursoSeccionId(Long cursoSeccionId);
    
    @Query("SELECT n FROM Nota n " +
           "JOIN n.cursoSeccion cs " +
           "WHERE (:seccionId IS NULL OR cs.seccion.id = :seccionId) " +
           "AND (:bimestre IS NULL OR n.bimestre = :bimestre) " +
           "AND (:cursoId IS NULL OR cs.curso.id = :cursoId)")
    List<Nota> findWithFilters(@Param("seccionId") Long seccionId, @Param("bimestre") Integer bimestre, @Param("cursoId") Long cursoId);

}