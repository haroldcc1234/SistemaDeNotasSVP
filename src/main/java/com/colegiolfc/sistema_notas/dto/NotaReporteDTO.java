package com.colegiolfc.sistema_notas.dto;

public class NotaReporteDTO {
    private String alumnoNombre;
    private String cursoNombre;
    private Integer bimestre;
    private Double promedio;
    private String estado;
    public NotaReporteDTO(String alumnoNombre, String cursoNombre, Integer bimestre, Double promedio, String estado) {
        this.alumnoNombre = alumnoNombre;
        this.cursoNombre = cursoNombre;
        this.bimestre = bimestre;
        this.promedio = promedio;
        this.estado = estado;
    }
    public String getAlumnoNombre() {
        return alumnoNombre;
    }
    public void setAlumnoNombre(String alumnoNombre) {
        this.alumnoNombre = alumnoNombre;
    }
    public String getCursoNombre() {
        return cursoNombre;
    }
    public void setCursoNombre(String cursoNombre) {
        this.cursoNombre = cursoNombre;
    }
    public Integer getBimestre() {
        return bimestre;
    }
    public void setBimestre(Integer bimestre) {
        this.bimestre = bimestre;
    }
    public Double getPromedio() {
        return promedio;
    }
    public void setPromedio(Double promedio) {
        this.promedio = promedio;
    }
    public String getEstado() {
        return estado;
    }
    public void setEstado(String estado) {
        this.estado = estado;
    }

    // Constructor, Getters y Setters
}