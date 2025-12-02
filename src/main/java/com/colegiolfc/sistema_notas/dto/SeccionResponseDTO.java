package com.colegiolfc.sistema_notas.dto;

public class SeccionResponseDTO {
    private Long id;
    private String nombre;
    private int capacidad;
    private int alumnosActual;

    // Getters y Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }

    public int getCapacidad() { return capacidad; }
    public void setCapacidad(int capacidad) { this.capacidad = capacidad; }

    public int getAlumnosActual() { return alumnosActual; }
    public void setAlumnosActual(int alumnosActual) { this.alumnosActual = alumnosActual; }
}