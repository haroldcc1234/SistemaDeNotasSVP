package com.colegiolfc.sistema_notas.dto;

import java.util.List;

public class DocenteResponseDTO {
    private Long id;
    private String codigo;
    private String nombres;
    private String apellidos;
    private String email;
    private List<String> cursosAsignados;

    // Getters y Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCodigo() { return codigo; }
    public void setCodigo(String codigo) { this.codigo = codigo; }

    public String getNombres() { return nombres; }
    public void setNombres(String nombres) { this.nombres = nombres; }

    public String getApellidos() { return apellidos; }
    public void setApellidos(String apellidos) { this.apellidos = apellidos; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public List<String> getCursosAsignados() { return cursosAsignados; }
    public void setCursosAsignados(List<String> cursosAsignados) { this.cursosAsignados = cursosAsignados; }
}