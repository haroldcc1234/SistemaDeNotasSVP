package com.colegiolfc.sistema_notas.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/test")
public class TestController {
    
    @GetMapping("/public")
    public String publicEndpoint() {
        return "✅ Este endpoint es público y debería funcionar";
    }
    
    @GetMapping("/secure")
    public String secureEndpoint() {
        return "🔒 Este endpoint requiere autenticación";
    }
}