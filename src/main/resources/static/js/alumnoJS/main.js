// Configuración inicial y navegación
document.addEventListener("DOMContentLoaded", function() {
    console.log("✅ Panel del Alumno cargado");
    
    // Cargar información del usuario
    cargarInformacionUsuario();
    
    // Mostrar notas por defecto
    mostrarCursosNotas();
    
    // Configurar navegación
    configurarNavegacion();
    
    // Configurar menú de usuario
    setupUsuario();
});

function cargarInformacionUsuario() {
    const nombreUsuario = document.getElementById("nombreUsuario");
    const rolUsuario = document.getElementById("rolUsuario");
    
    if (nombreUsuario) {
        nombreUsuario.textContent = localStorage.getItem('userName') || 'Alumno';
    }
    if (rolUsuario) {
        rolUsuario.textContent = 'Alumno';
    }
}

function configurarNavegacion() {
    const botones = document.querySelectorAll(".nav-btn");
    
    botones.forEach(boton => {
        boton.addEventListener("click", function() {
            // Remover active de todos los botones
            botones.forEach(b => b.classList.remove("active"));
            // Agregar active al botón clickeado
            this.classList.add("active");
            
            const section = this.getAttribute("data-section");
            console.log(`🔍 Cambiando a sección: ${section}`);
            
            if (section === "notas") {
                mostrarCursosNotas();
            } else if (section === "asistencia") {
                mostrarCursosAsistencias();
            }
        });
    });
}

