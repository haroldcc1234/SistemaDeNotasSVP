package com.colegiolfc.sistema_notas.dto;

import com.colegiolfc.sistema_notas.model.CursoSeccion;

public class CursoSeccionDTO {
    private Long id;
    private String cursoNombre;
    private String cursoDescripcion;
    private String seccionNombre;
    private String docenteNombre;
    
    public CursoSeccionDTO() {}
    
    public CursoSeccionDTO(Long id, String cursoNombre, String cursoDescripcion, 
                          String seccionNombre, String docenteNombre) {
        this.id = id;
        this.cursoNombre = cursoNombre;
        this.cursoDescripcion = cursoDescripcion;
        this.seccionNombre = seccionNombre;
        this.docenteNombre = docenteNombre;
    }
    
    public static CursoSeccionDTO fromEntity(CursoSeccion cursoSeccion) {
        return new CursoSeccionDTO(
            cursoSeccion.getId(),
            cursoSeccion.getCurso().getNombre(),
            cursoSeccion.getCurso().getDescripcion(),
            cursoSeccion.getSeccion().getNombre(),
            cursoSeccion.getDocenteNombre()
        );
    }
    
    // Getters y Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getCursoNombre() { return cursoNombre; }
    public void setCursoNombre(String cursoNombre) { this.cursoNombre = cursoNombre; }
    
    public String getCursoDescripcion() { return cursoDescripcion; }
    public void setCursoDescripcion(String cursoDescripcion) { this.cursoDescripcion = cursoDescripcion; }
    
    public String getSeccionNombre() { return seccionNombre; }
    public void setSeccionNombre(String seccionNombre) { this.seccionNombre = seccionNombre; }
    
    public String getDocenteNombre() { return docenteNombre; }
    public void setDocenteNombre(String docenteNombre) { this.docenteNombre = docenteNombre; }
}