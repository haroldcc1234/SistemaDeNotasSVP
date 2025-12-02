package com.colegiolfc.sistema_notas.service;

import com.colegiolfc.sistema_notas.dto.AsistenciaRequest;
import com.colegiolfc.sistema_notas.model.*;
import com.colegiolfc.sistema_notas.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class AsistenciaService {

    @Autowired
    private AsistenciaRepository asistenciaRepository;

    @Autowired
    private AlumnoRepository alumnoRepository;

    @Autowired
    private CursoSeccionRepository cursoSeccionRepository;

    @Autowired
    private DocenteRepository docenteRepository;

    @Transactional
    public Asistencia registrarAsistencia(AsistenciaRequest request, String docenteEmail) {
        Alumno alumno = alumnoRepository.findById(request.getAlumnoId())
                .orElseThrow(() -> new RuntimeException("Alumno no encontrado"));

        CursoSeccion cursoSeccion = cursoSeccionRepository.findById(request.getCursoSeccionId())
                .orElseThrow(() -> new RuntimeException("CursoSeccion no encontrado"));

        Docente docente = docenteRepository.findByEmail(docenteEmail)
                .orElseThrow(() -> new RuntimeException("Docente no encontrado"));

        // Convertir String a EstadoAsistencia enum
        Asistencia.EstadoAsistencia estado;
        try {
            estado = Asistencia.EstadoAsistencia.valueOf(request.getEstado());
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Estado de asistencia inválido: " + request.getEstado());
        }

        // Verificar si ya existe asistencia para esta fecha
        Optional<Asistencia> asistenciaExistente = asistenciaRepository.findByAlumnoAndCursoSeccionAndFecha(
                alumno, cursoSeccion, request.getFecha());

        Asistencia asistencia;
        if (asistenciaExistente.isPresent()) {
            asistencia = asistenciaExistente.get();
            asistencia.setEstado(estado);
            asistencia.setJustificacion(request.getJustificacion());
        } else {
            asistencia = new Asistencia(alumno, cursoSeccion, request.getFecha(),
                    estado, request.getBimestre(), docente);
            asistencia.setJustificacion(request.getJustificacion());
        }

        return asistenciaRepository.save(asistencia);
    }

    // Método para registro en lote
    @Transactional
    public List<Asistencia> registrarAsistenciasLote(List<AsistenciaRequest> requests, String docenteEmail) {
        return requests.stream()
                .map(request -> registrarAsistencia(request, docenteEmail))
                .collect(Collectors.toList());
    }

    public List<Asistencia> obtenerAsistenciasPorAlumno(Long alumnoId) {
        // Usar el nuevo método del repository
        return asistenciaRepository.findByAlumnoId(alumnoId);
    }

    public List<Asistencia> obtenerAsistenciasPorAlumnoYBimestre(Long alumnoId, Integer bimestre) {
        return asistenciaRepository.findByAlumnoIdAndBimestre(alumnoId, bimestre);
    }

    public List<Asistencia> obtenerAsistenciasPorCursoSeccionYBimestre(Long cursoSeccionId, Integer bimestre) {
        CursoSeccion cursoSeccion = cursoSeccionRepository.findById(cursoSeccionId)
                .orElseThrow(() -> new RuntimeException("CursoSeccion no encontrado"));
        return asistenciaRepository.findByCursoSeccionAndBimestre(cursoSeccion, bimestre);
    }

    public List<Asistencia> obtenerAsistenciasPorSeccionYBimestre(String seccionNombre, Integer bimestre) {
        return asistenciaRepository.findBySeccionAndBimestre(seccionNombre, bimestre);
    }

    public List<Asistencia> obtenerAsistenciasPorAlumnoIdYBimestre(Long alumnoId, Integer bimestre) {
        return asistenciaRepository.findByAlumnoIdAndBimestre(alumnoId, bimestre);
    }

    public List<Asistencia> obtenerAsistenciasPorCursoSeccionYFecha(Long cursoSeccionId, LocalDate fecha) {
        // Usar el nuevo método del repository
        return asistenciaRepository.findByCursoSeccionAndFecha(cursoSeccionId, fecha);
    }

    // NUEVO: Método para buscar asistencias por curso, fecha y bimestre (útil para
    // el frontend)
    @Query("SELECT a FROM Asistencia a WHERE a.cursoSeccion.id = :cursoSeccionId AND a.fecha = :fecha AND a.bimestre = :bimestre")
    public List<Asistencia> findAsistenciasByCursoAndFechaAndBimestre(@Param("cursoSeccionId") Long cursoSeccionId,
            @Param("fecha") LocalDate fecha,
            @Param("bimestre") Integer bimestre) {
        return asistenciaRepository.findByCursoSeccionAndFechaAndBimestre(cursoSeccionId, fecha, bimestre);
    }
}