// ========== NOTAS ==========
function mostrarCursosNotas() {
    const contenido = document.getElementById("contenido");
    const token = localStorage.getItem('token');
    
    // Mostrar loading
    contenido.innerHTML = `
        <div class="flex justify-center items-center h-64">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
    `;
    
    fetch('/api/alumno/notas', {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
    .then(response => {
        if (!response.ok) throw new Error('Error al cargar notas');
        return response.json();
    })
    .then(notas => {
        console.log("📊 Notas cargadas:", notas);
        renderizarCursosNotas(notas);
    })
    .catch(error => {
        console.error('❌ Error:', error);
        contenido.innerHTML = `
            <div class="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                <h3 class="text-red-800 font-semibold mb-2">Error al cargar notas</h3>
                <p class="text-red-600">${error.message}</p>
            </div>
        `;
    });
}

function renderizarCursosNotas(notas) {
    const contenido = document.getElementById("contenido");
    
    // Agrupar notas por curso - CORREGIDO para usar las nuevas propiedades del DTO
    const cursosMap = new Map();
    notas.forEach(nota => {
        const cursoKey = nota.cursoNombre; // ✅ Cambiado de nota.cursoSeccion.curso.nombre
        if (!cursosMap.has(cursoKey)) {
            cursosMap.set(cursoKey, {
                curso: { nombre: nota.cursoNombre }, // ✅ Cambiado
                docente: { nombres: nota.docenteNombre.split(' ')[0], apellidos: nota.docenteNombre.split(' ')[1] || '' }, // ✅ Cambiado
                notas: []
            });
        }
        cursosMap.get(cursoKey).notas.push(nota);
    });
    
    const cursos = Array.from(cursosMap.values());
    
    contenido.innerHTML = `
        <section class="vista-cursos">
            <h2 class="titulo-seccion text-3xl font-bold text-blue-700 mb-8 text-center">
                Mis Notas
            </h2>
            
            ${cursos.length === 0 ? `
                <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-8 text-center">
                    <p class="text-yellow-800 text-lg">No tienes notas registradas aún.</p>
                </div>
            ` : `
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    ${cursos.map(curso => `
                        <div class="curso-card bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-shadow duration-300">
                            <div class="p-6">
                                <div class="flex items-center justify-between mb-4">
                                    <h3 class="curso-nombre text-xl font-bold text-gray-800">${curso.curso.nombre}</h3>
                                    <span class="bg-blue-100 text-blue-800 text-sm font-medium px-3 py-1 rounded-full">
                                        ${curso.notas.length} notas
                                    </span>
                                </div>
                                
                                <div class="flex items-center mb-4 text-gray-600">
                                    <i class="ph ph-user-circle text-lg mr-2"></i>
                                    <span class="text-sm">${curso.docente.nombres} ${curso.docente.apellidos}</span>
                                </div>
                                
                                <div class="space-y-2 mb-4">
                                    ${curso.notas.slice(0, 3).map(nota => `
                                        <div class="flex justify-between items-center text-sm">
                                            <span class="text-gray-600">Bimestre ${nota.bimestre}</span>
                                            <span class="font-semibold ${nota.promedio >= 11 ? 'text-green-600' : 'text-red-600'}">
                                                ${nota.promedio ? nota.promedio.toFixed(2) : 'N/A'}
                                            </span>
                                        </div>
                                    `).join('')}
                                </div>
                                
                                <div class="flex space-x-2">
                                    <button onclick="verDetalleNotas('${curso.curso.nombre}')" 
                                            class="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors duration-200 text-sm font-medium">
                                        Ver Detalles
                                    </button>
                                    <button onclick="descargarBoletaPorCurso('${curso.curso.nombre}')" 
                                            class="bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg transition-colors duration-200 text-sm font-medium">
                                        <i class="ph ph-download-simple"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
                
                <div class="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
                    <h3 class="text-blue-800 font-semibold mb-2">📊 Resumen de Notas</h3>
                    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                        <div class="bg-white rounded-lg p-4 border border-blue-100">
                            <div class="text-2xl font-bold text-blue-600">${notas.length}</div>
                            <div class="text-sm text-blue-800">Total Notas</div>
                        </div>
                        <div class="bg-white rounded-lg p-4 border border-blue-100">
                            <div class="text-2xl font-bold text-green-600">
                                ${notas.filter(n => n.promedio >= 11).length}
                            </div>
                            <div class="text-sm text-green-800">Aprobados</div>
                        </div>
                        <div class="bg-white rounded-lg p-4 border border-blue-100">
                            <div class="text-2xl font-bold text-red-600">
                                ${notas.filter(n => n.promedio < 11).length}
                            </div>
                            <div class="text-sm text-red-800">Desaprobados</div>
                        </div>
                        <div class="bg-white rounded-lg p-4 border border-blue-100">
                            <div class="text-2xl font-bold text-purple-600">
                                ${(notas.reduce((sum, n) => sum + (n.promedio || 0), 0) / notas.length).toFixed(2)}
                            </div>
                            <div class="text-sm text-purple-800">Promedio</div>
                        </div>
                    </div>
                </div>
            `}
        </section>
    `;
}

function verDetalleNotas(nombreCurso) {
    const contenido = document.getElementById("contenido");
    const token = localStorage.getItem('token');
    
    contenido.innerHTML = `
        <section class="vista-detalle-notas">
            <button onclick="mostrarCursosNotas()" 
                    class="mb-6 flex items-center text-blue-600 hover:text-blue-800 font-medium transition-colors duration-200">
                <i class="ph ph-arrow-left mr-2 text-lg"></i> Volver a Mis Notas
            </button>
            
            <h2 class="text-2xl font-bold text-gray-800 mb-2">${nombreCurso}</h2>
            <p class="text-gray-600 mb-6">Detalle de notas por bimestre</p>
            
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                ${[1, 2, 3, 4].map(bimestre => `
                    <div class="bimestre-card bg-white rounded-xl shadow-md border border-gray-200 p-6 text-center hover:shadow-lg transition-shadow duration-300 cursor-pointer"
                         onclick="verNotasBimestre(${bimestre}, '${nombreCurso}')">
                        <div class="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <i class="ph ph-book-open text-2xl text-blue-600"></i>
                        </div>
                        <h3 class="font-semibold text-gray-800 mb-2">Bimestre ${bimestre}</h3>
                        <p class="text-sm text-gray-600">Ver notas detalladas</p>
                    </div>
                `).join('')}
            </div>
            
            <div class="mt-8">
                <button onclick="descargarBoletaCompleta()" 
                        class="bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200 flex items-center">
                    <i class="ph ph-file-pdf mr-2 text-lg"></i>
                    Descargar Boleta Completa (PDF)
                </button>
            </div>
        </section>
    `;
}

function verNotasBimestre(bimestre, nombreCurso) {
    const contenido = document.getElementById("contenido");
    const token = localStorage.getItem('token');
    
    fetch(`/api/alumno/notas/bimestre/${bimestre}`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
    .then(response => {
        if (!response.ok) throw new Error('Error al cargar notas del bimestre');
        return response.json();
    })
    .then(notas => {
        // ✅ CORREGIDO: Usar cursoNombre en lugar de cursoSeccion.curso.nombre
        const notasCurso = notas.filter(nota => nota.cursoNombre === nombreCurso);
        renderizarNotasBimestre(notasCurso, bimestre, nombreCurso);
    })
    .catch(error => {
        console.error('❌ Error:', error);
        contenido.innerHTML = `
            <div class="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                <h3 class="text-red-800 font-semibold mb-2">Error al cargar notas</h3>
                <p class="text-red-600">${error.message}</p>
            </div>
        `;
    });
}

function renderizarNotasBimestre(notas, bimestre, nombreCurso) {
    const contenido = document.getElementById("contenido");
    const nota = notas[0]; // Asumiendo una nota por curso por bimestre
    
    contenido.innerHTML = `
        <section class="vista-detalle-bimestre">
            <button onclick="verDetalleNotas('${nombreCurso}')" 
                    class="mb-6 flex items-center text-blue-600 hover:text-blue-800 font-medium transition-colors duration-200">
                <i class="ph ph-arrow-left mr-2 text-lg"></i> Volver a ${nombreCurso}
            </button>
            
            <h2 class="text-2xl font-bold text-gray-800 mb-2">${nombreCurso}</h2>
            <h3 class="text-lg text-gray-600 mb-6">Bimestre ${bimestre}</h3>
            
            ${nota ? `
                <div class="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                    <div class="bg-gradient-to-r from-blue-600 to-blue-800 p-6 text-white">
                        <h4 class="text-xl font-bold">Detalle de Competencias</h4>
                        <p class="text-blue-100">Evaluación según estándares educativos</p>
                    </div>
                    
                    <div class="p-6">
                        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                            <div class="competencia-card bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                                <h5 class="font-semibold text-blue-800 mb-2">Competencia 1</h5>
                                <div class="text-3xl font-bold ${nota.competencia1 >= 11 ? 'text-green-600' : 'text-red-600'}">
                                    ${nota.competencia1 ? nota.competencia1.toFixed(2) : 'N/A'}
                                </div>
                                <p class="text-sm text-blue-600 mt-2">Resolución de problemas</p>
                            </div>
                            
                            <div class="competencia-card bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                                <h5 class="font-semibold text-green-800 mb-2">Competencia 2</h5>
                                <div class="text-3xl font-bold ${nota.competencia2 >= 11 ? 'text-green-600' : 'text-red-600'}">
                                    ${nota.competencia2 ? nota.competencia2.toFixed(2) : 'N/A'}
                                </div>
                                <p class="text-sm text-green-600 mt-2">Comunicación matemática</p>
                            </div>
                            
                            <div class="competencia-card bg-purple-50 border border-purple-200 rounded-lg p-4 text-center">
                                <h5 class="font-semibold text-purple-800 mb-2">Competencia 3</h5>
                                <div class="text-3xl font-bold ${nota.competencia3 >= 11 ? 'text-green-600' : 'text-red-600'}">
                                    ${nota.competencia3 ? nota.competencia3.toFixed(2) : 'N/A'}
                                </div>
                                <p class="text-sm text-purple-600 mt-2">Razonamiento y demostración</p>
                            </div>
                        </div>
                        
                        <div class="bg-gray-50 border border-gray-200 rounded-lg p-4">
                            <div class="flex justify-between items-center">
                                <div>
                                    <h5 class="font-semibold text-gray-800">Promedio Final</h5>
                                    <p class="text-sm text-gray-600">Promedio de las tres competencias</p>
                                </div>
                                <div class="text-3xl font-bold ${nota.promedio >= 11 ? 'text-green-600' : 'text-red-600'}">
                                    ${nota.promedio ? nota.promedio.toFixed(2) : 'N/A'}
                                </div>
                            </div>
                        </div>
                        
                        <div class="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                            <h5 class="font-semibold text-yellow-800 mb-2">📝 Observaciones</h5>
                            <p class="text-yellow-700 text-sm">
                                ${nota.promedio >= 11 ? 
                                    '✅ Excelente rendimiento. Continúa con el buen trabajo.' : 
                                    '📚 Necesita reforzar los conocimientos. Recomendado para recuperación.'}
                            </p>
                        </div>
                    </div>
                </div>
            ` : `
                <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-8 text-center">
                    <i class="ph ph-warning-circle text-4xl text-yellow-600 mb-4"></i>
                    <h3 class="text-yellow-800 font-semibold mb-2">No hay notas registradas</h3>
                    <p class="text-yellow-600">No se encontraron notas para ${nombreCurso} en el bimestre ${bimestre}.</p>
                </div>
            `}
        </section>
    `;
}

function descargarBoletaCompleta() {
    const token = localStorage.getItem('token');
    
    // Descargar boleta del primer bimestre como ejemplo
    window.open(`/api/alumno/boleta/bimestre/1/pdf?token=${token}`, '_blank');
}

function descargarBoletaPorCurso(nombreCurso) {
    const token = localStorage.getItem('token');
    // Por simplicidad, descargamos boleta del bimestre 1
    window.open(`/api/alumno/boleta/bimestre/1/pdf?token=${token}`, '_blank');
}

// ========== ASISTENCIAS ==========
function mostrarCursosAsistencias() {
    const contenido = document.getElementById("contenido");
    const token = localStorage.getItem('token');
    
    contenido.innerHTML = `
        <div class="flex justify-center items-center h-64">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
        </div>
    `;
    
    fetch('/api/alumno/asistencias', {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
    .then(response => {
        if (!response.ok) throw new Error('Error al cargar asistencias');
        return response.json();
    })
    .then(asistencias => {
        console.log("📅 Asistencias cargadas:", asistencias);
        renderizarCursosAsistencias(asistencias);
    })
    .catch(error => {
        console.error('❌ Error:', error);
        contenido.innerHTML = `
            <div class="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                <h3 class="text-red-800 font-semibold mb-2">Error al cargar asistencias</h3>
                <p class="text-red-600">${error.message}</p>
            </div>
        `;
    });
}

function renderizarCursosAsistencias(asistencias) {
    const contenido = document.getElementById("contenido");
    
    console.log("📊 Asistencias recibidas:", asistencias); // Para debug
    
    // Agrupar asistencias por curso - CORREGIDO
    const cursosMap = new Map();
    asistencias.forEach(asistencia => {
        // ✅ CORREGIDO: Usar cursoNombre en lugar de cursoSeccion.curso.nombre
        const cursoKey = asistencia.cursoNombre;
        
        if (!cursosMap.has(cursoKey)) {
            cursosMap.set(cursoKey, {
                curso: { 
                    nombre: asistencia.cursoNombre 
                },
                docente: { 
                    nombre: asistencia.docenteNombre || 'Docente no asignado'
                },
                asistencias: []
            });
        }
        cursosMap.get(cursoKey).asistencias.push(asistencia);
    });
    
    const cursos = Array.from(cursosMap.values());
    
    console.log("📊 Cursos agrupados:", cursos); // Para debug
    
    contenido.innerHTML = `
        <section class="vista-asistencias">
            <h2 class="titulo-seccion text-3xl font-bold text-green-700 mb-8 text-center">
                Mis Asistencias
            </h2>
            
            ${cursos.length === 0 ? `
                <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-8 text-center">
                    <i class="ph ph-calendar-blank text-4xl text-yellow-600 mb-4"></i>
                    <p class="text-yellow-800 text-lg">No tienes asistencias registradas aún.</p>
                </div>
            ` : `
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    ${cursos.map(curso => {
                        const totalAsistencias = curso.asistencias.length;
                        const presentes = curso.asistencias.filter(a => 
                            a.estado === 'PRESENTE' || a.estado === 'JUSTIFICADO'
                        ).length;
                        const porcentaje = totalAsistencias > 0 ? (presentes / totalAsistencias * 100) : 0;
                        
                        return `
                            <div class="curso-card bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-shadow duration-300">
                                <div class="p-6">
                                    <div class="flex items-center justify-between mb-4">
                                        <h3 class="curso-nombre text-xl font-bold text-gray-800">${curso.curso.nombre}</h3>
                                        <span class="bg-green-100 text-green-800 text-sm font-medium px-3 py-1 rounded-full">
                                            ${porcentaje.toFixed(1)}%
                                        </span>
                                    </div>
                                    
                                    <div class="flex items-center mb-4 text-gray-600">
                                        <i class="ph ph-user-circle text-lg mr-2"></i>
                                        <span class="text-sm">${curso.docente.nombre}</span>
                                    </div>
                                    
                                    <div class="space-y-3 mb-4">
                                        <div class="flex justify-between items-center">
                                            <span class="text-gray-600">Presente/Justificado:</span>
                                            <span class="font-semibold text-green-600">${presentes}</span>
                                        </div>
                                        <div class="flex justify-between items-center">
                                            <span class="text-gray-600">Ausente/Tardanza:</span>
                                            <span class="font-semibold text-red-600">${totalAsistencias - presentes}</span>
                                        </div>
                                        <div class="flex justify-between items-center">
                                            <span class="text-gray-600">Total:</span>
                                            <span class="font-semibold text-blue-600">${totalAsistencias}</span>
                                        </div>
                                    </div>
                                    
                                    <!-- Barra de progreso -->
                                    <div class="w-full bg-gray-200 rounded-full h-2 mb-4">
                                        <div class="bg-green-600 h-2 rounded-full" style="width: ${porcentaje}%"></div>
                                    </div>
                                    
                                    <button onclick="verDetalleAsistencias('${curso.curso.nombre}')" 
                                            class="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg transition-colors duration-200 text-sm font-medium">
                                        Ver Detalles
                                    </button>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
                
                <div class="mt-8 bg-green-50 border border-green-200 rounded-lg p-6">
                    <h3 class="text-green-800 font-semibold mb-4">📈 Resumen General de Asistencias</h3>
                    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                        <div class="bg-white rounded-lg p-4 border border-green-100">
                            <div class="text-2xl font-bold text-green-600">${asistencias.length}</div>
                            <div class="text-sm text-green-800">Total Registros</div>
                        </div>
                        <div class="bg-white rounded-lg p-4 border border-green-100">
                            <div class="text-2xl font-bold text-blue-600">
                                ${asistencias.filter(a => a.estado === 'PRESENTE').length}
                            </div>
                            <div class="text-sm text-blue-800">Presente</div>
                        </div>
                        <div class="bg-white rounded-lg p-4 border border-green-100">
                            <div class="text-2xl font-bold text-red-600">
                                ${asistencias.filter(a => a.estado === 'AUSENTE').length}
                            </div>
                            <div class="text-sm text-red-800">Ausente</div>
                        </div>
                        <div class="bg-white rounded-lg p-4 border border-green-100">
                            <div class="text-2xl font-bold text-yellow-600">
                                ${asistencias.filter(a => a.estado === 'TARDANZA').length}
                            </div>
                            <div class="text-sm text-yellow-800">Tardanza</div>
                        </div>
                    </div>
                </div>
            `}
        </section>
    `;
}

function verDetalleAsistencias(nombreCurso) {
    const contenido = document.getElementById("contenido");
    const token = localStorage.getItem('token');
    
    contenido.innerHTML = `
        <section class="vista-detalle-asistencias">
            <button onclick="mostrarCursosAsistencias()" 
                    class="mb-6 flex items-center text-green-600 hover:text-green-800 font-medium transition-colors duration-200">
                <i class="ph ph-arrow-left mr-2 text-lg"></i> Volver a Mis Asistencias
            </button>
            
            <h2 class="text-2xl font-bold text-gray-800 mb-2">${nombreCurso}</h2>
            <p class="text-gray-600 mb-6">Detalle de asistencias por bimestre</p>
            
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                ${[1, 2, 3, 4].map(bimestre => `
                    <div class="bimestre-card bg-white rounded-xl shadow-md border border-gray-200 p-6 text-center hover:shadow-lg transition-shadow duration-300 cursor-pointer"
                         onclick="verAsistenciasBimestre(${bimestre}, '${nombreCurso}')">
                        <div class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <i class="ph ph-calendar-check text-2xl text-green-600"></i>
                        </div>
                        <h3 class="font-semibold text-gray-800 mb-2">Bimestre ${bimestre}</h3>
                        <p class="text-sm text-gray-600">Ver asistencias</p>
                    </div>
                `).join('')}
            </div>
        </section>
    `;
}

function verAsistenciasBimestre(bimestre, nombreCurso) {
    const contenido = document.getElementById("contenido");
    const token = localStorage.getItem('token');
    
    fetch(`/api/alumno/asistencias/bimestre/${bimestre}`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
    .then(response => {
        if (!response.ok) throw new Error('Error al cargar asistencias del bimestre');
        return response.json();
    })
    .then(asistencias => {
        console.log("📅 Asistencias del bimestre:", asistencias); // Debug
        // ✅ CORREGIDO: Usar cursoNombre en lugar de cursoSeccion.curso.nombre
        const asistenciasCurso = asistencias.filter(asistencia => 
            asistencia.cursoNombre === nombreCurso
        );
        renderizarAsistenciasBimestre(asistenciasCurso, bimestre, nombreCurso);
    })
    .catch(error => {
        console.error('❌ Error:', error);
        contenido.innerHTML = `
            <div class="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                <h3 class="text-red-800 font-semibold mb-2">Error al cargar asistencias</h3>
                <p class="text-red-600">${error.message}</p>
            </div>
        `;
    });
}
// Función auxiliar para obtener colores según el estado
function getEstadoColor(estado) {
    const estados = {
        'PRESENTE': 'text-green-600 bg-green-50',
        'AUSENTE': 'text-red-600 bg-red-50',
        'TARDANZA': 'text-yellow-600 bg-yellow-50',
        'JUSTIFICADO': 'text-blue-600 bg-blue-50'
    };
    return estados[estado] || 'text-gray-600 bg-gray-50';
}

// Función para mostrar nombre legible del estado
function getEstadoDisplay(estado) {
    const estados = {
        'PRESENTE': 'Presente',
        'AUSENTE': 'Ausente',
        'TARDANZA': 'Tardanza', 
        'JUSTIFICADO': 'Justificado'
    };
    return estados[estado] || estado;
}
function renderizarAsistenciasBimestre(asistencias, bimestre, nombreCurso) {
    const contenido = document.getElementById("contenido");
    
    const total = asistencias.length;
    const presentes = asistencias.filter(a => a.estado === 'PRESENTE').length;
    const ausentes = asistencias.filter(a => a.estado === 'AUSENTE').length;
    const tardanzas = asistencias.filter(a => a.estado === 'TARDANZA').length;
    const justificados = asistencias.filter(a => a.estado === 'JUSTIFICADO').length;
    const porcentaje = total > 0 ? (presentes / total * 100) : 0;
    
    contenido.innerHTML = `
        <section class="vista-detalle-bimestre-asistencias">
            <button onclick="verDetalleAsistencias('${nombreCurso}')" 
                    class="mb-6 flex items-center text-green-600 hover:text-green-800 font-medium transition-colors duration-200">
                <i class="ph ph-arrow-left mr-2 text-lg"></i> Volver a ${nombreCurso}
            </button>
            
            <h2 class="text-2xl font-bold text-gray-800 mb-2">${nombreCurso}</h2>
            <h3 class="text-lg text-gray-600 mb-6">Bimestre ${bimestre}</h3>
            
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                <!-- Estadísticas -->
                <div class="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                    <h4 class="text-lg font-bold text-gray-800 mb-4">📊 Estadísticas</h4>
                    <div class="space-y-3">
                        <div class="flex justify-between items-center">
                            <span class="text-gray-600">Porcentaje de Asistencia:</span>
                            <span class="font-bold ${porcentaje >= 80 ? 'text-green-600' : 'text-red-600'}">
                                ${porcentaje.toFixed(1)}%
                            </span>
                        </div>
                        <div class="flex justify-between items-center">
                            <span class="text-gray-600">Días Presente:</span>
                            <span class="font-bold text-green-600">${presentes}</span>
                        </div>
                        <div class="flex justify-between items-center">
                            <span class="text-gray-600">Días Ausente:</span>
                            <span class="font-bold text-red-600">${ausentes}</span>
                        </div>
                        <div class="flex justify-between items-center">
                            <span class="text-gray-600">Tardanzas:</span>
                            <span class="font-bold text-yellow-600">${tardanzas}</span>
                        </div>
                        <div class="flex justify-between items-center">
                            <span class="text-gray-600">Justificados:</span>
                            <span class="font-bold text-blue-600">${justificados}</span>
                        </div>
                        <div class="flex justify-between items-center border-t border-gray-200 pt-3">
                            <span class="text-gray-800 font-semibold">Total:</span>
                            <span class="font-bold text-gray-800">${total}</span>
                        </div>
                    </div>
                </div>
                
                <!-- Gráfico de dona -->
                <div class="bg-white rounded-xl shadow-lg border border-gray-200 p-6 lg:col-span-2">
                    <h4 class="text-lg font-bold text-gray-800 mb-4">📈 Distribución de Asistencias</h4>
                    <div class="flex items-center justify-center h-48">
                        <div class="relative w-40 h-40">
                            <!-- Círculo de fondo -->
                            <div class="absolute inset-0 rounded-full border-8 border-gray-200"></div>
                            <!-- Segmento de presentes -->
                            <div class="absolute inset-0 rounded-full border-8 border-green-500" 
                                 style="clip-path: polygon(50% 50%, 50% 0%, ${50 + 50 * Math.cos(2 * Math.PI * presentes/total)}% ${50 + 50 * Math.sin(2 * Math.PI * presentes/total)}%)">
                            </div>
                            <!-- Leyenda -->
                            <div class="absolute inset-0 flex items-center justify-center">
                                <div class="text-center">
                                    <div class="text-2xl font-bold text-gray-800">${porcentaje.toFixed(0)}%</div>
                                    <div class="text-xs text-gray-600">Asistencia</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="grid grid-cols-2 gap-2 mt-4 text-xs">
                        <div class="flex items-center">
                            <div class="w-3 h-3 bg-green-500 rounded mr-2"></div>
                            <span>Presente (${presentes})</span>
                        </div>
                        <div class="flex items-center">
                            <div class="w-3 h-3 bg-red-500 rounded mr-2"></div>
                            <span>Ausente (${ausentes})</span>
                        </div>
                        <div class="flex items-center">
                            <div class="w-3 h-3 bg-yellow-500 rounded mr-2"></div>
                            <span>Tardanza (${tardanzas})</span>
                        </div>
                        <div class="flex items-center">
                            <div class="w-3 h-3 bg-blue-500 rounded mr-2"></div>
                            <span>Justificado (${justificados})</span>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Lista de asistencias -->
            <div class="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                <div class="bg-gradient-to-r from-green-600 to-green-800 p-6 text-white">
                    <h4 class="text-xl font-bold">Registro Detallado</h4>
                    <p class="text-green-100">Lista completa de asistencias del bimestre</p>
                </div>
                
                <div class="p-6">
                    ${asistencias.length === 0 ? `
                        <div class="text-center py-8 text-gray-500">
                            <i class="ph ph-calendar-x text-4xl mb-4"></i>
                            <p>No hay asistencias registradas para este bimestre.</p>
                        </div>
                    ` : `
                        <div class="overflow-x-auto">
                            <table class="w-full">
                                <thead>
                                    <tr class="bg-gray-50 border-b border-gray-200">
                                        <th class="py-3 px-4 text-left text-gray-700 font-semibold">Fecha</th>
                                        <th class="py-3 px-4 text-left text-gray-700 font-semibold">Estado</th>
                                        <th class="py-3 px-4 text-left text-gray-700 font-semibold">Curso</th>
                                        <th class="py-3 px-4 text-left text-gray-700 font-semibold">Docente</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${asistencias.map(asistencia => {
                                        const estadoColor = {
                                            'PRESENTE': 'text-green-600 bg-green-50',
                                            'AUSENTE': 'text-red-600 bg-red-50', 
                                            'TARDANZA': 'text-yellow-600 bg-yellow-50',
                                            'JUSTIFICADO': 'text-blue-600 bg-blue-50'
                                        }[asistencia.estado] || 'text-gray-600 bg-gray-50';
                                        
                                        return `
                                            <tr class="border-b border-gray-100 hover:bg-gray-50">
                                                <td class="py-3 px-4 text-gray-700">
                                                    ${new Date(asistencia.fecha).toLocaleDateString('es-PE')}
                                                </td>
                                                <td class="py-3 px-4">
                                                    <span class="inline-block px-3 py-1 rounded-full text-sm font-medium ${estadoColor}">
                                                        ${asistencia.estado}
                                                    </span>
                                                </td>
                                                <td class="py-3 px-4 text-gray-700">${asistencia.cursoNombre}</td>
                                                <td class="py-3 px-4 text-gray-700">${asistencia.docenteNombre}</td>
                                                <td class="py-3 px-4 text-gray-700">
                                                    ${asistencia.docente.nombres} ${asistencia.docente.apellidos}
                                                </td>
                                            </tr>
                                        `;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                    `}
                </div>
            </div>
        </section>
    `;
}

// ========== CONFIGURACIÓN DE USUARIO ==========
function setupUsuario() {
    const userMenuBtn = document.getElementById("userMenuBtn");
    const userDropdown = document.getElementById("userDropdown");
    const logoutBtn = document.getElementById("logoutBtn");

    if (userMenuBtn && userDropdown) {
        userMenuBtn.addEventListener("click", function(e) {
            e.stopPropagation(); // Prevenir que el evento se propague al 'window'
            userDropdown.classList.toggle("hidden");
        });
    }
    
    // Cerrar el dropdown si se hace clic en cualquier otro lugar de la página
    window.addEventListener("click", function(e) {
        if (userDropdown && !userDropdown.classList.contains('hidden')) {
            if (!userMenuBtn.contains(e.target)) {
                userDropdown.classList.add("hidden");
            }
        }
    });

    if (logoutBtn) {
        logoutBtn.addEventListener("click", function() {
            localStorage.removeItem('token');
            localStorage.removeItem('userRole');
            localStorage.removeItem('userName');
            localStorage.removeItem('userEmail');
            window.location.href = '/index.html';
        });
    }
}