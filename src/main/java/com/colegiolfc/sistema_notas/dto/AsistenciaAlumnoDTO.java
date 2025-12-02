package com.colegiolfc.sistema_notas.dto;

import com.colegiolfc.sistema_notas.model.Asistencia;

public class AsistenciaAlumnoDTO {
    private Long id;
    private String fecha;
    private String estado; // Mantener como String para el frontend
    private String justificacion;
    private String cursoNombre;
    private String docenteNombre;
    private Integer bimestre;

    // Constructor vacío
    public AsistenciaAlumnoDTO() {}

    // Constructor desde entidad Asistencia
    public AsistenciaAlumnoDTO(Asistencia asistencia) {
        this.id = asistencia.getId();
        this.fecha = asistencia.getFecha().toString();
        
        // CORREGIDO: Convertir el enum interno a String usando .name()
        this.estado = asistencia.getEstado() != null ? asistencia.getEstado().name() : null;
        
        this.justificacion = asistencia.getJustificacion();
        this.bimestre = asistencia.getBimestre();
        
        // Extraer nombre del curso y docente
        if (asistencia.getCursoSeccion() != null && asistencia.getCursoSeccion().getCurso() != null) {
            this.cursoNombre = asistencia.getCursoSeccion().getCurso().getNombre();
        }
        
        if (asistencia.getCursoSeccion() != null && asistencia.getCursoSeccion().getDocente() != null) {
            this.docenteNombre = asistencia.getCursoSeccion().getDocente().getNombres() + " " + 
                               asistencia.getCursoSeccion().getDocente().getApellidos();
        }
    }

    // Getters y Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getFecha() { return fecha; }
    public void setFecha(String fecha) { this.fecha = fecha; }
    
    public String getEstado() { return estado; }
    public void setEstado(String estado) { this.estado = estado; }
    
    public String getJustificacion() { return justificacion; }
    public void setJustificacion(String justificacion) { this.justificacion = justificacion; }
    
    public String getCursoNombre() { return cursoNombre; }
    public void setCursoNombre(String cursoNombre) { this.cursoNombre = cursoNombre; }
    
    public String getDocenteNombre() { return docenteNombre; }
    public void setDocenteNombre(String docenteNombre) { this.docenteNombre = docenteNombre; }
    
    public Integer getBimestre() { return bimestre; }
    public void setBimestre(Integer bimestre) { this.bimestre = bimestre; }
}