package com.colegiolfc.sistema_notas.controller;

import com.colegiolfc.sistema_notas.dto.NotaResponseDTO;
import com.colegiolfc.sistema_notas.dto.AsistenciaAlumnoDTO;
import com.colegiolfc.sistema_notas.model.*;
import com.colegiolfc.sistema_notas.repository.AlumnoRepository;
import com.colegiolfc.sistema_notas.service.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;
import java.util.Collections;

@RestController
@RequestMapping("/api/alumno")
public class AlumnoController {
    
    @Autowired
    private NotaService notaService;
    
    @Autowired
    private AsistenciaService asistenciaService;
    
    @Autowired
    private PDFService pdfService;
    
    @Autowired
    private AlumnoRepository alumnoRepository;

    // ========== NOTAS ==========
    @GetMapping("/notas")
    public ResponseEntity<List<NotaResponseDTO>> obtenerMisNotas(Authentication authentication) {
        try {
            Usuario usuario = (Usuario) authentication.getPrincipal();
            Alumno alumno = alumnoRepository.findByEmail(usuario.getEmail())
                    .orElseThrow(() -> new RuntimeException("Alumno no encontrado"));
            
            List<Nota> notas = notaService.obtenerNotasPorAlumno(alumno.getId());
            
            // Convertir a DTOs para evitar problemas de serialización
            List<NotaResponseDTO> notasDTO = notas.stream()
                    .map(NotaResponseDTO::new)
                    .collect(Collectors.toList());
            
            return ResponseEntity.ok(notasDTO);
            
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Collections.emptyList());
        }
    }

    @GetMapping("/notas/bimestre/{bimestre}")
    public ResponseEntity<List<NotaResponseDTO>> obtenerMisNotasPorBimestre(
            Authentication authentication, 
            @PathVariable Integer bimestre) {
        try {
            Usuario usuario = (Usuario) authentication.getPrincipal();
            Alumno alumno = alumnoRepository.findByEmail(usuario.getEmail())
                    .orElseThrow(() -> new RuntimeException("Alumno no encontrado"));
            
            List<Nota> notas = notaService.obtenerNotasPorAlumnoYBimestre(alumno.getId(), bimestre);
            
            // Convertir a DTOs
            List<NotaResponseDTO> notasDTO = notas.stream()
                    .map(NotaResponseDTO::new)
                    .collect(Collectors.toList());
            
            return ResponseEntity.ok(notasDTO);
            
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Collections.emptyList());
        }
    }

    // ========== ASISTENCIAS ==========
    @GetMapping("/asistencias")
    public ResponseEntity<List<AsistenciaAlumnoDTO>> obtenerMisAsistencias(Authentication authentication) {
        try {
            Usuario usuario = (Usuario) authentication.getPrincipal();
            Alumno alumno = alumnoRepository.findByEmail(usuario.getEmail())
                    .orElseThrow(() -> new RuntimeException("Alumno no encontrado"));
            
            List<Asistencia> asistencias = asistenciaService.obtenerAsistenciasPorAlumno(alumno.getId());
            
            // Convertir a DTOs
            List<AsistenciaAlumnoDTO> asistenciasDTO = asistencias.stream()
                    .map(AsistenciaAlumnoDTO::new)
                    .collect(Collectors.toList());
            
            return ResponseEntity.ok(asistenciasDTO);
            
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Collections.emptyList());
        }
    }

    @GetMapping("/asistencias/bimestre/{bimestre}")
    public ResponseEntity<List<AsistenciaAlumnoDTO>> obtenerMisAsistenciasPorBimestre(
            Authentication authentication, 
            @PathVariable Integer bimestre) {
        try {
            Usuario usuario = (Usuario) authentication.getPrincipal();
            Alumno alumno = alumnoRepository.findByEmail(usuario.getEmail())
                    .orElseThrow(() -> new RuntimeException("Alumno no encontrado"));
            
            List<Asistencia> asistencias = asistenciaService.obtenerAsistenciasPorAlumnoYBimestre(alumno.getId(), bimestre);
            
            // Convertir a DTOs
            List<AsistenciaAlumnoDTO> asistenciasDTO = asistencias.stream()
                    .map(AsistenciaAlumnoDTO::new)
                    .collect(Collectors.toList());
            
            return ResponseEntity.ok(asistenciasDTO);
            
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Collections.emptyList());
        }
    }

    // ========== PDF ==========
    @GetMapping("/boleta/bimestre/{bimestre}/pdf")
    public ResponseEntity<InputStreamResource> descargarBoletaPdf(
            Authentication authentication, 
            @PathVariable Integer bimestre) {
        try {
            Usuario usuario = (Usuario) authentication.getPrincipal();
            Alumno alumno = alumnoRepository.findByEmail(usuario.getEmail())
                    .orElseThrow(() -> new RuntimeException("Alumno no encontrado"));
            
            var bis = pdfService.generarBoletaNotas(alumno.getId(), bimestre);
            
            HttpHeaders headers = new HttpHeaders();
            headers.add("Content-Disposition", 
                       "inline; filename=boleta_" + alumno.getCodigo() + "_bimestre_" + bimestre + ".pdf");
            
            return ResponseEntity.ok()
                    .headers(headers)
                    .contentType(MediaType.APPLICATION_PDF)
                    .body(new InputStreamResource(bis));
        } catch (Exception e) {
            throw new RuntimeException("Error al generar PDF: " + e.getMessage());
        }
    }

    // ========== INFORMACIÓN PERSONAL ==========
    @GetMapping("/perfil")
    public ResponseEntity<Alumno> obtenerMiPerfil(Authentication authentication) {
        try {
            Usuario usuario = (Usuario) authentication.getPrincipal();
            Alumno alumno = alumnoRepository.findByEmail(usuario.getEmail())
                    .orElseThrow(() -> new RuntimeException("Alumno no encontrado"));
            return ResponseEntity.ok(alumno);
        } catch (Exception e) {
            throw new RuntimeException("Error al obtener perfil: " + e.getMessage());
        }
    }
}