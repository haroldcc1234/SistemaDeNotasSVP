package com.colegiolfc.sistema_notas.dto;

import java.time.LocalDate;

public class AsistenciaRequest {
    private Long alumnoId;
    private Long cursoSeccionId;
    private Integer bimestre;
    private LocalDate fecha;
    private String estado; // String que se convertirá a enum
    private String justificacion;

    // Getters y Setters
    public Long getAlumnoId() { return alumnoId; }
    public void setAlumnoId(Long alumnoId) { this.alumnoId = alumnoId; }
    
    public Long getCursoSeccionId() { return cursoSeccionId; }
    public void setCursoSeccionId(Long cursoSeccionId) { this.cursoSeccionId = cursoSeccionId; }
    
    public Integer getBimestre() { return bimestre; }
    public void setBimestre(Integer bimestre) { this.bimestre = bimestre; }
    
    public LocalDate getFecha() { return fecha; }
    public void setFecha(LocalDate fecha) { this.fecha = fecha; }
    
    public String getEstado() { return estado; }
    public void setEstado(String estado) { this.estado = estado; }
    
    public String getJustificacion() { return justificacion; }
    public void setJustificacion(String justificacion) { this.justificacion = justificacion; }
}