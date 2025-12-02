package com.colegiolfc.sistema_notas.repository;

import com.colegiolfc.sistema_notas.model.Alumno;
import com.colegiolfc.sistema_notas.model.Seccion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;


@Repository
public interface AlumnoRepository extends JpaRepository<Alumno, Long> {
   
    
    Optional<Alumno> findByEmail(String email);
    
    // Método para buscar alumnos por sección
    @Query("SELECT a FROM Alumno a WHERE a.seccion.id = :seccionId")
    List<Alumno> findBySeccionId(@Param("seccionId") Long seccionId);
    
    // Método para buscar alumnos por nombre de sección
    @Query("SELECT a FROM Alumno a WHERE a.seccion.nombre = :seccionNombre")
    List<Alumno> findBySeccionNombre(@Param("seccionNombre") String seccionNombre);
    
    // Método para buscar por sección (entity)
    List<Alumno> findBySeccion(Seccion seccion);
    
    Optional<Alumno> findByCodigo(String codigo);

    // Nuevo método para obtener el último alumno por código
    Optional<Alumno> findTopByOrderByCodigoDesc();
}