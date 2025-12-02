package com.colegiolfc.sistema_notas.model;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "secciones")
public class Seccion {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(unique = true)
    private String nombre; // "1° de Secundaria", "2° de Secundaria", etc.
    
    @OneToMany(mappedBy = "seccion", fetch = FetchType.EAGER)
    private List<Alumno> alumnos = new ArrayList<>();
    
    @OneToMany(mappedBy = "seccion")
    private List<CursoSeccion> cursos = new ArrayList<>();

    public Seccion() {}

    public Seccion(String nombre) {
        this.nombre = nombre;
    }
     @Column(name = "capacidad")
    private Integer capacidad = 35; // Valor por defecto

    // Getters y Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }

    public List<Alumno> getAlumnos() { return alumnos; }
    public void setAlumnos(List<Alumno> alumnos) { this.alumnos = alumnos; }

    public List<CursoSeccion> getCursos() { return cursos; }
    public void setCursos(List<CursoSeccion> cursos) { this.cursos = cursos; }
    public Integer getCapacidad() { return capacidad; }
    public void setCapacidad(Integer capacidad) { this.capacidad = capacidad; }
}