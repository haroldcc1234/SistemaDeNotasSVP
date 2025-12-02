package com.colegiolfc.sistema_notas.repository;

import com.colegiolfc.sistema_notas.model.Alumno;
import com.colegiolfc.sistema_notas.model.Asistencia;
import com.colegiolfc.sistema_notas.model.CursoSeccion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AsistenciaRepository extends JpaRepository<Asistencia, Long> {

    // Métodos existentes
    List<Asistencia> findByAlumno(Alumno alumno);

    List<Asistencia> findByAlumnoAndBimestre(Alumno alumno, Integer bimestre);

    List<Asistencia> findByCursoSeccionAndBimestre(CursoSeccion cursoSeccion, Integer bimestre);

    // CORREGIDO: Buscar por entidades Alumno y CursoSeccion, no por IDs
    Optional<Asistencia> findByAlumnoAndCursoSeccionAndFecha(Alumno alumno, CursoSeccion cursoSeccion, LocalDate fecha);

    @Query("SELECT a FROM Asistencia a WHERE a.alumno.seccion.nombre = :seccionNombre AND a.bimestre = :bimestre")
    List<Asistencia> findBySeccionAndBimestre(@Param("seccionNombre") String seccionNombre,
            @Param("bimestre") Integer bimestre);

    @Query("SELECT a FROM Asistencia a WHERE a.alumno.id = :alumnoId AND a.bimestre = :bimestre")
    List<Asistencia> findByAlumnoIdAndBimestre(@Param("alumnoId") Long alumnoId, @Param("bimestre") Integer bimestre);

    // NUEVO: Método para buscar por alumnoId (necesario para el servicio)
    @Query("SELECT a FROM Asistencia a WHERE a.alumno.id = :alumnoId")
    List<Asistencia> findByAlumnoId(@Param("alumnoId") Long alumnoId);

    // NUEVO: Método para buscar por cursoSeccion y fecha
    @Query("SELECT a FROM Asistencia a WHERE a.cursoSeccion.id = :cursoSeccionId AND a.fecha = :fecha")
    List<Asistencia> findByCursoSeccionAndFecha(@Param("cursoSeccionId") Long cursoSeccionId,
            @Param("fecha") LocalDate fecha);

    // Agregar este método al AsistenciaRepository
    @Query("SELECT a FROM Asistencia a WHERE a.cursoSeccion.id = :cursoSeccionId AND a.fecha = :fecha AND a.bimestre = :bimestre")
    List<Asistencia> findByCursoSeccionAndFechaAndBimestre(@Param("cursoSeccionId") Long cursoSeccionId,
            @Param("fecha") LocalDate fecha,
            @Param("bimestre") Integer bimestre);
}