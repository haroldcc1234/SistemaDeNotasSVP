package com.colegiolfc.sistema_notas.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class WebController {
    
    @GetMapping("/")
    public String index() {
        return "forward:/index.html";
    }
    
    @GetMapping("/alumno")
    public String alumno() {
        return "forward:/alumno.html";
    }
    
    @GetMapping("/docente")
    public String docente() {
        return "forward:/docente.html";
    }
    
    @GetMapping("/director")
    public String director() {
        return "forward:/director.html";
    }
}