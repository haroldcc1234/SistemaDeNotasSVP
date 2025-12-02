package com.colegiolfc.sistema_notas.dto;

import com.colegiolfc.sistema_notas.model.Seccion;

public class SeccionDTO {
    private Long id;
    private String nombre;
    
    public SeccionDTO() {}
    
    public SeccionDTO(Long id, String nombre) {
        this.id = id;
        this.nombre = nombre;
    }
    
    public static SeccionDTO fromEntity(Seccion seccion) {
        return new SeccionDTO(seccion.getId(), seccion.getNombre());
    }
    
    // Getters y Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
}