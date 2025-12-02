package com.colegiolfc.sistema_notas.dto;

public class NotaRequest {
    
     private Long alumnoId;
    private Long cursoSeccionId;
    private Integer bimestre;
    private Double competencia1;
    private Double competencia2;
    private Double competencia3;

    // Getters y Setters
    public Long getAlumnoId() { return alumnoId; }
    public void setAlumnoId(Long alumnoId) { this.alumnoId = alumnoId; }

    public Long getCursoSeccionId() { return cursoSeccionId; }
    public void setCursoSeccionId(Long cursoSeccionId) { this.cursoSeccionId = cursoSeccionId; }

    public Integer getBimestre() { return bimestre; }
    public void setBimestre(Integer bimestre) { this.bimestre = bimestre; }

    public Double getCompetencia1() { return competencia1; }
    public void setCompetencia1(Double competencia1) { this.competencia1 = competencia1; }

    public Double getCompetencia2() { return competencia2; }
    public void setCompetencia2(Double competencia2) { this.competencia2 = competencia2; }

    public Double getCompetencia3() { return competencia3; }
    public void setCompetencia3(Double competencia3) { this.competencia3 = competencia3; }
}