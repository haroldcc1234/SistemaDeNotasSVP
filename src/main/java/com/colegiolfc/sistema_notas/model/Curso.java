package com.colegiolfc.sistema_notas.model;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "cursos")
public class Curso {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String nombre; // "Matemática", "Comunicación", etc.
    
    private String descripcion;
    
    @OneToMany(mappedBy = "curso")
    private List<CursoSeccion> secciones = new ArrayList<>();

    public Curso() {}

    public Curso(String nombre, String descripcion) {
        this.nombre = nombre;
        this.descripcion = descripcion;
    }

    // Getters y Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }

    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }

    public List<CursoSeccion> getSecciones() { return secciones; }
    public void setSecciones(List<CursoSeccion> secciones) { this.secciones = secciones; }
}