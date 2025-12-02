package com.colegiolfc.sistema_notas.controller;

import com.colegiolfc.sistema_notas.dto.NotaRequest;
import com.colegiolfc.sistema_notas.dto.SeccionDTO;
import com.colegiolfc.sistema_notas.dto.AsistenciaRequest;
import com.colegiolfc.sistema_notas.dto.CursoSeccionDTO;
import com.colegiolfc.sistema_notas.dto.NotaDocenteResponseDTO;
import com.colegiolfc.sistema_notas.dto.AlumnoDTO;
import com.colegiolfc.sistema_notas.model.*;
import com.colegiolfc.sistema_notas.service.*;
import com.colegiolfc.sistema_notas.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.stream.Collectors;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;

@RestController
@RequestMapping("/api/docente")
public class DocenteController {

    @Autowired
    private CursoSeccionRepository cursoSeccionRepository;

    @Autowired
    private AlumnoRepository alumnoRepository;

    @Autowired
    private SeccionRepository seccionRepository;

    @Autowired
    private DocenteRepository docenteRepository;
     @Autowired
    private NotaService notaService;

    // ========== SECCIONES ASIGNADAS ==========
    @GetMapping("/secciones")
    public ResponseEntity<List<SeccionDTO>> obtenerMisSecciones(Authentication authentication) {
        try {
            Usuario usuario = (Usuario) authentication.getPrincipal();
            Docente docente = docenteRepository.findByEmail(usuario.getEmail())
                    .orElseThrow(() -> new RuntimeException("Docente no encontrado"));

            // Obtener cursos del docente
            List<CursoSeccion> cursosDelDocente = cursoSeccionRepository.findByDocente(docente);

            // Extraer secciones únicas
            List<Seccion> secciones = cursosDelDocente.stream()
                    .map(CursoSeccion::getSeccion)
                    .distinct()
                    .collect(Collectors.toList());

            // Convertir a DTO
            List<SeccionDTO> seccionesDTO = secciones.stream()
                    .map(SeccionDTO::fromEntity)
                    .collect(Collectors.toList());

            return ResponseEntity.ok(seccionesDTO);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/cursos/seccion/{seccionNombre}")
    public ResponseEntity<List<CursoSeccionDTO>> obtenerCursosPorSeccion(
            Authentication authentication,
            @PathVariable String seccionNombre) {
        try {
            Usuario usuario = (Usuario) authentication.getPrincipal();
            Docente docente = docenteRepository.findByEmail(usuario.getEmail())
                    .orElseThrow(() -> new RuntimeException("Docente no encontrado"));

            // Decodificar el nombre de la sección
            String seccionDecoded = URLDecoder.decode(seccionNombre, StandardCharsets.UTF_8);

            List<CursoSeccion> cursos = cursoSeccionRepository.findByDocenteAndSeccion(docente.getId(), seccionDecoded);

            // Convertir a DTO
            List<CursoSeccionDTO> cursosDTO = cursos.stream()
                    .map(CursoSeccionDTO::fromEntity)
                    .collect(Collectors.toList());

            return ResponseEntity.ok(cursosDTO);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // ========== ALUMNOS ==========
    @GetMapping("/alumnos/seccion/{seccionNombre}")
    public ResponseEntity<List<AlumnoDTO>> obtenerAlumnosPorSeccion(@PathVariable String seccionNombre) {
        try {
            String seccionDecoded = URLDecoder.decode(seccionNombre, StandardCharsets.UTF_8);
            List<Alumno> alumnos = alumnoRepository.findBySeccionNombre(seccionDecoded);

            List<AlumnoDTO> alumnosDTO = alumnos.stream()
                    .map(alumno -> new AlumnoDTO(
                            alumno.getId(),
                            alumno.getCodigo(),
                            alumno.getNombres(),
                            alumno.getApellidos(),
                            alumno.getEmail()))
                    .collect(Collectors.toList());

            return ResponseEntity.ok(alumnosDTO);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/alumnos/curso/{cursoSeccionId}")
    public ResponseEntity<List<AlumnoDTO>> obtenerAlumnosPorCurso(@PathVariable Long cursoSeccionId) {
        try {
            CursoSeccion cursoSeccion = cursoSeccionRepository.findById(cursoSeccionId)
                    .orElseThrow(() -> new RuntimeException("CursoSeccion no encontrado"));

            List<Alumno> alumnos = alumnoRepository.findBySeccion(cursoSeccion.getSeccion());

            List<AlumnoDTO> alumnosDTO = alumnos.stream()
                    .map(alumno -> new AlumnoDTO(
                            alumno.getId(),
                            alumno.getCodigo(),
                            alumno.getNombres(),
                            alumno.getApellidos(),
                            alumno.getEmail()))
                    .collect(Collectors.toList());

            return ResponseEntity.ok(alumnosDTO);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // ========== INFORMACIÓN DEL DOCENTE ==========
    @GetMapping("/perfil")
    public ResponseEntity<Map<String, String>> obtenerMiPerfil(Authentication authentication) {
        try {
            Usuario usuario = (Usuario) authentication.getPrincipal();
            Docente docente = docenteRepository.findByEmail(usuario.getEmail())
                    .orElseThrow(() -> new RuntimeException("Docente no encontrado"));

            Map<String, String> perfil = new HashMap<>();
            perfil.put("nombres", docente.getNombres());
            perfil.put("apellidos", docente.getApellidos());
            perfil.put("email", docente.getEmail());
            perfil.put("codigo", docente.getCodigo());

            return ResponseEntity.ok(perfil);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // ========== GESTIÓN DE NOTAS ==========
   
// ========== GESTIÓN DE NOTAS ==========
@PostMapping("/notas")
public ResponseEntity<?> registrarNota(@RequestBody NotaRequest request, Authentication authentication) {
    try {
        System.out.println("📝 Guardando nota en BD: " + request);
        
        Usuario usuario = (Usuario) authentication.getPrincipal();
        Nota nota = notaService.registrarNota(request, usuario.getEmail());
        
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Nota guardada correctamente");
        response.put("id", nota.getId());
        response.put("alumnoId", nota.getAlumno().getId());
        response.put("promedio", nota.getPromedio());
        response.put("timestamp", java.time.LocalDateTime.now().toString());
        
        return ResponseEntity.ok(response);
        
    } catch (Exception e) {
        System.err.println("❌ Error guardando nota: " + e.getMessage());
        e.printStackTrace();
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Error al guardar la nota: " + e.getMessage());
    }
}
    @GetMapping("/notas/curso/{cursoSeccionId}/bimestre/{bimestre}")
    public ResponseEntity<List<NotaDocenteResponseDTO>> obtenerNotasPorCursoYBimestre(
            @PathVariable Long cursoSeccionId,
            @PathVariable Integer bimestre) {
        try {
            List<Nota> notas = notaService.obtenerNotasPorCursoSeccionYBimestre(cursoSeccionId, bimestre);
            
            // Convertir a DTOs
            List<NotaDocenteResponseDTO> notasDTO = notas.stream()
                    .map(NotaDocenteResponseDTO::new)
                    .collect(Collectors.toList());
            
            return ResponseEntity.ok(notasDTO);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/notas/seccion/{seccionNombre}/bimestre/{bimestre}")
    public ResponseEntity<List<Nota>> obtenerNotasPorSeccionYBimestre(
            @PathVariable String seccionNombre,
            @PathVariable Integer bimestre) {
        try {
            List<Nota> notas = notaService.obtenerNotasPorSeccionYBimestre(seccionNombre, bimestre);
            return ResponseEntity.ok(notas);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    @GetMapping("/cursos")
    public ResponseEntity<List<CursoSeccion>> obtenerMisCursos(Authentication authentication) {
        try {
            Usuario usuario = (Usuario) authentication.getPrincipal();
            Docente docente = docenteRepository.findByEmail(usuario.getEmail())
                    .orElseThrow(() -> new RuntimeException("Docente no encontrado"));
            
            List<CursoSeccion> cursos = cursoSeccionRepository.findByDocente(docente);
            return ResponseEntity.ok(cursos);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
   
// ========== GESTIÓN DE ASISTENCIAS ==========

@Autowired
private AsistenciaService asistenciaService;

@PostMapping("/asistencias")
public ResponseEntity<?> guardarAsistencia(@RequestBody AsistenciaRequest request, Authentication authentication) {
    try {
        System.out.println("📝 Guardando asistencia en BD: " + request);
        
        String docenteEmail = authentication.getName();
        Asistencia asistenciaGuardada = asistenciaService.registrarAsistencia(request, docenteEmail);
        
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Asistencia guardada correctamente en la base de datos");
        response.put("id", asistenciaGuardada.getId());
        response.put("alumno", asistenciaGuardada.getAlumno().getNombres() + " " + asistenciaGuardada.getAlumno().getApellidos());
        response.put("estado", asistenciaGuardada.getEstado());
        response.put("fecha", asistenciaGuardada.getFecha());
        response.put("timestamp", java.time.LocalDateTime.now().toString());
        
        return ResponseEntity.ok(response);
        
    } catch (Exception e) {
        System.err.println("❌ Error guardando asistencia en BD: " + e.getMessage());
        e.printStackTrace();
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("{\"error\": \"Error al guardar la asistencia: " + e.getMessage() + "\"}");
    }
}

@PostMapping("/asistencias/lote")
public ResponseEntity<?> guardarAsistenciasEnLote(@RequestBody List<AsistenciaRequest> requests, Authentication authentication) {
    try {
        System.out.println("📝 Guardando " + requests.size() + " asistencias en lote");
        
        String docenteEmail = authentication.getName();
        int exitosas = 0;
        List<Map<String, Object>> resultados = new ArrayList<>();
        
        for (AsistenciaRequest request : requests) {
            try {
                Asistencia asistenciaGuardada = asistenciaService.registrarAsistencia(request, docenteEmail);
                exitosas++;
                
                Map<String, Object> resultado = new HashMap<>();
                resultado.put("alumnoId", request.getAlumnoId());
                resultado.put("estado", "✅ Guardado");
                resultado.put("id", asistenciaGuardada.getId());
                resultados.add(resultado);
                
            } catch (Exception e) {
                System.err.println("❌ Error guardando asistencia para alumno " + request.getAlumnoId() + ": " + e.getMessage());
                
                Map<String, Object> resultado = new HashMap<>();
                resultado.put("alumnoId", request.getAlumnoId());
                resultado.put("estado", "❌ Error: " + e.getMessage());
                resultados.add(resultado);
            }
        }
        
        Map<String, Object> response = new HashMap<>();
        response.put("message", exitosas + " de " + requests.size() + " asistencias guardadas correctamente");
        response.put("exitosas", exitosas);
        response.put("total", requests.size());
        response.put("resultados", resultados);
        response.put("timestamp", java.time.LocalDateTime.now().toString());
        
        return ResponseEntity.ok(response);
        
    } catch (Exception e) {
        System.err.println("❌ Error guardando asistencias en lote: " + e.getMessage());
        e.printStackTrace();
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("{\"error\": \"Error al guardar asistencias: " + e.getMessage() + "\"}");
    }
}

@GetMapping("/asistencias/curso/{cursoId}/bimestre/{bimestre}")
public ResponseEntity<List<Map<String, Object>>> obtenerAsistenciasPorCursoYBimestre(
        @PathVariable Long cursoId, 
        @PathVariable Integer bimestre) {
    try {
        System.out.println("📋 Obteniendo asistencias de BD - Curso: " + cursoId + ", Bimestre: " + bimestre);
        
        List<Asistencia> asistencias = asistenciaService.obtenerAsistenciasPorCursoSeccionYBimestre(cursoId, bimestre);
        
        // Convertir a formato para el frontend
        List<Map<String, Object>> asistenciasResponse = new ArrayList<>();
        
        for (Asistencia asistencia : asistencias) {
            Map<String, Object> asistenciaMap = new HashMap<>();
            asistenciaMap.put("id", asistencia.getId());
            asistenciaMap.put("alumnoId", asistencia.getAlumno().getId());
            asistenciaMap.put("alumno", Map.of(
                "id", asistencia.getAlumno().getId(),
                "nombres", asistencia.getAlumno().getNombres(),
                "apellidos", asistencia.getAlumno().getApellidos(),
                "codigo", asistencia.getAlumno().getCodigo()
            ));
            asistenciaMap.put("estado", asistencia.getEstado().name());
            asistenciaMap.put("fecha", asistencia.getFecha().toString());
            asistenciaMap.put("justificacion", asistencia.getJustificacion());
            asistenciaMap.put("cursoSeccionId", asistencia.getCursoSeccion().getId());
            asistenciaMap.put("bimestre", asistencia.getBimestre());
            asistenciaMap.put("fechaRegistro", asistencia.getFechaRegistro().toString());
            
            asistenciasResponse.add(asistenciaMap);
        }
        
        System.out.println("✅ " + asistenciasResponse.size() + " asistencias obtenidas de BD");
        return ResponseEntity.ok(asistenciasResponse);
        
    } catch (Exception e) {
        System.err.println("❌ Error obteniendo asistencias de BD: " + e.getMessage());
        e.printStackTrace();
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
    }
}

// Nuevo endpoint para obtener asistencias por fecha específica
@GetMapping("/asistencias/curso/{cursoId}/fecha/{fecha}")
public ResponseEntity<List<Map<String, Object>>> obtenerAsistenciasPorCursoYFecha(
        @PathVariable Long cursoId, 
        @PathVariable String fecha) {
    try {
        System.out.println("📅 Obteniendo asistencias por fecha - Curso: " + cursoId + ", Fecha: " + fecha);
        
        LocalDate fechaLocal = LocalDate.parse(fecha);
        
        // Obtener todas las asistencias del bimestre actual (podemos asumir bimestre 1 por ahora)
        List<Asistencia> asistencias = asistenciaService.obtenerAsistenciasPorCursoSeccionYBimestre(cursoId, 1);
        
        // Filtrar por fecha específica
        List<Asistencia> asistenciasFecha = asistencias.stream()
                .filter(a -> a.getFecha().equals(fechaLocal))
                .collect(Collectors.toList());
        
        // Convertir a formato para el frontend
        List<Map<String, Object>> asistenciasResponse = new ArrayList<>();
        
        for (Asistencia asistencia : asistenciasFecha) {
            Map<String, Object> asistenciaMap = new HashMap<>();
            asistenciaMap.put("id", asistencia.getId());
            asistenciaMap.put("alumnoId", asistencia.getAlumno().getId());
            asistenciaMap.put("alumno", Map.of(
                "id", asistencia.getAlumno().getId(),
                "nombres", asistencia.getAlumno().getNombres(),
                "apellidos", asistencia.getAlumno().getApellidos(),
                "codigo", asistencia.getAlumno().getCodigo()
            ));
            asistenciaMap.put("estado", asistencia.getEstado().name());
            asistenciaMap.put("fecha", asistencia.getFecha().toString());
            asistenciaMap.put("justificacion", asistencia.getJustificacion());
            asistenciaMap.put("cursoSeccionId", asistencia.getCursoSeccion().getId());
            asistenciaMap.put("bimestre", asistencia.getBimestre());
            
            asistenciasResponse.add(asistenciaMap);
        }
        
        System.out.println("✅ " + asistenciasResponse.size() + " asistencias encontradas para la fecha " + fecha);
        return ResponseEntity.ok(asistenciasResponse);
        
    } catch (Exception e) {
        System.err.println("❌ Error obteniendo asistencias por fecha: " + e.getMessage());
        e.printStackTrace();
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
    }
}

}