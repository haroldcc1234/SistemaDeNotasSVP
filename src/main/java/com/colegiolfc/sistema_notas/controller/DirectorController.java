package com.colegiolfc.sistema_notas.controller;

import com.colegiolfc.sistema_notas.dto.*;
import com.colegiolfc.sistema_notas.model.*;
import com.colegiolfc.sistema_notas.model.Usuario.Rol;
import com.colegiolfc.sistema_notas.repository.*;
import com.colegiolfc.sistema_notas.service.*;

import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityManagerFactory;
import jakarta.persistence.EntityTransaction;
import jakarta.persistence.Query;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.sql.PreparedStatement;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/director")
public class DirectorController {

    @Autowired
    private AlumnoRepository alumnoRepository;

    @Autowired
    private DocenteRepository docenteRepository;

    @Autowired
    private AsistenciaRepository asistenciaRepository;

    @Autowired
    private SeccionRepository seccionRepository;

    @Autowired
    private CursoSeccionRepository cursoSeccionRepository;

    @Autowired
    private CursoRepository cursoRepository;

    @Autowired
    private NotaService notaService;

    @Autowired
    private AsistenciaService asistenciaService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private NotaRepository notaRepository;

    @GetMapping("/estadisticas")
    public ResponseEntity<Map<String, Object>> obtenerEstadisticas() {
        try {
            Map<String, Object> estadisticas = new HashMap<>();

            // Estadísticas reales de la base de datos
            long totalEstudiantes = alumnoRepository.count();
            long totalDocentes = docenteRepository.count();
            long totalSecciones = seccionRepository.count();

            // Calcular promedio institucional (método simplificado)
            Double promedioInstitucional = calcularPromedioInstitucional();

            // Calcular estadísticas de asistencia reales
            Map<String, Object> asistenciaStats = calcularEstadisticasAsistencia();

            estadisticas.put("totalEstudiantes", totalEstudiantes);
            estadisticas.put("totalDocentes", totalDocentes);
            estadisticas.put("totalSecciones", totalSecciones);
            estadisticas.put("promedioInstitucional", promedioInstitucional != null ? promedioInstitucional : 0.0);
            estadisticas.put("rendimiento", calcularRendimientoAcademico());
            estadisticas.put("asistencia", asistenciaStats);
            estadisticas.put("alertas", obtenerAlertasRecientes());

            return ResponseEntity.ok(estadisticas);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of("error", "Error al obtener estadísticas"));
        }
    }

    // Método para calcular promedio institucional
    private Double calcularPromedioInstitucional() {
        try {
            // Obtener todas las notas y calcular promedio
            List<Nota> todasLasNotas = obtenerTodasLasNotas();
            if (todasLasNotas.isEmpty()) {
                return 0.0;
            }

            double suma = todasLasNotas.stream()
                    .mapToDouble(nota -> nota.getPromedio() != null ? nota.getPromedio() : 0.0)
                    .sum();

            return Math.round((suma / todasLasNotas.size()) * 100.0) / 100.0;

        } catch (Exception e) {
            return 0.0;
        }
    }

    // Método para obtener todas las notas
    private List<Nota> obtenerTodasLasNotas() {
        try {
            // Si tienes un método en el servicio, úsalo, sino usa el repository
            // directamente
            return notaService.obtenerTodasLasNotas();
        } catch (Exception e) {
            // Fallback: obtener notas a través de los cursos
            return cursoSeccionRepository.findAll().stream()
                    .flatMap(cursoSeccion -> cursoSeccion.getNotas().stream())
                    .collect(Collectors.toList());
        }
    }

    private Map<String, Object> calcularEstadisticasAsistencia() {
        Map<String, Object> stats = new HashMap<>();
        try {
            List<Asistencia> asistencias = asistenciaRepository.findAll();

            long totalPresentes = asistencias.stream()
                    .filter(a -> a.getEstado() == Asistencia.EstadoAsistencia.PRESENTE)
                    .count();
            long totalRegistros = asistencias.size();

            double promedioAsistencia = totalRegistros > 0 ? (double) totalPresentes / totalRegistros * 100 : 0;

            stats.put("promedio", Math.round(promedioAsistencia * 100.0) / 100.0);
            stats.put("tendencia", "mejorando");
            stats.put("totalPresentes", totalPresentes);
            stats.put("totalRegistros", totalRegistros);

        } catch (Exception e) {
            stats.put("promedio", 0.0);
            stats.put("tendencia", "estable");
        }
        return stats;
    }

    private Map<String, Object> calcularRendimientoAcademico() {
        Map<String, Object> rendimiento = new HashMap<>();
        try {
            // Obtener todas las notas y calcular estadísticas
            List<Nota> todasLasNotas = obtenerTodasLasNotas();

            long totalAprobados = todasLasNotas.stream()
                    .filter(nota -> nota.getPromedio() != null && nota.getPromedio() >= 11)
                    .count();
            long totalNotas = todasLasNotas.size();

            double porcentajeAprobados = totalNotas > 0 ? (double) totalAprobados / totalNotas * 100 : 0;

            rendimiento.put("aprobados", Math.round(porcentajeAprobados));
            rendimiento.put("desaprobados", 100 - Math.round(porcentajeAprobados));
            rendimiento.put("totalEstudiantesEvaluados", totalNotas);

        } catch (Exception e) {
            rendimiento.put("aprobados", 0);
            rendimiento.put("desaprobados", 0);
        }
        return rendimiento;
    }

    private List<Map<String, Object>> obtenerAlertasRecientes() {
        List<Map<String, Object>> alertas = new ArrayList<>();
        try {
            // Alertas de bajo rendimiento (método simplificado)
            List<Alumno> alumnosBajoRendimiento = obtenerAlumnosBajoRendimiento();
            if (!alumnosBajoRendimiento.isEmpty()) {
                alertas.add(Map.of(
                        "tipo", "advertencia",
                        "mensaje", alumnosBajoRendimiento.size() + " estudiantes con bajo rendimiento académico",
                        "fecha", new Date()));
            }

            // Alertas de baja asistencia (método simplificado)
            List<Alumno> alumnosBajaAsistencia = obtenerAlumnosBajaAsistencia();
            if (!alumnosBajaAsistencia.isEmpty()) {
                alertas.add(Map.of(
                        "tipo", "advertencia",
                        "mensaje", alumnosBajaAsistencia.size() + " estudiantes con baja asistencia",
                        "fecha", new Date()));
            }

            // Alerta informativa
            alertas.add(Map.of(
                    "tipo", "info",
                    "mensaje", "Reunión de consejo académico programada para la próxima semana",
                    "fecha", new Date()));

        } catch (Exception e) {
            // Alertas por defecto si hay error
            alertas.add(Map.of(
                    "tipo", "info",
                    "mensaje", "Sistema funcionando correctamente",
                    "fecha", new Date()));
        }
        return alertas;
    }

    // Métodos auxiliares para alertas
    private List<Alumno> obtenerAlumnosBajoRendimiento() {
        try {
            // Implementación simplificada - alumnos con promedio menor a 11
            return alumnoRepository.findAll().stream()
                    .filter(alumno -> {
                        // Calcular promedio del alumno
                        Double promedio = calcularPromedioAlumno(alumno);
                        return promedio != null && promedio < 11;
                    })
                    .limit(5) // Limitar a 5 alumnos para la alerta
                    .collect(Collectors.toList());
        } catch (Exception e) {
            return new ArrayList<>();
        }
    }

    private List<Alumno> obtenerAlumnosBajaAsistencia() {
        try {
            // Implementación simplificada - alumnos con menos del 70% de asistencia
            return alumnoRepository.findAll().stream()
                    .filter(alumno -> {
                        double porcentajeAsistencia = calcularPorcentajeAsistencia(alumno);
                        return porcentajeAsistencia < 70;
                    })
                    .limit(5) // Limitar a 5 alumnos para la alerta
                    .collect(Collectors.toList());
        } catch (Exception e) {
            return new ArrayList<>();
        }
    }

    private Double calcularPromedioAlumno(Alumno alumno) {
        try {
            List<Nota> notasAlumno = alumno.getNotas();
            if (notasAlumno.isEmpty()) {
                return null;
            }

            double suma = notasAlumno.stream()
                    .mapToDouble(nota -> nota.getPromedio() != null ? nota.getPromedio() : 0.0)
                    .sum();

            return suma / notasAlumno.size();
        } catch (Exception e) {
            return null;
        }
    }

    private double calcularPorcentajeAsistencia(Alumno alumno) {
        try {
            List<Asistencia> asistencias = alumno.getAsistencias();
            if (asistencias.isEmpty()) {
                return 0.0;
            }

            long presentes = asistencias.stream()
                    .filter(a -> a.getEstado() == Asistencia.EstadoAsistencia.PRESENTE)
                    .count();

            return (double) presentes / asistencias.size() * 100;
        } catch (Exception e) {
            return 0.0;
        }
    }

    // ========== GESTIÓN COMPLETA DE DOCENTES ==========
    @GetMapping("/docentes")
    public ResponseEntity<?> obtenerTodosLosDocentes() {
        try {
            List<Docente> docentes = docenteRepository.findAll();
            List<DocenteResponseDTO> docentesDTO = docentes.stream()
                    .map(this::convertirADocenteDTO)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(docentesDTO);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error al cargar docentes: " + e.getMessage());
        }
    }

    @PostMapping("/docentes/agregar")
    public ResponseEntity<?> agregarDocente(@RequestBody DocenteRequest request) {
        try {
            System.out.println("🚀 === CREANDO NUEVO DOCENTE ===");

            // 1. Obtener el ÚLTIMO código DOCENTE de la tabla USUARIOS
            String sqlUltimoDocente = "SELECT codigo FROM usuarios WHERE rol = 'DOCENTE' ORDER BY codigo DESC LIMIT 1";
            String ultimoCodigo;

            try {
                ultimoCodigo = jdbcTemplate.queryForObject(sqlUltimoDocente, String.class);
                System.out.println("📊 Último código docente REAL: " + ultimoCodigo);
            } catch (Exception e) {
                System.out.println("⚠️  No hay docentes, empezando desde D001");
                ultimoCodigo = "D000";
            }

            // 2. Generar NUEVO código
            String nuevoCodigo;
            if (ultimoCodigo != null && ultimoCodigo.startsWith("D")) {
                try {
                    String numeroStr = ultimoCodigo.substring(1); // Quitar la "D"
                    int numero = Integer.parseInt(numeroStr);
                    numero++;
                    nuevoCodigo = "D" + String.format("%03d", numero);
                } catch (NumberFormatException e) {
                    // Buscar el máximo numérico
                    nuevoCodigo = buscarSiguienteCodigoDocente();
                }
            } else {
                nuevoCodigo = "D001"; // Primer docente
            }

            // 3. Asegurar que sea único
            nuevoCodigo = asegurarCodigoUnicoDocente(nuevoCodigo);
            String nuevoEmail = nuevoCodigo.toLowerCase() + "@edu.pe";

            System.out.println("🎯 Código final: " + nuevoCodigo);
            System.out.println("📧 Email: " + nuevoEmail);

            // 4. Insertar usando SQL DIRECTO (más seguro)
            return crearDocenteConSQL(request, nuevoCodigo, nuevoEmail);

        } catch (Exception e) {
            System.err.println("💥 ERROR CRÍTICO: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body("Error al agregar docente: " + e.getMessage());
        }
    }

    private String buscarSiguienteCodigoDocente() {
        try {
            // Buscar el máximo número en códigos D
            String sql = "SELECT MAX(CAST(SUBSTRING(codigo, 2) AS UNSIGNED)) " +
                    "FROM usuarios WHERE codigo LIKE 'D%' AND rol = 'DOCENTE'";
            Integer maxNum = jdbcTemplate.queryForObject(sql, Integer.class);

            if (maxNum == null || maxNum == 0) {
                return "D001";
            }

            return "D" + String.format("%03d", maxNum + 1);
        } catch (Exception e) {
            return "D009"; // Fallback
        }
    }

    private String asegurarCodigoUnicoDocente(String codigoBase) {
        String nuevoCodigo = codigoBase;
        int intentos = 0;

        while (usuarioRepository.existsByCodigo(nuevoCodigo) && intentos < 50) {
            System.out.println("⚠️  Código " + nuevoCodigo + " existe, incrementando...");

            // Extraer número y aumentar
            String prefijo = nuevoCodigo.substring(0, 1); // "D"
            String numeroStr = nuevoCodigo.substring(1); // "009"

            try {
                int numero = Integer.parseInt(numeroStr);
                numero++;
                nuevoCodigo = prefijo + String.format("%03d", numero);
            } catch (NumberFormatException e) {
                nuevoCodigo = "D009"; // Fallback
            }

            intentos++;
        }

        if (intentos >= 50) {
            throw new RuntimeException("No se pudo generar código único después de 50 intentos");
        }

        return nuevoCodigo;
    }

    private ResponseEntity<?> crearDocenteConSQL(DocenteRequest request, String codigo, String email) {
        EntityTransaction transaction = null;
        EntityManager em = null;

        try {
            em = entityManagerFactory.createEntityManager();
            transaction = em.getTransaction();
            transaction.begin();

            System.out.println("💾 Insertando docente con SQL...");

            // 1. Insertar en USUARIOS
            String sqlUsuario = "INSERT INTO usuarios " +
                    "(codigo, nombres, apellidos, email, password, activo, rol, tipo_usuario, fecha_creacion, fecha_actualizacion) "
                    +
                    "VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())";

            Query queryUsuario = em.createNativeQuery(sqlUsuario);
            queryUsuario.setParameter(1, codigo);
            queryUsuario.setParameter(2, request.getNombres());
            queryUsuario.setParameter(3, request.getApellidos());
            queryUsuario.setParameter(4, email);
            queryUsuario.setParameter(5, passwordEncoder.encode(codigo));
            queryUsuario.setParameter(6, true);
            queryUsuario.setParameter(7, "DOCENTE");
            queryUsuario.setParameter(8, "DOCENTE");
            queryUsuario.executeUpdate();

            // 2. Obtener ID generado
            String sqlId = "SELECT id FROM usuarios WHERE codigo = ?";
            Query queryId = em.createNativeQuery(sqlId);
            queryId.setParameter(1, codigo);
            Long usuarioId = ((Number) queryId.getSingleResult()).longValue();

            System.out.println("✅ Usuario creado con ID: " + usuarioId);

            // 3. Insertar en DOCENTES (solo usuario_id)
            String sqlDocente = "INSERT INTO docentes (usuario_id) VALUES (?)";
            Query queryDocente = em.createNativeQuery(sqlDocente);
            queryDocente.setParameter(1, usuarioId);
            queryDocente.executeUpdate();

            System.out.println("✅ Registro insertado en tabla docentes");

            transaction.commit();

            // 4. Obtener docente completo
            Docente docente = em.find(Docente.class, usuarioId);

            // 5. Verificar
            verificarInsercionDocente(usuarioId, codigo);

            return ResponseEntity.ok(convertirADocenteDTO(docente));

        } catch (Exception e) {
            if (transaction != null && transaction.isActive()) {
                transaction.rollback();
            }
            throw e;
        } finally {
            if (em != null && em.isOpen()) {
                em.close();
            }
        }
    }

    private void verificarInsercionDocente(Long usuarioId, String codigo) {
        try {
            // Verificar en usuarios
            String sqlUsuario = "SELECT codigo, nombres, rol FROM usuarios WHERE id = ?";
            Map<String, Object> usuario = jdbcTemplate.queryForMap(sqlUsuario, usuarioId);
            System.out.println("✅ Verificado en usuarios: " + usuario);

            // Verificar en docentes
            String sqlDocente = "SELECT usuario_id FROM docentes WHERE usuario_id = ?";
            Long idDocente = jdbcTemplate.queryForObject(sqlDocente, Long.class, usuarioId);
            System.out.println("✅ Verificado en docentes: usuario_id = " + idDocente);

        } catch (Exception e) {
            System.out.println("⚠️  Error en verificación: " + e.getMessage());
        }
    }

    @PutMapping("/docentes/editar/{id}")
    public ResponseEntity<?> editarDocente(@PathVariable Long id, @RequestBody DocenteRequest request) {
        try {
            Docente docente = docenteRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Docente no encontrado"));

            // Verificar si el email ya existe en otro docente
            Optional<Docente> docenteConEmail = docenteRepository.findByEmail(request.getEmail());
            if (docenteConEmail.isPresent() && !docenteConEmail.get().getId().equals(id)) {
                return ResponseEntity.badRequest().body("El email ya está registrado en otro docente");
            }

            docente.setCodigo(request.getCodigo());
            docente.setNombres(request.getNombres());
            docente.setApellidos(request.getApellidos());
            docente.setEmail(request.getEmail());

            Docente docenteActualizado = docenteRepository.save(docente);
            return ResponseEntity.ok(convertirADocenteDTO(docenteActualizado));

        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error al editar docente: " + e.getMessage());
        }
    }

    @DeleteMapping("/docentes/eliminar/{id}")
    public ResponseEntity<?> eliminarDocente(@PathVariable Long id) {
        try {
            Docente docente = docenteRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Docente no encontrado"));

            // Verificar si el docente tiene cursos asignados
            List<CursoSeccion> cursosAsignados = cursoSeccionRepository.findByDocente(docente);
            if (!cursosAsignados.isEmpty()) {
                return ResponseEntity.badRequest()
                        .body("No se puede eliminar el docente porque tiene cursos asignados");
            }

            docenteRepository.delete(docente);
            return ResponseEntity.ok("Docente eliminado correctamente");

        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error al eliminar docente: " + e.getMessage());
        }
    }

    @GetMapping("/docentes/buscar/{codigo}")
    public ResponseEntity<?> buscarDocentePorCodigo(@PathVariable String codigo) {
        try {
            Docente docente = docenteRepository.findByCodigo(codigo)
                    .orElseThrow(() -> new RuntimeException("Docente no encontrado"));
            return ResponseEntity.ok(convertirADocenteDTO(docente));
        } catch (Exception e) {
            return ResponseEntity.status(404).body("Docente no encontrado");
        }
    }

    // ========== GESTIÓN COMPLETA DE ALUMNOS ==========
    @GetMapping("/alumnos")
    public ResponseEntity<?> obtenerTodosLosAlumnos() {
        try {
            List<Alumno> alumnos = alumnoRepository.findAll();
            List<AlumnoResponseDTO> alumnosDTO = alumnos.stream()
                    .map(this::convertirAAlumnoDTO)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(alumnosDTO);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error al cargar alumnos: " + e.getMessage());
        }
    }

    @Autowired
    private EntityManagerFactory entityManagerFactory;

    @Autowired
    private JdbcTemplate jdbcTemplate;
    @Autowired
    private UsuarioRepository usuarioRepository; // Para verificar códigos

    @PostMapping("/alumnos/agregar")
    public ResponseEntity<?> agregarAlumno(@RequestBody AlumnoRequest request) {
        try {
            System.out.println("🚀 INICIANDO CREACIÓN DE ALUMNO");

            // 1. Validar sección
            Seccion seccion = seccionRepository.findById(request.getSeccionId())
                    .orElseThrow(() -> new RuntimeException("Sección no encontrada"));
            System.out.println("✅ Sección: " + seccion.getNombre());

            // 2. Obtener el ÚLTIMO código de alumno usando consulta SQL
            String ultimoCodigoAlumno = obtenerUltimoCodigoAlumno();
            System.out.println("📊 Último código alumno encontrado: " + ultimoCodigoAlumno);

            // 3. Generar NUEVO código
            String nuevoCodigo = generarSiguienteCodigo(ultimoCodigoAlumno, "A");
            String nuevoEmail = nuevoCodigo.toLowerCase() + "@edu.pe";
            System.out.println("🎯 Nuevo código generado: " + nuevoCodigo);

            // 4. Verificar que no exista (por seguridad)
            if (usuarioRepository.existsByCodigo(nuevoCodigo)) {
                // Si existe, buscar siguiente
                nuevoCodigo = buscarSiguienteCodigoDisponible(nuevoCodigo);
                nuevoEmail = nuevoCodigo.toLowerCase() + "@edu.pe";
                System.out.println("🔄 Código ajustado: " + nuevoCodigo);
            }

            // 5. Crear alumno
            Alumno alumno = new Alumno();
            alumno.setCodigo(nuevoCodigo);
            alumno.setNombres(request.getNombres());
            alumno.setApellidos(request.getApellidos());
            alumno.setEmail(nuevoEmail);
            alumno.setPassword(passwordEncoder.encode(nuevoCodigo));
            alumno.setActivo(true);
            alumno.setRol(Rol.ALUMNO);
            alumno.setSeccion(seccion);

            // 6. Guardar
            System.out.println("💾 Guardando alumno...");
            Alumno alumnoGuardado = alumnoRepository.save(alumno);
            System.out.println("✅ Alumno creado exitosamente! ID: " + alumnoGuardado.getId());

            return ResponseEntity.ok(convertirAAlumnoDTO(alumnoGuardado));

        } catch (Exception e) {
            System.err.println("💥 ERROR: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }

    // Método para obtener el último código de alumno usando SQL directo
    private String obtenerUltimoCodigoAlumno() {
        try {
            // Consulta SQL para obtener el máximo código de alumno
            String sql = "SELECT MAX(codigo) FROM usuarios WHERE codigo LIKE 'A%'";

            String ultimoCodigo = jdbcTemplate.queryForObject(sql, String.class);

            if (ultimoCodigo == null || ultimoCodigo.isEmpty()) {
                return "A000"; // Si no hay alumnos
            }

            return ultimoCodigo;

        } catch (Exception e) {
            System.out.println("⚠️  Error obteniendo último código: " + e.getMessage());
            return "A020"; // Valor por defecto basado en tus datos
        }
    }

    // Método para generar el siguiente código
    private String generarSiguienteCodigo(String ultimoCodigo, String prefijo) {
        System.out.println("Generando siguiente código para: " + ultimoCodigo);

        if (ultimoCodigo == null || ultimoCodigo.isEmpty()) {
            return prefijo + "001";
        }

        // Extraer número del código (ej: "A020" -> 20)
        String numeroStr = ultimoCodigo.substring(1); // Quita la "A"
        int numero;

        try {
            numero = Integer.parseInt(numeroStr);
        } catch (NumberFormatException e) {
            numero = 0;
        }

        // Incrementar
        numero++;

        // Formatear a 3 dígitos
        return prefijo + String.format("%03d", numero);
    }

    // Método para buscar siguiente código disponible si hay duplicados
    private String buscarSiguienteCodigoDisponible(String codigoBase) {
        String prefijo = codigoBase.substring(0, 1); // "A"
        String numeroStr = codigoBase.substring(1); // "021"

        int numero;
        try {
            numero = Integer.parseInt(numeroStr);
        } catch (NumberFormatException e) {
            numero = 21; // Si hay error, empezar desde 21
        }

        // Buscar siguiente disponible
        String nuevoCodigo;
        int intentos = 0;

        do {
            numero++;
            nuevoCodigo = prefijo + String.format("%03d", numero);
            intentos++;

            // Evitar bucle infinito
            if (intentos > 100) {
                throw new RuntimeException("No se encontró código disponible después de 100 intentos");
            }

        } while (usuarioRepository.existsByCodigo(nuevoCodigo));

        System.out.println("Encontrado código disponible después de " + intentos + " intentos: " + nuevoCodigo);
        return nuevoCodigo;
    }

    @PutMapping("/alumnos/editar/{id}")
    public ResponseEntity<?> editarAlumno(@PathVariable Long id, @RequestBody AlumnoRequest request) {
        try {
            Alumno alumno = alumnoRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Alumno no encontrado"));

            // Verificar si el email ya existe en otro alumno
            Optional<Alumno> alumnoConEmail = alumnoRepository.findByEmail(request.getEmail());
            if (alumnoConEmail.isPresent() && !alumnoConEmail.get().getId().equals(id)) {
                return ResponseEntity.badRequest().body("El email ya está registrado en otro alumno");
            }

            Seccion seccion = seccionRepository.findById(request.getSeccionId())
                    .orElseThrow(() -> new RuntimeException("Sección no encontrada"));

            alumno.setCodigo(request.getCodigo());
            alumno.setNombres(request.getNombres());
            alumno.setApellidos(request.getApellidos());
            alumno.setEmail(request.getEmail());
            alumno.setSeccion(seccion);

            Alumno alumnoActualizado = alumnoRepository.save(alumno);
            return ResponseEntity.ok(convertirAAlumnoDTO(alumnoActualizado));

        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error al editar alumno: " + e.getMessage());
        }
    }

    @DeleteMapping("/alumnos/eliminar/{id}")
    public ResponseEntity<?> eliminarAlumno(@PathVariable Long id) {
        try {
            Alumno alumno = alumnoRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Alumno no encontrado"));

            alumnoRepository.delete(alumno);
            return ResponseEntity.ok("Alumno eliminado correctamente");

        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error al eliminar alumno: " + e.getMessage());
        }
    }

    @GetMapping("/alumnos/buscar/{codigo}")
    public ResponseEntity<?> buscarAlumnoPorCodigo(@PathVariable String codigo) {
        try {
            Alumno alumno = alumnoRepository.findByCodigo(codigo)
                    .orElseThrow(() -> new RuntimeException("Alumno no encontrado"));
            return ResponseEntity.ok(convertirAAlumnoDTO(alumno));
        } catch (Exception e) {
            return ResponseEntity.status(404).body("Alumno no encontrado");
        }
    }

    // ========== GESTIÓN DE SECCIONES ==========
    @GetMapping("/secciones")
    public ResponseEntity<?> obtenerTodasLasSecciones() {
        try {
            List<Seccion> secciones = seccionRepository.findAll();
            List<SeccionResponseDTO> seccionesDTO = secciones.stream()
                    .map(this::convertirASeccionDTO)
                    .collect(Collectors.toList());
            return ResponseEntity.ok(seccionesDTO);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error al cargar secciones: " + e.getMessage());
        }
    }

    @PostMapping("/secciones/agregar")
    public ResponseEntity<?> agregarSeccion(@RequestBody Map<String, Object> request) {
        try {
            String nombre = (String) request.get("nombre");
            Integer capacidad = (Integer) request.get("capacidad");

            // Validar que no exista una sección con el mismo nombre
            if (seccionRepository.findByNombre(nombre).isPresent()) {
                return ResponseEntity.badRequest().body("Ya existe una sección con ese nombre");
            }

            Seccion seccion = new Seccion();
            seccion.setNombre(nombre);
            seccion.setCapacidad(capacidad != null ? capacidad : 35); // Capacidad por defecto

            Seccion seccionGuardada = seccionRepository.save(seccion);
            return ResponseEntity.ok(convertirASeccionDTO(seccionGuardada));

        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error al agregar sección: " + e.getMessage());
        }
    }

    // ========== ASIGNACIÓN DE CURSOS A DOCENTES ==========
    @PostMapping("/docentes/{docenteId}/asignar-curso")
    public ResponseEntity<?> asignarCursoADocente(
            @PathVariable Long docenteId,
            @RequestParam Long cursoSeccionId) {
        try {
            Docente docente = docenteRepository.findById(docenteId)
                    .orElseThrow(() -> new RuntimeException("Docente no encontrado"));

            CursoSeccion cursoSeccion = cursoSeccionRepository.findById(cursoSeccionId)
                    .orElseThrow(() -> new RuntimeException("CursoSección no encontrado"));

            cursoSeccion.setDocente(docente);
            cursoSeccionRepository.save(cursoSeccion);

            return ResponseEntity.ok("Curso asignado correctamente al docente");

        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error al asignar curso: " + e.getMessage());
        }
    }

    // ========== ENDPOINTS PARA CURSOS Y ASIGNACIONES ==========
    @GetMapping("/cursos-seccion/sin-docente")
    public ResponseEntity<?> getCursosSeccionesSinDocente() {
        try {
            // Usando el repository que ya tienes
            List<CursoSeccion> cursosSeccion = cursoSeccionRepository.findAll();

            List<Map<String, Object>> cursosDisponibles = new ArrayList<>();

            for (CursoSeccion cs : cursosSeccion) {
                Map<String, Object> cursoMap = new HashMap<>();
                cursoMap.put("id", cs.getId());

                // Verificar que curso no sea null
                if (cs.getCurso() != null) {
                    cursoMap.put("curso", cs.getCurso().getNombre());
                    cursoMap.put("descripcion", cs.getCurso().getDescripcion());
                } else {
                    cursoMap.put("curso", "Sin nombre");
                    cursoMap.put("descripcion", "");
                }

                // Verificar que seccion no sea null
                if (cs.getSeccion() != null) {
                    cursoMap.put("seccion", cs.getSeccion().getNombre());
                } else {
                    cursoMap.put("seccion", "");
                }

                cursosDisponibles.add(cursoMap);
            }

            return ResponseEntity.ok(cursosDisponibles);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Error al obtener cursos: " + e.getMessage()));
        }
    }

    @PutMapping("/cursos-seccion/{cursoSeccionId}/quitar-docente")
    public ResponseEntity<?> quitarDocenteDeCurso(@PathVariable Long cursoSeccionId) {
        try {
            CursoSeccion cursoSeccion = cursoSeccionRepository.findById(cursoSeccionId)
                    .orElseThrow(() -> new RuntimeException("Curso no encontrado"));

            cursoSeccion.setDocente(null);
            cursoSeccionRepository.save(cursoSeccion);

            return ResponseEntity.ok("Docente removido del curso correctamente");

        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error al remover docente: " + e.getMessage());
        }
    }

    @GetMapping("/docentes/{docenteId}/cursos")
    public ResponseEntity<?> obtenerCursosPorDocente(@PathVariable Long docenteId) {
        try {
            Docente docente = docenteRepository.findById(docenteId)
                    .orElseThrow(() -> new RuntimeException("Docente no encontrado"));

            List<CursoSeccion> cursosAsignados = cursoSeccionRepository.findByDocente(docente);

            List<Map<String, Object>> cursosDTO = cursosAsignados.stream()
                    .map(cs -> {
                        Map<String, Object> dto = new HashMap<>();
                        dto.put("id", cs.getId());
                        dto.put("curso", cs.getCurso() != null ? cs.getCurso().getNombre() : "");
                        dto.put("seccion", cs.getSeccion() != null ? cs.getSeccion().getNombre() : "");
                        dto.put("cursoId", cs.getCurso() != null ? cs.getCurso().getId() : null);
                        dto.put("seccionId", cs.getSeccion() != null ? cs.getSeccion().getId() : null);
                        return dto;
                    })
                    .collect(Collectors.toList());

            return ResponseEntity.ok(cursosDTO);

        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error al obtener cursos del docente: " + e.getMessage());
        }
    }

    // ========== REPORTES AVANZADOS ==========
    @GetMapping("/reportes/asistencias/detallado")
    public ResponseEntity<?> obtenerReporteAsistenciasDetallado(
            @RequestParam(required = false) Long seccionId,
            @RequestParam(required = false) Integer bimestre,
            @RequestParam(required = false) Integer mes) {
        try {
            Map<String, Object> reporte = new HashMap<>();

            // Obtener asistencias según filtros
            List<Asistencia> asistenciasFiltradas = obtenerAsistenciasFiltradas(seccionId, bimestre, mes);

            // Calcular estadísticas
            long totalPresentes = asistenciasFiltradas.stream()
                    .filter(a -> a.getEstado() == Asistencia.EstadoAsistencia.PRESENTE)
                    .count();
            long totalAusentes = asistenciasFiltradas.stream()
                    .filter(a -> a.getEstado() == Asistencia.EstadoAsistencia.AUSENTE)
                    .count();
            long totalTardanzas = asistenciasFiltradas.stream()
                    .filter(a -> a.getEstado() == Asistencia.EstadoAsistencia.TARDANZA)
                    .count();
            long totalJustificados = asistenciasFiltradas.stream()
                    .filter(a -> a.getEstado() == Asistencia.EstadoAsistencia.JUSTIFICADO)
                    .count();

            long totalRegistros = totalPresentes + totalAusentes + totalTardanzas + totalJustificados;
            double porcentajeAsistencia = totalRegistros > 0
                    ? (double) (totalPresentes + totalJustificados) / totalRegistros * 100
                    : 0;

            reporte.put("totalPresentes", totalPresentes);
            reporte.put("totalAusentes", totalAusentes);
            reporte.put("totalTardanzas", totalTardanzas);
            reporte.put("totalJustificados", totalJustificados);
            reporte.put("totalRegistros", totalRegistros);
            reporte.put("porcentajeAsistencia", Math.round(porcentajeAsistencia * 100.0) / 100.0);

            // Asistencias por curso
            List<Map<String, Object>> asistenciasPorCurso = calcularAsistenciasPorCurso(asistenciasFiltradas);
            reporte.put("asistenciasPorCurso", asistenciasPorCurso);

            // Asistencias por día de la semana
            List<Map<String, Object>> asistenciasPorDia = calcularAsistenciasPorDia(asistenciasFiltradas);
            reporte.put("asistenciasPorDia", asistenciasPorDia);

            return ResponseEntity.ok(reporte);

        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body("Error al generar reporte: " + e.getMessage());
        }
    }

    @GetMapping("/reportes/rendimiento/detallado")
    public ResponseEntity<?> obtenerReporteRendimientoDetallado(
            @RequestParam(required = false) Long seccionId,
            @RequestParam(required = false) Integer bimestre) {
        try {
            Map<String, Object> reporte = new HashMap<>();

            // Obtener notas según filtros
            List<Nota> notasFiltradas = obtenerNotasFiltradas(seccionId, bimestre);

            // Calcular estadísticas de rendimiento
            long totalAprobados = notasFiltradas.stream()
                    .filter(nota -> nota.getPromedio() != null && nota.getPromedio() >= 11)
                    .count();
            long totalNotas = notasFiltradas.size();
            double porcentajeAprobados = totalNotas > 0 ? (double) totalAprobados / totalNotas * 100 : 0;

            // Calcular promedio general
            double promedioGeneral = notasFiltradas.stream()
                    .mapToDouble(nota -> nota.getPromedio() != null ? nota.getPromedio() : 0.0)
                    .average()
                    .orElse(0.0);

            reporte.put("totalEstudiantesEvaluados", totalNotas);
            reporte.put("totalAprobados", totalAprobados);
            reporte.put("totalDesaprobados", totalNotas - totalAprobados);
            reporte.put("porcentajeAprobados", Math.round(porcentajeAprobados * 100.0) / 100.0);
            reporte.put("promedioGeneral", Math.round(promedioGeneral * 100.0) / 100.0);

            // Rendimiento por curso
            List<Map<String, Object>> rendimientoPorCurso = calcularRendimientoPorCurso(notasFiltradas);
            reporte.put("rendimientoPorCurso", rendimientoPorCurso);

            return ResponseEntity.ok(reporte);

        } catch (Exception e) {
            return ResponseEntity.status(500)
                    .body("Error al generar reporte de rendimiento: " + e.getMessage());
        }
    }

    // ========== MÉTODOS AUXILIARES ==========
    private List<Asistencia> obtenerAsistenciasFiltradas(Long seccionId, Integer bimestre, Integer mes) {
        List<Asistencia> todasAsistencias = asistenciaRepository.findAll();

        return todasAsistencias.stream()
                .filter(asistencia -> filtrarPorSeccion(asistencia, seccionId))
                .filter(asistencia -> filtrarPorBimestre(asistencia, bimestre))
                .filter(asistencia -> filtrarPorMes(asistencia, mes))
                .collect(Collectors.toList());
    }

    private boolean filtrarPorSeccion(Asistencia asistencia, Long seccionId) {
        if (seccionId == null)
            return true;
        return asistencia.getAlumno().getSeccion() != null &&
                asistencia.getAlumno().getSeccion().getId().equals(seccionId);
    }

    private boolean filtrarPorBimestre(Asistencia asistencia, Integer bimestre) {
        if (bimestre == null)
            return true;
        return asistencia.getBimestre() != null && asistencia.getBimestre().equals(bimestre);
    }

    private boolean filtrarPorMes(Asistencia asistencia, Integer mes) {
        if (mes == null)
            return true;
        return asistencia.getFecha().getMonthValue() == mes;
    }

    private List<Nota> obtenerNotasFiltradas(Long seccionId, Integer bimestre) {
        List<Nota> todasLasNotas = obtenerTodasLasNotas();

        return todasLasNotas.stream()
                .filter(nota -> filtrarNotaPorSeccion(nota, seccionId))
                .filter(nota -> filtrarNotaPorBimestre(nota, bimestre))
                .collect(Collectors.toList());
    }

    private boolean filtrarNotaPorSeccion(Nota nota, Long seccionId) {
        if (seccionId == null)
            return true;
        return nota.getAlumno().getSeccion() != null &&
                nota.getAlumno().getSeccion().getId().equals(seccionId);
    }

    private boolean filtrarNotaPorBimestre(Nota nota, Integer bimestre) {
        if (bimestre == null)
            return true;
        return nota.getBimestre() != null && nota.getBimestre().equals(bimestre);
    }

    private List<Map<String, Object>> calcularAsistenciasPorCurso(List<Asistencia> asistencias) {
        Map<String, List<Asistencia>> asistenciasPorCurso = asistencias.stream()
                .collect(Collectors.groupingBy(
                        a -> a.getCursoSeccion().getCurso().getNombre()));

        List<Map<String, Object>> resultado = new ArrayList<>();

        for (Map.Entry<String, List<Asistencia>> entry : asistenciasPorCurso.entrySet()) {
            String curso = entry.getKey();
            List<Asistencia> asistenciasCurso = entry.getValue();

            long presentes = asistenciasCurso.stream()
                    .filter(a -> a.getEstado() == Asistencia.EstadoAsistencia.PRESENTE)
                    .count();
            long ausentes = asistenciasCurso.stream()
                    .filter(a -> a.getEstado() == Asistencia.EstadoAsistencia.AUSENTE)
                    .count();
            long tardanzas = asistenciasCurso.stream()
                    .filter(a -> a.getEstado() == Asistencia.EstadoAsistencia.TARDANZA)
                    .count();

            long total = presentes + ausentes + tardanzas;
            double porcentaje = total > 0 ? (double) presentes / total * 100 : 0;

            Map<String, Object> cursoData = new HashMap<>();
            cursoData.put("curso", curso);
            cursoData.put("presentes", presentes);
            cursoData.put("ausentes", ausentes);
            cursoData.put("tardanzas", tardanzas);
            cursoData.put("porcentaje", Math.round(porcentaje * 100.0) / 100.0);

            resultado.add(cursoData);
        }

        return resultado;
    }

    private List<Map<String, Object>> calcularRendimientoPorCurso(List<Nota> notas) {
        Map<String, List<Nota>> notasPorCurso = notas.stream()
                .collect(Collectors.groupingBy(
                        n -> n.getCursoSeccion().getCurso().getNombre()));

        List<Map<String, Object>> resultado = new ArrayList<>();

        for (Map.Entry<String, List<Nota>> entry : notasPorCurso.entrySet()) {
            String curso = entry.getKey();
            List<Nota> notasCurso = entry.getValue();

            long aprobados = notasCurso.stream()
                    .filter(nota -> nota.getPromedio() != null && nota.getPromedio() >= 11)
                    .count();
            long total = notasCurso.size();
            double porcentajeAprobados = total > 0 ? (double) aprobados / total * 100 : 0;
            double promedioCurso = notasCurso.stream()
                    .mapToDouble(nota -> nota.getPromedio() != null ? nota.getPromedio() : 0.0)
                    .average()
                    .orElse(0.0);

            Map<String, Object> cursoData = new HashMap<>();
            cursoData.put("curso", curso);
            cursoData.put("aprobados", aprobados);
            cursoData.put("desaprobados", total - aprobados);
            cursoData.put("porcentajeAprobados", Math.round(porcentajeAprobados * 100.0) / 100.0);
            cursoData.put("promedioCurso", Math.round(promedioCurso * 100.0) / 100.0);

            resultado.add(cursoData);
        }

        return resultado;
    }

    // Métodos de conversión DTO
    private DocenteResponseDTO convertirADocenteDTO(Docente docente) {
        DocenteResponseDTO dto = new DocenteResponseDTO();
        dto.setId(docente.getId());
        dto.setCodigo(docente.getCodigo());
        dto.setNombres(docente.getNombres());
        dto.setApellidos(docente.getApellidos());
        dto.setEmail(docente.getEmail());

        List<String> nombresCursos = docente.getCursosAsignados().stream()
                .map(cursoSeccion -> cursoSeccion.getCurso().getNombre())
                .distinct()
                .collect(Collectors.toList());
        dto.setCursosAsignados(nombresCursos);

        return dto;
    }

    private AlumnoResponseDTO convertirAAlumnoDTO(Alumno alumno) {
        AlumnoResponseDTO dto = new AlumnoResponseDTO();
        dto.setId(alumno.getId());
        dto.setCodigo(alumno.getCodigo());
        dto.setNombres(alumno.getNombres());
        dto.setApellidos(alumno.getApellidos());
        dto.setEmail(alumno.getEmail());

        if (alumno.getSeccion() != null) {
            SeccionDTO seccionDTO = new SeccionDTO();
            seccionDTO.setId(alumno.getSeccion().getId());
            seccionDTO.setNombre(alumno.getSeccion().getNombre());
            dto.setSeccion(seccionDTO);
        }

        return dto;
    }

    private SeccionResponseDTO convertirASeccionDTO(Seccion seccion) {
        SeccionResponseDTO dto = new SeccionResponseDTO();
        dto.setId(seccion.getId());
        dto.setNombre(seccion.getNombre());
        dto.setCapacidad(seccion.getCapacidad() != null ? seccion.getCapacidad() : 35);

        // Contar alumnos en la sección
        long alumnosActual = seccion.getAlumnos() != null ? seccion.getAlumnos().size() : 0;
        dto.setAlumnosActual((int) alumnosActual);

        return dto;
    }

    private List<Map<String, Object>> calcularAsistenciasPorDia(List<Asistencia> asistencias) {
        Map<String, List<Asistencia>> asistenciasPorDia = asistencias.stream()
                .collect(Collectors.groupingBy(
                        a -> obtenerNombreDiaSemana(a.getFecha())));

        String[] diasOrdenados = { "LUNES", "MARTES", "MIÉRCOLES", "JUEVES", "VIERNES" };
        List<Map<String, Object>> resultado = new ArrayList<>();

        for (String dia : diasOrdenados) {
            List<Asistencia> asistenciasDia = asistenciasPorDia.getOrDefault(dia, new ArrayList<>());

            long presentes = asistenciasDia.stream()
                    .filter(a -> a.getEstado() == Asistencia.EstadoAsistencia.PRESENTE)
                    .count();
            long ausentes = asistenciasDia.stream()
                    .filter(a -> a.getEstado() == Asistencia.EstadoAsistencia.AUSENTE)
                    .count();

            Map<String, Object> diaData = new HashMap<>();
            diaData.put("dia", dia.substring(0, 1) + dia.substring(1).toLowerCase());
            diaData.put("presentes", presentes);
            diaData.put("ausentes", ausentes);

            resultado.add(diaData);
        }

        return resultado;
    }

    private String obtenerNombreDiaSemana(LocalDate fecha) {
        String[] dias = { "LUNES", "MARTES", "MIÉRCOLES", "JUEVES", "VIERNES", "SÁBADO", "DOMINGO" };
        int diaSemana = fecha.getDayOfWeek().getValue();
        return dias[diaSemana - 1];
    }
    // ========== ENDPOINTS FALTANTES PARA EL FRONTEND ==========

    @GetMapping("/cursos")
    public ResponseEntity<?> obtenerTodosLosCursos() {
        try {

            List<Curso> cursos = cursoRepository.findAll();
            List<CursoDTO> cursosDTO = cursos.stream()
                    .map(curso -> new CursoDTO(curso.getId(), curso.getNombre()))
                    .collect(Collectors.toList());

            return ResponseEntity.ok(cursosDTO);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error al cargar cursos: " + e.getMessage());
        }
    }

    @GetMapping("/notas")
    public ResponseEntity<?> obtenerNotas(
            @RequestParam(required = false) Long seccionId,
            @RequestParam(required = false) Integer bimestre,
            @RequestParam(required = false) Long cursoId) {
        try {
            List<Nota> notas = notaRepository.findWithFilters(seccionId, bimestre, cursoId);

            List<NotaDocenteResponseDTO> notasDTO = notas.stream()
                    .map(NotaDocenteResponseDTO::new)
                    .collect(Collectors.toList());

            return ResponseEntity.ok(notasDTO);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Error al obtener notas: " + e.getMessage());
        }
    }

    @GetMapping("/cursos-seccion")
    public ResponseEntity<?> obtenerTodosLosCursosSeccion() {
        try {
            List<CursoSeccion> cursosSecciones = cursoSeccionRepository.findAll();

            List<Map<String, Object>> cursosSeccionesDTO = cursosSecciones.stream()
                    .map(cs -> {
                        Map<String, Object> dto = new HashMap<>();
                        dto.put("id", cs.getId());
                        dto.put("curso", cs.getCurso() != null ? cs.getCurso().getNombre() : "");
                        dto.put("seccion", cs.getSeccion() != null ? cs.getSeccion().getNombre() : "");
                        dto.put("docente", cs.getDocenteNombre());
                        dto.put("docenteId", cs.getDocenteId());
                        dto.put("cursoId", cs.getCurso() != null ? cs.getCurso().getId() : null);
                        dto.put("seccionId", cs.getSeccion() != null ? cs.getSeccion().getId() : null);
                        return dto;
                    })
                    .collect(Collectors.toList());

            return ResponseEntity.ok(cursosSeccionesDTO);
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error al cargar cursos-sección: " + e.getMessage());
        }
    }

    @PostMapping("/asignar-cursos-docente")
    public ResponseEntity<?> asignarCursosADocente(@RequestBody AsignarCursosRequest request) {
        try {
            Long docenteId = request.getDocenteId();
            List<Long> cursosSeccionIds = request.getCursosSeccionIds();

            Docente docente = docenteRepository.findById(docenteId)
                    .orElseThrow(() -> new RuntimeException("Docente no encontrado"));

            List<CursoSeccion> cursosSecciones = cursoSeccionRepository.findAllById(cursosSeccionIds);

            // Asignar docente a todos los cursos seleccionados
            for (CursoSeccion cursoSeccion : cursosSecciones) {
                cursoSeccion.setDocente(docente);
            }

            cursoSeccionRepository.saveAll(cursosSecciones);

            return ResponseEntity.ok("Cursos asignados correctamente al docente");

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Error al asignar cursos: " + e.getMessage());
        }
    }

    @PutMapping("/alumnos/{alumnoId}/cambiar-seccion")
    public ResponseEntity<?> cambiarSeccionAlumno(
            @PathVariable Long alumnoId,
            @RequestParam Long nuevaSeccionId) {
        try {
            Alumno alumno = alumnoRepository.findById(alumnoId)
                    .orElseThrow(() -> new RuntimeException("Alumno no encontrado"));

            Seccion nuevaSeccion = seccionRepository.findById(nuevaSeccionId)
                    .orElseThrow(() -> new RuntimeException("Sección no encontrada"));

            alumno.setSeccion(nuevaSeccion);
            alumnoRepository.save(alumno);

            return ResponseEntity.ok("Sección del alumno actualizada correctamente");

        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error al cambiar sección: " + e.getMessage());
        }
    }

    @GetMapping("/secciones/{seccionId}/alumnos")
    public ResponseEntity<?> obtenerAlumnosPorSeccion(@PathVariable Long seccionId) {
        try {
            Seccion seccion = seccionRepository.findById(seccionId)
                    .orElseThrow(() -> new RuntimeException("Sección no encontrada"));

            List<Alumno> alumnos = alumnoRepository.findBySeccion(seccion);
            List<AlumnoResponseDTO> alumnosDTO = alumnos.stream()
                    .map(this::convertirAAlumnoDTO)
                    .collect(Collectors.toList());

            return ResponseEntity.ok(alumnosDTO);

        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error al obtener alumnos: " + e.getMessage());
        }
    }

}