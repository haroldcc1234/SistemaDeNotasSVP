package com.colegiolfc.sistema_notas.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "notas")
public class Nota {
    
     @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "alumno_id")
    private Alumno alumno;
    
    @ManyToOne
    @JoinColumn(name = "curso_seccion_id")
    private CursoSeccion cursoSeccion;
    
    private Integer bimestre;
    
    private Double competencia1;
    private Double competencia2;
    private Double competencia3;
    private Double promedio;
    
    private LocalDateTime fechaRegistro;
    
    @ManyToOne
    @JoinColumn(name = "docente_id")
    private Docente docente;

    public Nota() {
        this.fechaRegistro = LocalDateTime.now();
    }

    public Nota(Alumno alumno, CursoSeccion cursoSeccion, Integer bimestre, 
                Double competencia1, Double competencia2, Double competencia3, Docente docente) {
        this();
        this.alumno = alumno;
        this.cursoSeccion = cursoSeccion;
        this.bimestre = bimestre;
        this.competencia1 = competencia1;
        this.competencia2 = competencia2;
        this.competencia3 = competencia3;
        this.docente = docente;
        calcularPromedio();
    }

    public void calcularPromedio() {
        if (competencia1 != null && competencia2 != null && competencia3 != null) {
            this.promedio = (competencia1 + competencia2 + competencia3) / 3.0;
        }
    }

    // Getters y Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Alumno getAlumno() { return alumno; }
    public void setAlumno(Alumno alumno) { this.alumno = alumno; }

    public CursoSeccion getCursoSeccion() { return cursoSeccion; }
    public void setCursoSeccion(CursoSeccion cursoSeccion) { this.cursoSeccion = cursoSeccion; }

    public Integer getBimestre() { return bimestre; }
    public void setBimestre(Integer bimestre) { this.bimestre = bimestre; }

    public Double getCompetencia1() { return competencia1; }
    public void setCompetencia1(Double competencia1) { 
        this.competencia1 = competencia1; 
        calcularPromedio();
    }

    public Double getCompetencia2() { return competencia2; }
    public void setCompetencia2(Double competencia2) { 
        this.competencia2 = competencia2; 
        calcularPromedio();
    }

    public Double getCompetencia3() { return competencia3; }
    public void setCompetencia3(Double competencia3) { 
        this.competencia3 = competencia3; 
        calcularPromedio();
    }

    public Double getPromedio() { return promedio; }
    public void setPromedio(Double promedio) { this.promedio = promedio; }

    public LocalDateTime getFechaRegistro() { return fechaRegistro; }
    public void setFechaRegistro(LocalDateTime fechaRegistro) { this.fechaRegistro = fechaRegistro; }

    public Docente getDocente() { return docente; }
    public void setDocente(Docente docente) { this.docente = docente; }
}