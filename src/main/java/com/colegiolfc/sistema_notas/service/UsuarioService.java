package com.colegiolfc.sistema_notas.service;

import com.colegiolfc.sistema_notas.model.Usuario;
import com.colegiolfc.sistema_notas.repository.UsuarioRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UsuarioService implements UserDetailsService {
    
    private static final Logger logger = LoggerFactory.getLogger(UsuarioService.class);
    
    @Autowired
    private UsuarioRepository usuarioRepository;

    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        logger.info("🔍 === BUSCANDO USUARIO ===");
        logger.info("📌 Búsqueda por: {}", username);
        
        Usuario usuario = null;
        
        // Buscar por email
        usuario = usuarioRepository.findByEmail(username).orElse(null);
        if (usuario != null) {
            logger.info("✅ Encontrado por EMAIL: {}", username);
        } else {
            // Buscar por código
            usuario = usuarioRepository.findByCodigo(username).orElse(null);
            if (usuario != null) {
                logger.info("✅ Encontrado por CÓDIGO: {}", username);
            } else {
                logger.error("❌ Usuario NO encontrado: {}", username);
                throw new UsernameNotFoundException("Usuario no encontrado: " + username);
            }
        }
        
        logger.info("📊 Información del usuario:");
        logger.info("   ID: {}", usuario.getId());
        logger.info("   Código: {}", usuario.getCodigo());
        logger.info("   Email: {}", usuario.getEmail());
        logger.info("   Nombre: {} {}", usuario.getNombres(), usuario.getApellidos());
        logger.info("   Rol: {}", usuario.getRol());
        logger.info("   Activo: {}", usuario.isActivo());
        logger.info("   Authorities: {}", usuario.getAuthorities());
        
        return usuario;
    }
    
    // Método adicional para encontrar usuario por email
    @Transactional(readOnly = true)
    public Usuario findByEmail(String email) {
        logger.info("🔍 Buscando usuario por email: {}", email);
        
        return usuarioRepository.findByEmail(email)
                .orElseThrow(() -> {
                    logger.error("❌ Usuario no encontrado por email: {}", email);
                    return new UsernameNotFoundException("Usuario no encontrado: " + email);
                });
    }
    
    // Método adicional para encontrar usuario por código
    @Transactional(readOnly = true)
    public Usuario findByCodigo(String codigo) {
        logger.info("🔍 Buscando usuario por código: {}", codigo);
        
        return usuarioRepository.findByCodigo(codigo)
                .orElseThrow(() -> {
                    logger.error("❌ Usuario no encontrado por código: {}", codigo);
                    return new UsernameNotFoundException("Usuario no encontrado: " + codigo);
                });
    }
}