package com.colegiolfc.sistema_notas.dto;

import com.colegiolfc.sistema_notas.model.Nota;
import java.time.LocalDateTime;

public class NotaResponseDTO {
    private Long id;
    private String cursoNombre;
    private String seccionNombre;
    private Integer bimestre;
    private Double competencia1;
    private Double competencia2;
    private Double competencia3;
    private Double promedio;
    private LocalDateTime fechaRegistro;
    private String docenteNombre;

    public NotaResponseDTO(Nota nota) {
        this.id = nota.getId();
        this.cursoNombre = nota.getCursoSeccion().getCurso().getNombre();
        this.seccionNombre = nota.getCursoSeccion().getSeccion().getNombre();
        this.bimestre = nota.getBimestre();
        this.competencia1 = nota.getCompetencia1();
        this.competencia2 = nota.getCompetencia2();
        this.competencia3 = nota.getCompetencia3();
        this.promedio = nota.getPromedio();
        this.fechaRegistro = nota.getFechaRegistro();
        this.docenteNombre = nota.getDocente().getNombres() + " " + nota.getDocente().getApellidos();
    }

    // Getters y Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCursoNombre() { return cursoNombre; }
    public void setCursoNombre(String cursoNombre) { this.cursoNombre = cursoNombre; }

    public String getSeccionNombre() { return seccionNombre; }
    public void setSeccionNombre(String seccionNombre) { this.seccionNombre = seccionNombre; }

    public Integer getBimestre() { return bimestre; }
    public void setBimestre(Integer bimestre) { this.bimestre = bimestre; }

    public Double getCompetencia1() { return competencia1; }
    public void setCompetencia1(Double competencia1) { this.competencia1 = competencia1; }

    public Double getCompetencia2() { return competencia2; }
    public void setCompetencia2(Double competencia2) { this.competencia2 = competencia2; }

    public Double getCompetencia3() { return competencia3; }
    public void setCompetencia3(Double competencia3) { this.competencia3 = competencia3; }

    public Double getPromedio() { return promedio; }
    public void setPromedio(Double promedio) { this.promedio = promedio; }

    public LocalDateTime getFechaRegistro() { return fechaRegistro; }
    public void setFechaRegistro(LocalDateTime fechaRegistro) { this.fechaRegistro = fechaRegistro; }

    public String getDocenteNombre() { return docenteNombre; }
    public void setDocenteNombre(String docenteNombre) { this.docenteNombre = docenteNombre; }
}