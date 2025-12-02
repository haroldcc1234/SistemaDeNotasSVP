document.getElementById("loginForm").addEventListener("submit", function(event) {
    event.preventDefault();
    
    const codigo = document.getElementById("correo").value;
    const password = document.getElementById("password").value;
    
    console.log("🔐 Intentando login con código:", codigo);
    
    if (!codigo || !password) {
        showError("Por favor ingresa código y contraseña");
        return;
    }
    
    attemptLogin(codigo, password);
});

function attemptLogin(codigo, password) {
    let email;
    
    // Construir email según el código - Lógica mejorada
    // Se unifica la lógica para que todos los roles usen su código para el email.
    if (codigo.toUpperCase().startsWith('DIR') || codigo.toUpperCase().startsWith('A') || codigo.toUpperCase().startsWith('D')) {
        email = codigo + '@edu.pe';
    } else {
        email = codigo + '@edu.pe';
    }
    
    console.log("📧 Email construido:", email);
    console.log("🔑 Código ingresado:", codigo);
    
    // Resto del código igual...
    const submitBtn = document.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Iniciando sesión...';
    submitBtn.disabled = true;
    
    fetch('/api/auth/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            email: email,
            password: password
        })
    })
    .then(response => {
        console.log("📡 Status de respuesta:", response.status);
        
        if (!response.ok) {
            return response.text().then(errorText => {
                throw new Error(`Error ${response.status}: ${errorText}`);
            });
        }
        return response.json();
    })
    .then(data => {
        console.log("✅ Login exitoso:", data);
        
        // Guardar token y datos de usuario
        localStorage.setItem('token', data.token);
        localStorage.setItem('userRole', data.rol);
        localStorage.setItem('userName', data.nombres + ' ' + data.apellidos);
        localStorage.setItem('userEmail', data.email);
        
        console.log("🔑 Token guardado, redirigiendo a:", data.rol);
        
        // Redirigir según el rol
        setTimeout(() => {
            if (data.rol === 'ALUMNO') {
                window.location.href = 'alumno.html';
            } else if (data.rol === 'DOCENTE') {
                window.location.href = 'docente.html';
            } else if (data.rol === 'DIRECTOR') {
                window.location.href = 'director.html';
            } else {
                showError('Rol no reconocido: ' + data.rol);
            }
        }, 1000);
        
    })
    .catch(error => {
        console.error('❌ Error en login:', error);
        
        let errorMessage = 'Error de conexión';
        if (error.message.includes('401') || error.message.includes('Credenciales')) {
            errorMessage = 'Código o contraseña incorrectos';
        } else if (error.message.includes('403')) {
            errorMessage = 'Acceso denegado';
        } else {
            errorMessage = error.message;
        }
        
        showError(errorMessage);
    })
    .finally(() => {
        // Restaurar botón
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    });
}

function showError(message) {
    const errorElement = document.getElementById('mensajeError');
    errorElement.textContent = message;
    errorElement.classList.remove('hidden');
    
    // Auto-ocultar después de 5 segundos
    setTimeout(() => {
        errorElement.classList.add('hidden');
    }, 5000);
}

// Probar conexión al cargar la página
console.log("✅ login.js cargado - Spring Security activo");

fetch('/api/auth/test')
    .then(response => response.text())
    .then(data => {
        console.log("🧪 Test backend:", data);
    })
    .catch(error => {
        console.error("❌ Test backend falló:", error);
    });