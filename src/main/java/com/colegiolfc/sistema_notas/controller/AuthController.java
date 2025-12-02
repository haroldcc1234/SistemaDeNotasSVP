package com.colegiolfc.sistema_notas.controller;

import com.colegiolfc.sistema_notas.dto.JwtResponse;
import com.colegiolfc.sistema_notas.dto.LoginRequest;
import com.colegiolfc.sistema_notas.model.Usuario;
import com.colegiolfc.sistema_notas.service.JwtService;
import com.colegiolfc.sistema_notas.service.UsuarioService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private UsuarioService usuarioService;

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@Valid @RequestBody LoginRequest loginRequest) {
        try {
            System.out.println("🔐 Intento de login para: " + loginRequest.getEmail());
            System.out.println("🔐 Password recibido: " + loginRequest.getPassword());

            // Verificar si el usuario existe
            try {
                Usuario usuario = usuarioService.findByEmail(loginRequest.getEmail());
                System.out.println("👤 Usuario encontrado: " + usuario.getEmail() + " - Rol: " + usuario.getRol());
                System.out.println("🔐 Password en BD: " + usuario.getPassword());
            } catch (Exception e) {
                System.out.println("❌ Usuario NO encontrado: " + loginRequest.getEmail());
                return ResponseEntity.badRequest().body("Usuario no encontrado");
            }

            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            loginRequest.getEmail(),
                            loginRequest.getPassword()));

            SecurityContextHolder.getContext().setAuthentication(authentication);
            String jwt = jwtService.generateToken((Usuario) authentication.getPrincipal());

            Usuario usuario = (Usuario) authentication.getPrincipal();

            System.out.println("✅ Login exitoso: " + usuario.getEmail() + " - Rol: " + usuario.getRol());

            JwtResponse response = new JwtResponse(
                    jwt,
                    usuario.getId(),
                    usuario.getEmail(),
                    usuario.getNombres(),
                    usuario.getApellidos(),
                    usuario.getRol().name());

            return ResponseEntity.ok(response);

        } catch (BadCredentialsException e) {
            System.out.println("❌ BadCredentialsException: Credenciales incorrectas para: " + loginRequest.getEmail());
            return ResponseEntity.badRequest().body("Credenciales incorrectas");
        } catch (Exception e) {
            System.out.println("❌ Error en login: " + e.getClass().getSimpleName() + " - " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }

    @GetMapping("/test")
    public String test() {
        return "✅ Spring Security funcionando correctamente - " + System.currentTimeMillis();
    }
}