package com.colegiolfc.sistema_notas.dto;

public class AlumnoRequest {
    private String codigo;
    public String getCodigo() {
        return codigo;
    }
    public void setCodigo(String codigo) {
        this.codigo = codigo;
    }
    private String nombres;
    public String getNombres() {
        return nombres;
    }
    public void setNombres(String nombres) {
        this.nombres = nombres;
    }
    private String apellidos;
    public String getApellidos() {
        return apellidos;
    }
    public void setApellidos(String apellidos) {
        this.apellidos = apellidos;
    }
    private String email;
    public String getEmail() {
        return email;
    }
    public void setEmail(String email) {
        this.email = email;
    }
    private Long seccionId;
    public Long getSeccionId() {
        return seccionId;
    }
    public void setSeccionId(Long seccionId) {
        this.seccionId = seccionId;
    }

    
}