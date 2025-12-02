package com.colegiolfc.sistema_notas.model;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "docentes")
@PrimaryKeyJoinColumn(name = "usuario_id")
public class Docente extends Usuario {
    
    @OneToMany(mappedBy = "docente")
    private List<CursoSeccion> cursosAsignados = new ArrayList<>();

    public Docente() {
        super(); // Llama al constructor de Usuario, que inicializa 'activo'
    }

    public Docente(String codigo, String password, String nombres, String apellidos, String email) {
        super(codigo, password, nombres, apellidos, email, Rol.DOCENTE);
    }

    // Getters y Setters
    public List<CursoSeccion> getCursosAsignados() { return cursosAsignados; }
    public void setCursosAsignados(List<CursoSeccion> cursosAsignados) { this.cursosAsignados = cursosAsignados; }
}