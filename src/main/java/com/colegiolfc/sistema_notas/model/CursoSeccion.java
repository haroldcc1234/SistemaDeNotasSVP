package com.colegiolfc.sistema_notas.model;

import java.util.ArrayList;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.*;

@Entity
@Table(name = "curso_seccion")
public class CursoSeccion {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @OneToMany(mappedBy = "cursoSeccion", fetch = FetchType.LAZY)
    @JsonIgnore
    private List<Nota> notas = new ArrayList<>();
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "curso_id")
    private Curso curso;
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "seccion_id")
    private Seccion seccion;
        
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "docente_id")
    @JsonIgnore
    private Docente docente;

    // Getters y Setters
    public List<Nota> getNotas() { return notas; }
    public void setNotas(List<Nota> notas) { this.notas = notas; }
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Curso getCurso() { return curso; }
    public void setCurso(Curso curso) { this.curso = curso; }

    public Seccion getSeccion() { return seccion; }
    public void setSeccion(Seccion seccion) { this.seccion = seccion; }

    @JsonIgnore
    public Docente getDocente() { return docente; }
    public void setDocente(Docente docente) { this.docente = docente; }
    
    // Método útil para obtener info del docente sin recursividad
    public String getDocenteNombre() {
        return docente != null ? docente.getNombres() + " " + docente.getApellidos() : "";
    }
    
    public Long getDocenteId() {
        return docente != null ? docente.getId() : null;
    }
}