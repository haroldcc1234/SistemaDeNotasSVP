package com.colegiolfc.sistema_notas.service;

import com.colegiolfc.sistema_notas.dto.NotaRequest;
import com.colegiolfc.sistema_notas.model.*;
import com.colegiolfc.sistema_notas.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;

@Service
public class NotaService {
    
    @Autowired
    private NotaRepository notaRepository;
    
    @Autowired
    private AlumnoRepository alumnoRepository;
    
    @Autowired
    private CursoSeccionRepository cursoSeccionRepository;
    
    @Autowired
    private DocenteRepository docenteRepository;

    @Transactional
    public Nota registrarNota(NotaRequest request, String docenteEmail) {
        Alumno alumno = alumnoRepository.findById(request.getAlumnoId())
                .orElseThrow(() -> new RuntimeException("Alumno no encontrado"));
        
        CursoSeccion cursoSeccion = cursoSeccionRepository.findById(request.getCursoSeccionId())
                .orElseThrow(() -> new RuntimeException("CursoSeccion no encontrado"));
        
        Docente docente = docenteRepository.findByEmail(docenteEmail)
                .orElseThrow(() -> new RuntimeException("Docente no encontrado"));

        // ✅ CORREGIDO: Usar entidades completas, no IDs
        Optional<Nota> notaExistente = notaRepository.findByAlumnoAndCursoSeccionAndBimestre(
                alumno, cursoSeccion, request.getBimestre());

        Nota nota;
        if (notaExistente.isPresent()) {
            nota = notaExistente.get();
            nota.setCompetencia1(request.getCompetencia1());
            nota.setCompetencia2(request.getCompetencia2());
            nota.setCompetencia3(request.getCompetencia3());
        } else {
            nota = new Nota(alumno, cursoSeccion, request.getBimestre(),
                    request.getCompetencia1(), request.getCompetencia2(), 
                    request.getCompetencia3(), docente);
        }

        return notaRepository.save(nota);
    }

    // ✅ MÉTODOS ÚNICOS (sin duplicados)
    
    public List<Nota> obtenerNotasPorAlumno(Long alumnoId) {
        Alumno alumno = alumnoRepository.findById(alumnoId)
                .orElseThrow(() -> new RuntimeException("Alumno no encontrado"));
        return notaRepository.findByAlumno(alumno);
    }

    public List<Nota> obtenerNotasPorAlumnoYBimestre(Long alumnoId, Integer bimestre) {
        Alumno alumno = alumnoRepository.findById(alumnoId)
                .orElseThrow(() -> new RuntimeException("Alumno no encontrado"));
        return notaRepository.findByAlumnoAndBimestre(alumno, bimestre);
    }

    public List<Nota> obtenerNotasPorCursoSeccionYBimestre(Long cursoSeccionId, Integer bimestre) {
        CursoSeccion cursoSeccion = cursoSeccionRepository.findById(cursoSeccionId)
                .orElseThrow(() -> new RuntimeException("CursoSeccion no encontrado"));
        return notaRepository.findByCursoSeccionAndBimestre(cursoSeccion, bimestre);
    }

    public List<Nota> obtenerNotasPorSeccionYBimestre(String seccionNombre, Integer bimestre) {
        return notaRepository.findBySeccionAndBimestre(seccionNombre, bimestre);
    }
    
    public List<Nota> obtenerNotasPorAlumnoIdYBimestre(Long alumnoId, Integer bimestre) {
        return notaRepository.findByAlumnoIdAndBimestre(alumnoId, bimestre);
    }
    // En NotaService.java
public List<Nota> obtenerTodasLasNotas() {
    return notaRepository.findAll();
}
}