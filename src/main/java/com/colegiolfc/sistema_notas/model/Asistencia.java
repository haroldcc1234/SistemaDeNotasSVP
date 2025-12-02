package com.colegiolfc.sistema_notas.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "asistencias")
public class Asistencia {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "alumno_id")
    private Alumno alumno;
     @Column(name = "justificacion", length = 500)
    private String justificacion;
    @ManyToOne
    @JoinColumn(name = "curso_seccion_id")
    private CursoSeccion cursoSeccion;
    
    private LocalDate fecha;
    
    @Enumerated(EnumType.STRING)
    private EstadoAsistencia estado;
    
    private Integer bimestre;
    
    private LocalDateTime fechaRegistro;
    
    @ManyToOne
    @JoinColumn(name = "docente_id")
    private Docente docente;

    public Asistencia() {
        this.fechaRegistro = LocalDateTime.now();
    }
 public String getJustificacion() {
        return justificacion;
    }

    public void setJustificacion(String justificacion) {
        this.justificacion = justificacion;
    }
    public Asistencia(Alumno alumno, CursoSeccion cursoSeccion, LocalDate fecha, 
                     EstadoAsistencia estado, Integer bimestre, Docente docente) {
        this();
        this.alumno = alumno;
        this.cursoSeccion = cursoSeccion;
        this.fecha = fecha;
        this.estado = estado;
        this.bimestre = bimestre;
        this.docente = docente;
    }

    public enum EstadoAsistencia {
        PRESENTE, TARDANZA, AUSENTE, JUSTIFICADO
    }

    // Getters y Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Alumno getAlumno() { return alumno; }
    public void setAlumno(Alumno alumno) { this.alumno = alumno; }

    public CursoSeccion getCursoSeccion() { return cursoSeccion; }
    public void setCursoSeccion(CursoSeccion cursoSeccion) { this.cursoSeccion = cursoSeccion; }

    public LocalDate getFecha() { return fecha; }
    public void setFecha(LocalDate fecha) { this.fecha = fecha; }

    public EstadoAsistencia getEstado() { return estado; }
    public void setEstado(EstadoAsistencia estado) { this.estado = estado; }

    public Integer getBimestre() { return bimestre; }
    public void setBimestre(Integer bimestre) { this.bimestre = bimestre; }

    public LocalDateTime getFechaRegistro() { return fechaRegistro; }
    public void setFechaRegistro(LocalDateTime fechaRegistro) { this.fechaRegistro = fechaRegistro; }

    public Docente getDocente() { return docente; }
    public void setDocente(Docente docente) { this.docente = docente; }
}