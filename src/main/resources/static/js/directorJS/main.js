// ========== CONFIGURACIÓN INICIAL Y NAVEGACIÓN ==========
document.addEventListener("DOMContentLoaded", function() {
    console.log("✅ Panel del Director cargado");
    
    // Verificar autenticación y rol
    const token = localStorage.getItem('token');
    const userRole = localStorage.getItem('userRole');
    
    if (!token || userRole !== 'DIRECTOR') {
        window.location.href = 'login.html';
        return;
    }
    
    // Cargar información del usuario
    cargarInformacionUsuario();
    
    // Mostrar dashboard por defecto
    mostrarDashboard();
    
    // Configurar navegación
    configurarNavegacion();
    
    // Configurar menú de usuario
    setupUsuario();
});

function cargarInformacionUsuario() {
    const nombreUsuario = document.getElementById("nombreUsuario");
    const rolUsuario = document.getElementById("rolUsuario");
    
    if (nombreUsuario) {
        nombreUsuario.textContent = localStorage.getItem('userName') || 'Director';
    }
    if (rolUsuario) {
        rolUsuario.textContent = 'Director';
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
            
            switch(section) {
                case "dashboard":
                    mostrarDashboard();
                    break;
                case "docentes":
                    gestionarDocentes();
                    break;
                case "estudiantes":
                    gestionarEstudiantes();
                    break;
                case "secciones":
                    gestionarSecciones();
                    break;
                case "cursos":
                    gestionarCursos();
                    break;
                case "reportes":
                    generarReportes();
                    break;
                case "asistencias":
                    gestionarAsistencias(); // Cambiado de verReporteAsistencias
                    break;
                case "notas":
                    gestionarNotas(); // Cambiado de verReporteNotas
                    break;
                default:
                    mostrarDashboard();
            }
        });
    });
}

// ========== DASHBOARD PRINCIPAL ==========
function mostrarDashboard() {
    const contenido = document.getElementById("contenido");
    
    contenido.innerHTML = `
        <section class="vista-dashboard">
            <div class="mb-8">
                <h1 class="text-3xl font-bold text-gray-800">Dashboard del Director</h1>
                <p class="text-gray-600">Resumen general de la institución educativa</p>
            </div>
            
            <!-- Tarjetas de estadísticas -->
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8" id="estadisticas-cards">
                <div class="animate-pulse bg-gray-200 rounded-xl h-32"></div>
                <div class="animate-pulse bg-gray-200 rounded-xl h-32"></div>
                <div class="animate-pulse bg-gray-200 rounded-xl h-32"></div>
                <div class="animate-pulse bg-gray-200 rounded-xl h-32"></div>
            </div>
            
            <!-- Gráficos y métricas -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                <div class="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                    <h3 class="text-xl font-bold text-gray-800 mb-4">📊 Rendimiento Académico</h3>
                    <div id="metricas-rendimiento" class="animate-pulse bg-gray-200 h-48 rounded"></div>
                </div>
                
                <div class="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                    <h3 class="text-xl font-bold text-gray-800 mb-4">📅 Asistencia General</h3>
                    <div id="metricas-asistencia" class="animate-pulse bg-gray-200 h-48 rounded"></div>
                </div>
            </div>
            
            <!-- Alertas y notificaciones -->
            <div class="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
                <h3 class="text-xl font-bold text-gray-800 mb-4">⚠️ Alertas Recientes</h3>
                <div id="alertas-contenedor" class="animate-pulse space-y-3">
                    <div class="bg-gray-200 h-16 rounded"></div>
                    <div class="bg-gray-200 h-16 rounded"></div>
                </div>
            </div>
        </section>
    `;
    
    // Cargar datos reales
    cargarEstadisticasGlobales();
}

function cargarEstadisticasGlobales() {
    const token = getToken();
    
    fetch('/api/director/estadisticas', {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
    .then(response => {
        if (!response.ok) throw new Error('Error al cargar estadísticas');
        return response.json();
    })
    .then(estadisticas => {
        renderizarEstadisticas(estadisticas);
        renderizarMetricasRendimiento(estadisticas.rendimiento);
        renderizarMetricasAsistencia(estadisticas.asistencia);
        renderizarAlertas(estadisticas.alertas);
    })
    .catch(error => {
        console.error('❌ Error:', error);
        mostrarNotificacion('Error al cargar estadísticas', 'error');
    });
}

function renderizarEstadisticas(estadisticas) {
    const container = document.getElementById('estadisticas-cards');
    
    container.innerHTML = `
        <div class="bg-white rounded-xl shadow-lg border border-gray-200 p-6 text-center hover:shadow-xl transition-all duration-300">
            <div class="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <i class="ph ph-student text-2xl text-blue-600"></i>
            </div>
            <div class="text-2xl font-bold text-gray-800 mb-1">${estadisticas.totalEstudiantes}</div>
            <div class="text-sm text-gray-600">Total Estudiantes</div>
        </div>
        
        <div class="bg-white rounded-xl shadow-lg border border-gray-200 p-6 text-center hover:shadow-xl transition-all duration-300">
            <div class="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <i class="ph ph-chalkboard-teacher text-2xl text-green-600"></i>
            </div>
            <div class="text-2xl font-bold text-gray-800 mb-1">${estadisticas.totalDocentes}</div>
            <div class="text-sm text-gray-600">Total Docentes</div>
        </div>
        
        <div class="bg-white rounded-xl shadow-lg border border-gray-200 p-6 text-center hover:shadow-xl transition-all duration-300">
            <div class="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <i class="ph ph-users text-2xl text-purple-600"></i>
            </div>
            <div class="text-2xl font-bold text-gray-800 mb-1">${estadisticas.totalSecciones}</div>
            <div class="text-sm text-gray-600">Secciones</div>
        </div>
        
        <div class="bg-white rounded-xl shadow-lg border border-gray-200 p-6 text-center hover:shadow-xl transition-all duration-300">
            <div class="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <i class="ph ph-trend-up text-2xl text-orange-600"></i>
            </div>
            <div class="text-2xl font-bold text-gray-800 mb-1">${estadisticas.promedioInstitucional?.toFixed(1) || '0.0'}</div>
            <div class="text-sm text-gray-600">Promedio Institucional</div>
        </div>
    `;
}

function renderizarMetricasRendimiento(rendimiento) {
    const container = document.getElementById('metricas-rendimiento');
    
    container.innerHTML = `
        <div class="space-y-4">
            <div class="flex items-center justify-between">
                <span class="text-gray-700">Aprobados</span>
                <span class="font-semibold text-green-600">${rendimiento.aprobados || 0}%</span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-3">
                <div class="bg-green-500 h-3 rounded-full" style="width: ${rendimiento.aprobados || 0}%"></div>
            </div>
            
            <div class="flex items-center justify-between">
                <span class="text-gray-700">Desaprobados</span>
                <span class="font-semibold text-red-600">${rendimiento.desaprobados || 0}%</span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-3">
                <div class="bg-red-500 h-3 rounded-full" style="width: ${rendimiento.desaprobados || 0}%"></div>
            </div>
            
            <div class="grid grid-cols-2 gap-4 mt-4">
                <div class="text-center p-3 bg-blue-50 rounded-lg">
                    <div class="text-lg font-bold text-blue-700">${Math.round(rendimiento.aprobados || 0)}%</div>
                    <div class="text-sm text-blue-600">Tasa de Aprobación</div>
                </div>
                <div class="text-center p-3 bg-green-50 rounded-lg">
                    <div class="text-lg font-bold text-green-700">${rendimiento.totalEstudiantesEvaluados || 0}</div>
                    <div class="text-sm text-green-600">Estudiantes Evaluados</div>
                </div>
            </div>
        </div>
    `;
}

function renderizarMetricasAsistencia(asistencia) {
    const container = document.getElementById('metricas-asistencia');
    
    container.innerHTML = `
        <div class="text-center mb-4">
            <div class="text-3xl font-bold ${(asistencia.promedio || 0) >= 90 ? 'text-green-600' : (asistencia.promedio || 0) >= 80 ? 'text-yellow-600' : 'text-red-600'}">
                ${asistencia.promedio || 0}%
            </div>
            <div class="text-sm text-gray-600">Asistencia Promedio</div>
        </div>
        
        <div class="w-full bg-gray-200 rounded-full h-4 mb-2">
            <div class="h-4 rounded-full ${(asistencia.promedio || 0) >= 90 ? 'bg-green-500' : (asistencia.promedio || 0) >= 80 ? 'bg-yellow-500' : 'bg-red-500'}" 
                 style="width: ${asistencia.promedio || 0}%"></div>
        </div>
        
        <div class="flex justify-between text-sm text-gray-600 mb-4">
            <span>0%</span>
            <span>50%</span>
            <span>100%</span>
        </div>
        
        <div class="grid grid-cols-2 gap-4 text-center">
            <div class="p-2 bg-green-50 rounded-lg">
                <div class="font-bold text-green-700">${asistencia.totalPresentes || 0}</div>
                <div class="text-xs text-green-600">Presentes</div>
            </div>
            <div class="p-2 bg-blue-50 rounded-lg">
                <div class="font-bold text-blue-700">${asistencia.totalRegistros || 0}</div>
                <div class="text-xs text-blue-600">Total Registros</div>
            </div>
        </div>
    `;
}

function renderizarAlertas(alertas) {
    const container = document.getElementById('alertas-contenedor');
    
    if (!alertas || alertas.length === 0) {
        container.innerHTML = `
            <div class="text-center py-4 text-gray-500">
                <i class="ph ph-check-circle text-2xl mb-2"></i>
                <p>No hay alertas recientes</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = alertas.map(alerta => `
        <div class="flex items-start p-4 border-l-4 ${getAlertaBorderColor(alerta.tipo)} bg-white rounded-lg shadow-sm">
            <i class="ph ph-${getAlertaIcono(alerta.tipo)} text-lg ${getAlertaTextColor(alerta.tipo)} mr-3 mt-0.5"></i>
            <div class="flex-1">
                <p class="text-gray-800">${alerta.mensaje}</p>
                <p class="text-sm text-gray-500 mt-1">${new Date(alerta.fecha).toLocaleDateString('es-PE')}</p>
            </div>
        </div>
    `).join('');
}

// ========== GESTIÓN COMPLETA DE DOCENTES ==========
function gestionarDocentes() {
    const contenido = document.getElementById("contenido");
    const token = getToken();
    
    contenido.innerHTML = `
        <div class="flex justify-center items-center h-64">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <span class="ml-3 text-gray-600">Cargando docentes...</span>
        </div>
    `;
    
    fetch('/api/director/docentes', {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
    .then(response => {
        if (!response.ok) throw new Error('Error al cargar docentes');
        return response.json();
    })
    .then(docentes => {
        renderizarGestionDocentes(docentes);
    })
    .catch(error => {
        console.error('❌ Error:', error);
        mostrarNotificacion('Error al cargar docentes: ' + error.message, 'error');
        contenido.innerHTML = `
            <div class="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                <h3 class="text-red-800 font-semibold mb-2">Error al cargar docentes</h3>
                <p class="text-red-600">${error.message}</p>
            </div>
        `;
    });
}

function renderizarGestionDocentes(docentes) {
    const contenido = document.getElementById("contenido");
    
    contenido.innerHTML = `
        <section class="vista-docentes">
            <div class="flex justify-between items-center mb-6">
                <div>
                    <h2 class="text-2xl font-bold text-gray-800">Gestión de Docentes</h2>
                    <p class="text-gray-600">Administra el personal docente de la institución</p>
                </div>
                <button onclick="mostrarModalNuevoDocente()" 
                        class="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 flex items-center">
                    <i class="ph ph-plus-circle mr-2"></i>
                    Nuevo Docente
                </button>
            </div>
            
            <!-- Estadísticas rápidas -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div class="bg-white rounded-lg p-4 border border-blue-200">
                    <div class="text-2xl font-bold text-blue-600">${docentes.length}</div>
                    <div class="text-sm text-blue-800">Total Docentes</div>
                </div>
                <div class="bg-white rounded-lg p-4 border border-green-200">
                    <div class="text-2xl font-bold text-green-600">${docentes.filter(d => d.cursosAsignados && d.cursosAsignados.length > 0).length}</div>
                    <div class="text-sm text-green-800">Con Cursos Asignados</div>
                </div>
                <div class="bg-white rounded-lg p-4 border border-purple-200">
                    <div class="text-2xl font-bold text-purple-600">${new Set(docentes.flatMap(d => d.cursosAsignados || [])).size}</div>
                    <div class="text-sm text-purple-800">Cursos Diferentes</div>
                </div>
            </div>
            
            <!-- Tabla de docentes -->
            <div class="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                <div class="bg-gradient-to-r from-blue-600 to-blue-800 p-6 text-white">
                    <h3 class="text-xl font-bold">Lista de Docentes</h3>
                    <p class="text-blue-100">Personal docente activo en la institución</p>
                </div>
                
                <div class="p-6">
                    ${docentes.length === 0 ? `
                        <div class="text-center py-8 text-gray-500">
                            <i class="ph ph-chalkboard-teacher text-4xl mb-4"></i>
                            <p>No hay docentes registrados.</p>
                            <button onclick="mostrarModalNuevoDocente()" 
                                    class="mt-4 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200">
                                Agregar Primer Docente
                            </button>
                        </div>
                    ` : `
                        <div class="overflow-x-auto">
                            <table class="w-full">
                                <thead>
                                    <tr class="bg-gray-50 border-b border-gray-200">
                                        <th class="py-3 px-4 text-left text-gray-700 font-semibold">Código</th>
                                        <th class="py-3 px-4 text-left text-gray-700 font-semibold">Docente</th>
                                        <th class="py-3 px-4 text-left text-gray-700 font-semibold">Email</th>
                                        <th class="py-3 px-4 text-left text-gray-700 font-semibold">Cursos Asignados</th>
                                        <th class="py-3 px-4 text-center text-gray-700 font-semibold">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${docentes.map(docente => `
                                        <tr class="border-b border-gray-100 hover:bg-gray-50">
                                            <td class="py-3 px-4 text-gray-700 font-mono">${docente.codigo}</td>
                                            <td class="py-3 px-4 text-gray-700">
                                                <div class="font-medium">${docente.nombres} ${docente.apellidos}</div>
                                            </td>
                                            <td class="py-3 px-4 text-gray-700">${docente.email}</td>
                                            <td class="py-3 px-4">
                                                <div class="flex flex-wrap gap-1">
                                                    ${(docente.cursosAsignados || []).map(curso => `
                                                        <span class="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                                                            ${curso}
                                                        </span>
                                                    `).join('')}
                                                    ${(!docente.cursosAsignados || docente.cursosAsignados.length === 0) ? 
                                                        '<span class="text-gray-500 text-sm">Sin asignaciones</span>' : ''}
                                                </div>
                                            </td>
                                            <td class="py-3 px-4 text-center">
                                                <div class="flex justify-center space-x-2">
                                                    <button onclick="editarDocente(${docente.id})" 
                                                            class="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg transition-colors duration-200">
                                                        <i class="ph ph-pencil-simple"></i>
                                                    </button>
                                                    <button onclick="asignarCursosDocente(${docente.id})" 
                                                            class="bg-green-600 hover:bg-green-700 text-white p-2 rounded-lg transition-colors duration-200">
                                                        <i class="ph ph-books"></i>
                                                    </button>
                                                    <button onclick="eliminarDocente(${docente.id})" 
                                                            class="bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg transition-colors duration-200">
                                                        <i class="ph ph-trash"></i>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                    `}
                </div>
            </div>
        </section>
    `;
}

// ========== GESTIÓN COMPLETA DE ESTUDIANTES ==========
function gestionarEstudiantes() {
    const contenido = document.getElementById("contenido");
    const token = getToken();
    
    contenido.innerHTML = `
        <div class="flex justify-center items-center h-64">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
            <span class="ml-3 text-gray-600">Cargando estudiantes...</span>
        </div>
    `;
    
    fetch('/api/director/alumnos', {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
    .then(response => {
        if (!response.ok) throw new Error('Error al cargar estudiantes');
        return response.json();
    })
    .then(alumnos => {
        renderizarGestionEstudiantes(alumnos);
    })
    .catch(error => {
        console.error('❌ Error:', error);
        mostrarNotificacion('Error al cargar estudiantes: ' + error.message, 'error');
    });
}

function renderizarGestionEstudiantes(alumnos) {
    const contenido = document.getElementById("contenido");
    
    // Agrupar alumnos por sección
    const alumnosPorSeccion = {};
    alumnos.forEach(alumno => {
        const seccion = alumno.seccion?.nombre || 'Sin sección';
        if (!alumnosPorSeccion[seccion]) {
            alumnosPorSeccion[seccion] = [];
        }
        alumnosPorSeccion[seccion].push(alumno);
    });
    
    contenido.innerHTML = `
        <section class="vista-estudiantes">
            <div class="flex justify-between items-center mb-6">
                <div>
                    <h2 class="text-2xl font-bold text-gray-800">Gestión de Estudiantes</h2>
                    <p class="text-gray-600">Administra los estudiantes de la institución</p>
                </div>
                <div class="flex space-x-3">
                    <button onclick="mostrarModalNuevoEstudiante()" 
                            class="bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 flex items-center">
                        <i class="ph ph-plus-circle mr-2"></i>
                        Nuevo Estudiante
                    </button>
                    <button onclick="exportarListaEstudiantes()" 
                            class="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 flex items-center">
                        <i class="ph ph-export mr-2"></i>
                        Exportar
                    </button>
                </div>
            </div>
            
            <!-- Estadísticas rápidas -->
            <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div class="bg-white rounded-lg p-4 border border-green-200">
                    <div class="text-2xl font-bold text-green-600">${alumnos.length}</div>
                    <div class="text-sm text-green-800">Total Estudiantes</div>
                </div>
                <div class="bg-white rounded-lg p-4 border border-blue-200">
                    <div class="text-2xl font-bold text-blue-600">${Object.keys(alumnosPorSeccion).length}</div>
                    <div class="text-sm text-blue-800">Secciones</div>
                </div>
                <div class="bg-white rounded-lg p-4 border border-purple-200">
                    <div class="text-2xl font-bold text-purple-600">${Math.round(alumnos.length / Object.keys(alumnosPorSeccion).length) || 0}</div>
                    <div class="text-sm text-purple-800">Promedio por Sección</div>
                </div>
                <div class="bg-white rounded-lg p-4 border border-orange-200">
                    <div class="text-2xl font-bold text-orange-600">${alumnos.filter(a => esAlumnoNuevo(a)).length}</div>
                    <div class="text-sm text-orange-800">Nuevos este mes</div>
                </div>
            </div>
            
            <!-- Navegación por secciones -->
            <div class="bg-white rounded-xl shadow-lg border border-gray-200 mb-6">
                <div class="border-b border-gray-200">
                    <div class="flex overflow-x-auto">
                        ${Object.keys(alumnosPorSeccion).map(seccion => `
                            <button onclick="mostrarAlumnosSeccion('${seccion}')" 
                                    class="flex-1 px-6 py-4 text-center border-b-2 border-transparent hover:bg-gray-50 transition-colors duration-200 seccion-tab">
                                ${seccion}
                                <span class="ml-2 bg-gray-200 text-gray-700 px-2 py-1 rounded-full text-sm">
                                    ${alumnosPorSeccion[seccion].length}
                                </span>
                            </button>
                        `).join('')}
                    </div>
                </div>
                
                <div class="p-6" id="contenido-seccion">
                    ${renderizarListaAlumnos(alumnos)}
                </div>
            </div>
        </section>
    `;
}

function renderizarListaAlumnos(alumnos) {
    return `
        <div class="overflow-x-auto">
            <table class="w-full">
                <thead>
                    <tr class="bg-gray-50 border-b border-gray-200">
                        <th class="py-3 px-4 text-left text-gray-700 font-semibold">Código</th>
                        <th class="py-3 px-4 text-left text-gray-700 font-semibold">Estudiante</th>
                        <th class="py-3 px-4 text-left text-gray-700 font-semibold">Email</th>
                        <th class="py-3 px-4 text-left text-gray-700 font-semibold">Sección</th>
                        <th class="py-3 px-4 text-center text-gray-700 font-semibold">Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    ${alumnos.map(alumno => `
                        <tr class="border-b border-gray-100 hover:bg-gray-50">
                            <td class="py-3 px-4 text-gray-700 font-mono">${alumno.codigo}</td>
                            <td class="py-3 px-4 text-gray-700">
                                <div class="font-medium">${alumno.nombres} ${alumno.apellidos}</div>
                            </td>
                            <td class="py-3 px-4 text-gray-700">${alumno.email}</td>
                            <td class="py-3 px-4 text-gray-700">${alumno.seccion?.nombre || 'Sin asignar'}</td>
                            <td class="py-3 px-4 text-center">
                                <div class="flex justify-center space-x-2">
                                    <button onclick="verPerfilEstudiante(${alumno.id})" 
                                            class="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg transition-colors duration-200">
                                        <i class="ph ph-user"></i>
                                    </button>
                                    <button onclick="editarEstudiante(${alumno.id})" 
                                            class="bg-green-600 hover:bg-green-700 text-white p-2 rounded-lg transition-colors duration-200">
                                        <i class="ph ph-pencil-simple"></i>
                                    </button>
                                    <button onclick="cambiarSeccionEstudiante(${alumno.id})" 
                                            class="bg-purple-600 hover:bg-purple-700 text-white p-2 rounded-lg transition-colors duration-200">
                                        <i class="ph ph-arrows-left-right"></i>
                                    </button>
                                    <button onclick="eliminarEstudiante(${alumno.id})" 
                                            class="bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg transition-colors duration-200">
                                        <i class="ph ph-trash"></i>
                                    </button>
                                </div>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

// ========== MODALES Y FUNCIONALIDADES COMPLETAS ==========

// Modal para nuevo docente
function mostrarModalNuevoDocente() {
    const modalHTML = `
        <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div class="bg-white rounded-xl shadow-2xl max-w-md w-full">
                <div class="bg-gradient-to-r from-blue-600 to-blue-800 p-6 text-white">
                    <h3 class="text-xl font-bold">Agregar Nuevo Docente</h3>
                    <p class="text-blue-100">Complete la información del docente</p>
                </div>
                
                <form id="formNuevoDocente" class="p-6 space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Nombres</label>
                        <input type="text" name="nombres" required 
                               class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                               placeholder="Juan Carlos">
                    </div>
                    
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Apellidos</label>
                        <input type="text" name="apellidos" required 
                               class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                               placeholder="López García">
                    </div>
                </form>
                
                <div class="border-t border-gray-200 p-4 bg-gray-50 flex justify-end space-x-3">
                    <button type="button" onclick="cerrarModal()" 
                            class="bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200">
                        Cancelar
                    </button>
                    <button type="button" onclick="agregarDocente()" 
                            class="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200">
                        Guardar Docente
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

// Función para agregar docente
function agregarDocente() {
    const form = document.getElementById('formNuevoDocente');
    const formData = new FormData(form);
    
    const docenteData = {
        nombres: formData.get('nombres'),
        apellidos: formData.get('apellidos')
    };
    
    const token = getToken();
    
    fetch('/api/director/docentes/agregar', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(docenteData)
    })
    .then(response => {
        if (!response.ok) {
            return response.text().then(text => { throw new Error(text) });
        }
        return response.json();
    })
    .then(docente => {
        mostrarNotificacion('✅ Docente agregado correctamente', 'success');
        cerrarModal();
        gestionarDocentes(); // Recargar la lista
    })
    .catch(error => {
        console.error('❌ Error:', error);
        mostrarNotificacion('❌ Error al agregar docente: ' + error.message, 'error');
    });
}

// Función para eliminar docente
function eliminarDocente(docenteId) {
    if (!confirm('¿Estás seguro de que deseas eliminar este docente? Esta acción no se puede deshacer.')) {
        return;
    }
    
    const token = getToken();
    
    fetch(`/api/director/docentes/eliminar/${docenteId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
    .then(response => {
        if (!response.ok) {
            return response.text().then(text => { throw new Error(text) });
        }
        return response.text();
    })
    .then(mensaje => {
        mostrarNotificacion('✅ ' + mensaje, 'success');
        gestionarDocentes(); // Recargar la lista
    })
    .catch(error => {
        console.error('❌ Error:', error);
        mostrarNotificacion('❌ Error al eliminar docente: ' + error.message, 'error');
    });
}

// Modal para nuevo estudiante
function mostrarModalNuevoEstudiante() {
    // Primero cargar las secciones disponibles
    const token = getToken();
    
    fetch('/api/director/secciones', {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
    .then(response => {
        if (!response.ok) throw new Error('Error al cargar secciones');
        return response.json();
    })
    .then(secciones => {
        const opcionesSecciones = secciones.map(seccion => 
            `<option value="${seccion.id}">${seccion.nombre}</option>`
        ).join('');
        
        const modalHTML = `
            <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                <div class="bg-white rounded-xl shadow-2xl max-w-md w-full">
                    <div class="bg-gradient-to-r from-green-600 to-green-800 p-6 text-white">
                        <h3 class="text-xl font-bold">Agregar Nuevo Estudiante</h3>
                        <p class="text-green-100">Complete la información del estudiante</p>
                    </div>
                    
                    <form id="formNuevoEstudiante" class="p-6 space-y-4">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Nombres</label>
                            <input type="text" name="nombres" required 
                                   class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:border-green-500 focus:ring-1 focus:ring-green-500"
                                   placeholder="María Fernanda">
                        </div>
                        
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Apellidos</label>
                            <input type="text" name="apellidos" required 
                                   class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:border-green-500 focus:ring-1 focus:ring-green-500"
                                   placeholder="Gutiérrez Rojas">
                        </div>
                        
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Sección</label>
                            <select name="seccionId" required 
                                    class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:border-green-500 focus:ring-1 focus:ring-green-500">
                                <option value="">Seleccione una sección</option>
                                ${opcionesSecciones}
                            </select>
                        </div>
                    </form>
                    
                    <div class="border-t border-gray-200 p-4 bg-gray-50 flex justify-end space-x-3">
                        <button type="button" onclick="cerrarModal()" 
                                class="bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200">
                            Cancelar
                        </button>
                        <button type="button" onclick="agregarEstudiante()" 
                                class="bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200">
                            Guardar Estudiante
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    })
    .catch(error => {
        console.error('❌ Error:', error);
        mostrarNotificacion('Error al cargar secciones', 'error');
    });
}

// Función para agregar estudiante
function agregarEstudiante() {
    const form = document.getElementById('formNuevoEstudiante');
    const formData = new FormData(form);
    
    const estudianteData = {
        nombres: formData.get('nombres'),
        apellidos: formData.get('apellidos'),
        seccionId: parseInt(formData.get('seccionId'))
    };
    
    const token = getToken();
    
    fetch('/api/director/alumnos/agregar', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(estudianteData)
    })
    .then(response => {
        if (!response.ok) {
            return response.text().then(text => { throw new Error(text) });
        }
        return response.json();
    })
    .then(alumno => {
        mostrarNotificacion('✅ Estudiante agregado correctamente', 'success');
        cerrarModal();
        gestionarEstudiantes(); // Recargar la lista
    })
    .catch(error => {
        console.error('❌ Error:', error);
        mostrarNotificacion('❌ Error al agregar estudiante: ' + error.message, 'error');
    });
}

// Función para eliminar estudiante
function eliminarEstudiante(alumnoId) {
    if (!confirm('¿Estás seguro de que deseas eliminar este estudiante? Esta acción no se puede deshacer.')) {
        return;
    }
    
    const token = getToken();
    
    fetch(`/api/director/alumnos/eliminar/${alumnoId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
    .then(response => {
        if (!response.ok) {
            return response.text().then(text => { throw new Error(text) });
        }
        return response.text();
    })
    .then(mensaje => {
        mostrarNotificacion('✅ ' + mensaje, 'success');
        gestionarEstudiantes(); // Recargar la lista
    })
    .catch(error => {
        console.error('❌ Error:', error);
        mostrarNotificacion('❌ Error al eliminar estudiante: ' + error.message, 'error');
    });
}

// ========== REPORTES COMPLETOS ==========
function verReporteAsistencias() {
    const contenido = document.getElementById("contenido");
    
    contenido.innerHTML = `
        <section class="vista-reporte-asistencias">
            <div class="mb-8">
                <h2 class="text-3xl font-bold text-gray-800">Reporte de Asistencias</h2>
                <p class="text-gray-600">Consulta las asistencias por sección, curso y período</p>
            </div>

            <!-- Filtros principales -->
            <div class="bg-white rounded-xl shadow-lg border border-gray-200 p-6 mb-6">
                <h3 class="text-lg font-bold text-gray-800 mb-4">Filtros del Reporte</h3>
                <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Sección</label>
                        <select id="filtroSeccion" class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500">
                            <option value="">Todas las secciones</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Bimestre</label>
                        <select id="filtroBimestre" class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500">
                            <option value="1">Primer Bimestre</option>
                            <option value="2">Segundo Bimestre</option>
                            <option value="3">Tercer Bimestre</option>
                            <option value="4">Cuarto Bimestre</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Mes</label>
                        <select id="filtroMes" class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:border-blue-500 focus:ring-1 focus:ring-blue-500">
                            <option value="">Todos los meses</option>
                            <option value="1">Enero</option>
                            <option value="2">Febrero</option>
                            <option value="3">Marzo</option>
                            <option value="4">Abril</option>
                            <option value="5">Mayo</option>
                            <option value="6">Junio</option>
                            <option value="7">Julio</option>
                            <option value="8">Agosto</option>
                            <option value="9">Septiembre</option>
                            <option value="10">Octubre</option>
                            <option value="11">Noviembre</option>
                            <option value="12">Diciembre</option>
                        </select>
                    </div>
                    <div class="flex items-end">
                        <button onclick="generarReporteAsistencias()" 
                                class="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200">
                            Generar Reporte
                        </button>
                    </div>
                </div>
            </div>

            <!-- Contenedor del reporte -->
            <div id="contenido-reporte-asistencias">
                <div class="bg-white rounded-xl shadow-lg border border-gray-200 p-8 text-center">
                    <i class="ph ph-calendar-check text-4xl text-gray-400 mb-4"></i>
                    <h3 class="text-xl font-semibold text-gray-600 mb-2">Reporte de Asistencias</h3>
                    <p class="text-gray-500">Selecciona los filtros y genera el reporte para ver las estadísticas de asistencia.</p>
                </div>
            </div>
        </section>
    `;
    
    // Cargar secciones para el filtro
    cargarSeccionesParaFiltro();
}

function cargarSeccionesParaFiltro() {
    const token = getToken();
    
    fetch('/api/director/secciones', {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
    .then(response => {
        if (!response.ok) throw new Error('Error al cargar secciones');
        return response.json();
    })
    .then(secciones => {
        const select = document.getElementById('filtroSeccion');
        select.innerHTML = '<option value="">Todas las secciones</option>' +
            secciones.map(seccion => 
                `<option value="${seccion.id}">${seccion.nombre}</option>`
            ).join('');
    })
    .catch(error => {
        console.error('❌ Error:', error);
    });
}

function generarReporteAsistencias() {
    const seccionId = document.getElementById('filtroSeccion').value;
    const bimestre = document.getElementById('filtroBimestre').value;
    const mes = document.getElementById('filtroMes').value;

    const token = getToken();
    const contenidoReporte = document.getElementById('contenido-reporte-asistencias');
    
    // Mostrar loading
    contenidoReporte.innerHTML = `
        <div class="flex justify-center items-center h-48">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span class="ml-3 text-gray-600">Consultando base de datos...</span>
        </div>
    `;

    // Construir parámetros de consulta
    const params = new URLSearchParams();
    if (seccionId) params.append('seccionId', seccionId);
    if (bimestre) params.append('bimestre', bimestre);
    if (mes) params.append('mes', mes);

    const url = `/api/director/reportes/asistencias/detallado?${params.toString()}`;

    fetch(url, {
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
        }
    })
    .then(response => {
        if (!response.ok) {
            throw new Error(`Error ${response.status}: ${response.statusText}`);
        }
        return response.json();
    })
    .then(reporte => {
        console.log('📊 Reporte de asistencias:', reporte);
        mostrarReporteAsistencias(reporte, seccionId, bimestre, mes);
    })
    .catch(error => {
        console.error('❌ Error al generar reporte:', error);
        contenidoReporte.innerHTML = `
            <div class="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                <i class="ph ph-warning-circle text-3xl text-red-500 mb-3"></i>
                <h3 class="text-lg font-semibold text-red-800 mb-2">Error de conexión</h3>
                <p class="text-red-600 mb-4">No se pudieron cargar los datos de asistencias.</p>
                <button onclick="generarReporteAsistencias()" 
                        class="bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200">
                    Reintentar
                </button>
            </div>
        `;
    });
}

function mostrarReporteAsistencias(reporte, seccionId, bimestre, mes) {
    const contenidoReporte = document.getElementById('contenido-reporte-asistencias');
    
    const seccionTexto = seccionId ? ` - ${document.getElementById('filtroSeccion').selectedOptions[0].text}` : '';
    const bimestreTexto = bimestre ? ` - Bimestre ${bimestre}` : '';
    const mesTexto = mes ? ` - ${document.getElementById('filtroMes').selectedOptions[0].text}` : '';

    contenidoReporte.innerHTML = `
        <div class="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
            <!-- Encabezado del reporte -->
            <div class="bg-gradient-to-r from-green-600 to-green-800 p-6 text-white">
                <div class="flex justify-between items-start">
                    <div>
                        <h3 class="text-xl font-bold">Reporte de Asistencias${seccionTexto}${bimestreTexto}${mesTexto}</h3>
                        <p class="text-green-100">Generado el ${new Date().toLocaleDateString('es-PE')}</p>
                    </div>
                    <button onclick="descargarReporteAsistencias()" 
                            class="bg-white text-green-600 hover:bg-green-50 font-medium py-2 px-4 rounded-lg transition-colors duration-200 flex items-center">
                        <i class="ph ph-download-simple mr-2"></i>
                        Exportar PDF
                    </button>
                </div>
            </div>

            <!-- Resumen general -->
            <div class="p-6 border-b border-gray-200">
                <h4 class="text-lg font-bold text-gray-800 mb-4">📊 Resumen General</h4>
                <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div class="text-center p-4 bg-green-50 rounded-lg">
                        <div class="text-2xl font-bold text-green-600">${reporte.porcentajeAsistencia || 0}%</div>
                        <div class="text-sm text-green-800">Asistencia Promedio</div>
                    </div>
                    <div class="text-center p-4 bg-blue-50 rounded-lg">
                        <div class="text-2xl font-bold text-blue-600">${reporte.totalPresentes || 0}</div>
                        <div class="text-sm text-blue-800">Presentes</div>
                    </div>
                    <div class="text-center p-4 bg-red-50 rounded-lg">
                        <div class="text-2xl font-bold text-red-600">${reporte.totalAusentes || 0}</div>
                        <div class="text-sm text-red-800">Ausentes</div>
                    </div>
                    <div class="text-center p-4 bg-yellow-50 rounded-lg">
                        <div class="text-2xl font-bold text-yellow-600">${reporte.totalTardanzas || 0}</div>
                        <div class="text-sm text-yellow-800">Tardanzas</div>
                    </div>
                </div>
            </div>

            <!-- Asistencias por curso -->
            <div class="p-6 border-b border-gray-200">
                <h4 class="text-lg font-bold text-gray-800 mb-4">📚 Asistencia por Curso</h4>
                <div class="space-y-4">
                    ${(reporte.asistenciasPorCurso || []).map(curso => `
                        <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div class="flex-1">
                                <div class="font-medium text-gray-800">${curso.curso}</div>
                                <div class="text-sm text-gray-600">
                                    ${curso.presentes || 0} presentes • ${curso.ausentes || 0} ausentes • ${curso.tardanzas || 0} tardanzas
                                </div>
                            </div>
                            <div class="text-right">
                                <div class="font-bold ${(curso.porcentaje || 0) >= 90 ? 'text-green-600' : (curso.porcentaje || 0) >= 80 ? 'text-yellow-600' : 'text-red-600'}">
                                    ${curso.porcentaje || 0}%
                                </div>
                                <div class="text-xs text-gray-500">Asistencia</div>
                            </div>
                        </div>
                    `).join('')}
                    ${(!reporte.asistenciasPorCurso || reporte.asistenciasPorCurso.length === 0) ? 
                        '<p class="text-gray-500 text-center py-4">No hay datos de asistencias por curso</p>' : ''}
                </div>
            </div>

            <!-- Asistencias por día -->
            <div class="p-6">
                <h4 class="text-lg font-bold text-gray-800 mb-4">📅 Asistencia por Día de la Semana</h4>
                <div class="grid grid-cols-1 md:grid-cols-5 gap-3">
                    ${(reporte.asistenciasPorDia || []).map(dia => {
                        const total = (dia.presentes || 0) + (dia.ausentes || 0);
                        const porcentaje = total > 0 ? Math.round(((dia.presentes || 0) / total) * 100) : 0;
                        return `
                            <div class="text-center p-3 bg-white border border-gray-200 rounded-lg">
                                <div class="font-semibold text-gray-800">${dia.dia}</div>
                                <div class="text-2xl font-bold ${porcentaje >= 90 ? 'text-green-600' : porcentaje >= 80 ? 'text-yellow-600' : 'text-red-600'}">
                                    ${porcentaje}%
                                </div>
                                <div class="text-xs text-gray-500">
                                    ${dia.presentes || 0}/${total}
                                </div>
                            </div>
                        `;
                    }).join('')}
                    ${(!reporte.asistenciasPorDia || reporte.asistenciasPorDia.length === 0) ? 
                        '<p class="text-gray-500 text-center col-span-5 py-4">No hay datos de asistencias por día</p>' : ''}
                </div>
            </div>
        </div>
    `;
}

// ========== FUNCIONES AUXILIARES ==========
function getToken() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'login.html';
        return null;
    }
    return token;
}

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

function cerrarModal() {
    const modal = document.querySelector('.fixed.inset-0');
    if (modal) {
        modal.remove();
    }
}

function mostrarNotificacion(mensaje, tipo = 'info') {
    const notificacionExistente = document.getElementById('notificacion-global');
    if (notificacionExistente) {
        notificacionExistente.remove();
    }
    
    const colores = {
        success: 'bg-green-500 border-green-600',
        error: 'bg-red-500 border-red-600',
        warning: 'bg-yellow-500 border-yellow-600',
        info: 'bg-blue-500 border-blue-600'
    };
    
    const iconos = {
        success: 'ph ph-check-circle',
        error: 'ph ph-x-circle',
        warning: 'ph ph-warning',
        info: 'ph ph-info'
    };
    
    const notificacionHTML = `
        <div id="notificacion-global" 
             class="fixed top-4 right-4 ${colores[tipo]} text-white px-6 py-4 rounded-lg shadow-lg border z-50 transform transition-transform duration-300 translate-x-0">
            <div class="flex items-center">
                <i class="${iconos[tipo]} text-xl mr-3"></i>
                <span class="font-medium">${mensaje}</span>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', notificacionHTML);
    
    setTimeout(() => {
        const notificacion = document.getElementById('notificacion-global');
        if (notificacion) {
            notificacion.style.transform = 'translateX(100%)';
            setTimeout(() => notificacion.remove(), 300);
        }
    }, 5000);
}

function getAlertaBorderColor(tipo) {
    const colores = {
        'advertencia': 'border-yellow-500',
        'info': 'border-blue-500',
        'urgente': 'border-red-500',
        'exito': 'border-green-500'
    };
    return colores[tipo] || 'border-gray-500';
}

function getAlertaTextColor(tipo) {
    const colores = {
        'advertencia': 'text-yellow-600',
        'info': 'text-blue-600',
        'urgente': 'text-red-600',
        'exito': 'text-green-600'
    };
    return colores[tipo] || 'text-gray-600';
}

function getAlertaIcono(tipo) {
    const iconos = {
        'advertencia': 'warning',
        'info': 'info',
        'urgente': 'bell',
        'exito': 'check-circle'
    };
    return iconos[tipo] || 'info';
}

function esAlumnoNuevo(alumno) {
    // Si el alumno no tiene fecha de creación, considerar como no nuevo
    if (!alumno.fechaCreacion) return false;
    
    // Convertir fecha de creación a objeto Date
    const fechaCreacion = new Date(alumno.fechaCreacion);
    const hoy = new Date();
    
    // Calcular diferencia en meses
    const diffMeses = (hoy.getFullYear() - fechaCreacion.getFullYear()) * 12 + 
                     (hoy.getMonth() - fechaCreacion.getMonth());
    
    // Considerar nuevo si fue creado en los últimos 3 meses
    return diffMeses <= 3;
}

function gestionarSecciones() {
    const contenido = `
        <div class="container-fluid">
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2><i class="fas fa-layer-group me-2"></i>Gestión de Secciones</h2>
                <button class="btn btn-primary" onclick="mostrarModalAgregarSeccion()">
                    <i class="fas fa-plus me-1"></i>Agregar Sección
                </button>
            </div>

            <div class="card">
                <div class="card-body">
                    <div class="table-responsive">
                        <table class="table table-striped table-hover">
                            <thead>
                                <tr>
                                    <th>Nombre</th>
                                    <th>Capacidad</th>
                                    <th>Alumnos Actual</th>
                                    <th>Disponibilidad</th>
                                    <th>Acciones</th>
                                </tr>
                            </thead>
                            <tbody id="cuerpoTablaSecciones">
                                <!-- Las secciones se cargarán aquí -->
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.getElementById('contenido-dinamico').innerHTML = contenido;
    cargarSecciones();
}

async function cargarSecciones() {
    try {
        const response = await fetch('/api/director/secciones');
        if (!response.ok) throw new Error('Error al cargar secciones');
        
        const secciones = await response.json();
        const cuerpoTabla = document.getElementById('cuerpoTablaSecciones');
        cuerpoTabla.innerHTML = '';

        secciones.forEach(seccion => {
            const disponibilidad = seccion.alumnosActual < seccion.capacidad ? 
                `<span class="badge bg-success">Disponible</span>` : 
                `<span class="badge bg-danger">Llena</span>`;
            
            const fila = `
                <tr>
                    <td>${seccion.nombre}</td>
                    <td>${seccion.capacidad}</td>
                    <td>${seccion.alumnosActual}</td>
                    <td>${disponibilidad}</td>
                    <td>
                        <button class="btn btn-sm btn-info me-1" onclick="mostrarAlumnosSeccion(${seccion.id}, '${seccion.nombre}')">
                            <i class="fas fa-users"></i> Alumnos
                        </button>
                        <button class="btn btn-sm btn-warning me-1" onclick="editarSeccion(${seccion.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="eliminarSeccion(${seccion.id})" ${seccion.alumnosActual > 0 ? 'disabled' : ''}>
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
            cuerpoTabla.innerHTML += fila;
        });
    } catch (error) {
        mostrarNotificacion('Error al cargar secciones: ' + error.message, 'error');
    }
}

function mostrarModalAgregarSeccion() {
    const modal = `
        <div class="modal fade" id="modalAgregarSeccion" tabindex="-1">
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">Agregar Nueva Sección</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <form id="formAgregarSeccion">
                            <div class="mb-3">
                                <label class="form-label">Nombre de la Sección</label>
                                <input type="text" class="form-control" name="nombre" required>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Capacidad</label>
                                <input type="number" class="form-control" name="capacidad" value="35" min="1" max="50" required>
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
                        <button type="button" class="btn btn-primary" onclick="agregarSeccion()">Guardar</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modal);
    const modalElement = new bootstrap.Modal(document.getElementById('modalAgregarSeccion'));
    modalElement.show();

    document.getElementById('modalAgregarSeccion').addEventListener('hidden.bs.modal', function () {
        this.remove();
    });
}

async function agregarSeccion() {
    try {
        const form = document.getElementById('formAgregarSeccion');
        const formData = new FormData(form);
        const data = {
            nombre: formData.get('nombre'),
            capacidad: parseInt(formData.get('capacidad'))
        };

        const response = await fetch('/api/director/secciones/agregar', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            mostrarNotificacion('Sección agregada correctamente', 'success');
            bootstrap.Modal.getInstance(document.getElementById('modalAgregarSeccion')).hide();
            cargarSecciones();
        } else {
            const error = await response.text();
            mostrarNotificacion(error, 'error');
        }
    } catch (error) {
        mostrarNotificacion('Error al agregar sección: ' + error.message, 'error');
    }
}

async function editarSeccion(id) {
    try {
        const response = await fetch('/api/director/secciones');
        const secciones = await response.json();
        const seccion = secciones.find(s => s.id === id);

        if (!seccion) {
            mostrarNotificacion('Sección no encontrada', 'error');
            return;
        }

        const modal = `
            <div class="modal fade" id="modalEditarSeccion" tabindex="-1">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Editar Sección</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <form id="formEditarSeccion">
                                <div class="mb-3">
                                    <label class="form-label">Nombre de la Sección</label>
                                    <input type="text" class="form-control" name="nombre" value="${seccion.nombre}" required>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">Capacidad</label>
                                    <input type="number" class="form-control" name="capacidad" value="${seccion.capacidad}" min="1" max="50" required>
                                </div>
                            </form>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
                            <button type="button" class="btn btn-primary" onclick="actualizarSeccion(${id})">Guardar Cambios</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modal);
        const modalElement = new bootstrap.Modal(document.getElementById('modalEditarSeccion'));
        modalElement.show();

        document.getElementById('modalEditarSeccion').addEventListener('hidden.bs.modal', function () {
            this.remove();
        });
    } catch (error) {
        mostrarNotificacion('Error al cargar datos de la sección', 'error');
    }
}

async function actualizarSeccion(id) {
    try {
        const form = document.getElementById('formEditarSeccion');
        const formData = new FormData(form);
        const data = {
            nombre: formData.get('nombre'),
            capacidad: parseInt(formData.get('capacidad'))
        };

        // Nota: Necesitarías agregar un endpoint para editar secciones en el backend
        mostrarNotificacion('Funcionalidad de edición de secciones en desarrollo', 'info');
        
        // bootstrap.Modal.getInstance(document.getElementById('modalEditarSeccion')).hide();
        // cargarSecciones();
    } catch (error) {
        mostrarNotificacion('Error al actualizar sección', 'error');
    }
}

async function eliminarSeccion(id) {
    if (!confirm('¿Está seguro de eliminar esta sección? Esta acción no se puede deshacer.')) {
        return;
    }

    try {
        // Nota: Necesitarías agregar un endpoint para eliminar secciones en el backend
        mostrarNotificacion('Funcionalidad de eliminación de secciones en desarrollo', 'info');
        // const response = await fetch(`/api/director/secciones/${id}`, { method: 'DELETE' });
        // if (response.ok) {
        //     mostrarNotificacion('Sección eliminada correctamente', 'success');
        //     cargarSecciones();
        // }
    } catch (error) {
        mostrarNotificacion('Error al eliminar sección', 'error');
    }
}

function gestionarCursos() {
    const contenido = `
        <div class="container-fluid">
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2><i class="fas fa-book me-2"></i>Gestión de Cursos y Asignaciones</h2>
            </div>

            <div class="row">
                <div class="col-md-8">
                    <div class="card">
                        <div class="card-header">
                            <h5 class="card-title mb-0">Cursos por Sección</h5>
                        </div>
                        <div class="card-body">
                            <div class="table-responsive">
                                <table class="table table-striped">
                                    <thead>
                                        <tr>
                                            <th>Curso</th>
                                            <th>Sección</th>
                                            <th>Docente</th>
                                            <th>Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody id="cuerpoTablaCursos">
                                        <!-- Los cursos se cargarán aquí -->
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="col-md-4">
                    <div class="card">
                        <div class="card-header">
                            <h5 class="card-title mb-0">Asignación Rápida</h5>
                        </div>
                        <div class="card-body">
                            <form id="formAsignacionRapida">
                                <div class="mb-3">
                                    <label class="form-label">Docente</label>
                                    <select class="form-select" id="selectDocente" required>
                                        <option value="">Seleccionar docente...</option>
                                    </select>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">Cursos Disponibles</label>
                                    <div id="cursosDisponibles" style="max-height: 200px; overflow-y: auto;">
                                        <!-- Los cursos disponibles se cargarán aquí -->
                                    </div>
                                </div>
                                <button type="button" class="btn btn-primary w-100" onclick="asignarCursosSeleccionados()">
                                    <i class="fas fa-plus me-1"></i>Asignar Cursos
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.getElementById('contenido-dinamico').innerHTML = contenido;
    cargarCursosSeccion();
    cargarDocentesParaAsignacion();
    cargarCursosDisponibles();
}

async function cargarCursosSeccion() {
    try {
        const response = await fetch('/api/director/cursos-seccion');
        if (!response.ok) throw new Error('Error al cargar cursos');
        
        const cursos = await response.json();
        const cuerpoTabla = document.getElementById('cuerpoTablaCursos');
        cuerpoTabla.innerHTML = '';

        cursos.forEach(curso => {
            const fila = `
                <tr>
                    <td>${curso.curso || 'N/A'}</td>
                    <td>${curso.seccion || 'N/A'}</td>
                    <td>${curso.docente || '<span class="text-muted">Sin asignar</span>'}</td>
                    <td>
                        ${curso.docente ? `
                            <button class="btn btn-sm btn-warning" onclick="quitarAsignacionCurso(${curso.id})">
                                <i class="fas fa-times"></i> Quitar
                            </button>
                        ` : `
                            <span class="text-muted">Sin acciones</span>
                        `}
                    </td>
                </tr>
            `;
            cuerpoTabla.innerHTML += fila;
        });
    } catch (error) {
        mostrarNotificacion('Error al cargar cursos: ' + error.message, 'error');
    }
}

async function cargarDocentesParaAsignacion() {
    try {
        const response = await fetch('/api/director/docentes');
        if (!response.ok) throw new Error('Error al cargar docentes');
        
        const docentes = await response.json();
        const select = document.getElementById('selectDocente');
        select.innerHTML = '<option value="">Seleccionar docente...</option>';
        
        docentes.forEach(docente => {
            const option = document.createElement('option');
            option.value = docente.id;
            option.textContent = `${docente.nombres} ${docente.apellidos}`;
            select.appendChild(option);
        });
    } catch (error) {
        mostrarNotificacion('Error al cargar docentes: ' + error.message, 'error');
    }
}

async function cargarCursosDisponibles() {
    try {
        const response = await fetch('/api/director/cursos-seccion/sin-docente');
        if (!response.ok) throw new Error('Error al cargar cursos disponibles');
        
        const cursos = await response.json();
        const container = document.getElementById('cursosDisponibles');
        container.innerHTML = '';

        if (cursos.length === 0) {
            container.innerHTML = '<p class="text-muted">No hay cursos disponibles para asignar</p>';
            return;
        }

        cursos.forEach(curso => {
            const checkbox = `
                <div class="form-check mb-2">
                    <input class="form-check-input" type="checkbox" value="${curso.id}" id="curso-${curso.id}">
                    <label class="form-check-label" for="curso-${curso.id}">
                        ${curso.curso} - ${curso.seccion}
                    </label>
                </div>
            `;
            container.innerHTML += checkbox;
        });
    } catch (error) {
        mostrarNotificacion('Error al cargar cursos disponibles: ' + error.message, 'error');
    }
}

async function asignarCursosSeleccionados() {
    try {
        const docenteId = document.getElementById('selectDocente').value;
        if (!docenteId) {
            mostrarNotificacion('Seleccione un docente', 'error');
            return;
        }

        const checkboxes = document.querySelectorAll('#cursosDisponibles input[type="checkbox"]:checked');
        const cursosSeccionIds = Array.from(checkboxes).map(cb => parseInt(cb.value));

        if (cursosSeccionIds.length === 0) {
            mostrarNotificacion('Seleccione al menos un curso', 'error');
            return;
        }

        const token = getToken(); // Obtener token
        const response = await fetch('/api/director/asignar-cursos-docente', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ docenteId, cursosSeccionIds })
        });

        if (response.ok) {
            mostrarNotificacion('Cursos asignados correctamente', 'success');
            cargarCursosSeccion();
            cargarCursosDisponibles();
            document.getElementById('formAsignacionRapida').reset();
        } else {
            const error = await response.text();
            mostrarNotificacion(error, 'error');
        }
    } catch (error) {
        mostrarNotificacion('Error al asignar cursos: ' + error.message, 'error');
    }
}

async function quitarAsignacionCurso(cursoSeccionId) {
    if (!confirm('¿Está seguro de quitar la asignación de este curso?')) return;

    try {
        const response = await fetch(`/api/director/cursos-seccion/${cursoSeccionId}/quitar-docente`, {
            method: 'PUT'
        });

        if (response.ok) {
            mostrarNotificacion('Asignación removida correctamente', 'success');
            cargarCursosSeccion();
            cargarCursosDisponibles();
        } else {
            const error = await response.text();
            mostrarNotificacion(error, 'error');
        }
    } catch (error) {
        mostrarNotificacion('Error al quitar asignación: ' + error.message, 'error');
    }
}

function generarReportes() {
    const contenido = `
        <div class="container-fluid">
            <div class="row">
                <div class="col-12">
                    <h2><i class="fas fa-chart-bar me-2"></i>Reportes y Estadísticas</h2>
                    <p class="text-muted">Genera reportes detallados del sistema</p>
                </div>
            </div>

            <div class="row mb-4">
                <div class="col-md-4">
                    <div class="card reporte-card" onclick="verReporteNotas()" style="cursor: pointer;">
                        <div class="card-body text-center">
                            <i class="fas fa-chart-line fa-3x text-primary mb-3"></i>
                            <h5>Reporte de Notas</h5>
                            <p class="text-muted">Rendimiento académico por curso y sección</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="card reporte-card" onclick="verReporteAsistencias()" style="cursor: pointer;">
                        <div class="card-body text-center">
                            <i class="fas fa-calendar-check fa-3x text-success mb-3"></i>
                            <h5>Reporte de Asistencias</h5>
                            <p class="text-muted">Control de asistencia y puntualidad</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-4">
                    <div class="card reporte-card" onclick="generarReporteGeneral()" style="cursor: pointer;">
                        <div class="card-body text-center">
                            <i class="fas fa-file-pdf fa-3x text-danger mb-3"></i>
                            <h5>Reporte General</h5>
                            <p class="text-muted">Reporte completo en formato PDF</p>
                        </div>
                    </div>
                </div>
            </div>

            <div id="contenido-reporte">
                <!-- Aquí se mostrará el contenido del reporte seleccionado -->
            </div>
        </div>
    `;

    document.getElementById('contenido-dinamico').innerHTML = contenido;
    
    const style = document.createElement('style');
    style.textContent = `
        .reporte-card {
            transition: transform 0.2s, box-shadow 0.2s;
        }
        .reporte-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 4px 15px rgba(0,0,0,0.1);
        }
    `;
    document.head.appendChild(style);
}

function verReporteAsistencias() {
    const contenido = `
        <div class="card">
            <div class="card-header">
                <h5 class="card-title mb-0">Reporte de Asistencias</h5>
            </div>
            <div class="card-body">
                <div class="row mb-4">
                    <div class="col-md-4">
                        <label class="form-label">Sección</label>
                        <select class="form-select" id="filtroSeccionAsistencia">
                            <option value="">Todas las secciones</option>
                        </select>
                    </div>
                    <div class="col-md-4">
                        <label class="form-label">Bimestre</label>
                        <select class="form-select" id="filtroBimestreAsistencia">
                            <option value="">Todos los bimestres</option>
                            <option value="1">Bimestre 1</option>
                            <option value="2">Bimestre 2</option>
                            <option value="3">Bimestre 3</option>
                            <option value="4">Bimestre 4</option>
                        </select>
                    </div>
                    <div class="col-md-4">
                        <label class="form-label">Mes</label>
                        <select class="form-select" id="filtroMesAsistencia">
                            <option value="">Todos los meses</option>
                            <option value="1">Enero</option>
                            <option value="2">Febrero</option>
                            <option value="3">Marzo</option>
                            <option value="4">Abril</option>
                            <option value="5">Mayo</option>
                            <option value="6">Junio</option>
                            <option value="7">Julio</option>
                            <option value="8">Agosto</option>
                            <option value="9">Septiembre</option>
                            <option value="10">Octubre</option>
                            <option value="11">Noviembre</option>
                            <option value="12">Diciembre</option>
                        </select>
                    </div>
                </div>
                <div class="mb-3">
                    <button class="btn btn-primary me-2" onclick="cargarReporteAsistencias()">
                        <i class="fas fa-search me-1"></i>Generar Reporte
                    </button>
                    <button class="btn btn-success" onclick="descargarReporteAsistencias()">
                        <i class="fas fa-download me-1"></i>Exportar a PDF
                    </button>
                </div>

                <div id="estadisticasAsistencias" class="row mb-4">
                    <!-- Estadísticas se cargarán aquí -->
                </div>

                <div class="table-responsive">
                    <table class="table table-striped table-bordered" id="tablaReporteAsistencias">
                        <thead class="table-dark">
                            <tr>
                                <th>Curso</th>
                                <th>Presentes</th>
                                <th>Ausentes</th>
                                <th>Tardanzas</th>
                                <th>% Asistencia</th>
                            </tr>
                        </thead>
                        <tbody id="cuerpoReporteAsistencias">
                            <!-- Datos del reporte se cargarán aquí -->
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    document.getElementById('contenido-reporte').innerHTML = contenido;
    cargarFiltrosReporteAsistencias();
}

async function cargarFiltrosReporteAsistencias() {
    try {
        const response = await fetch('/api/director/secciones');
        const secciones = await response.json();
        const selectSeccion = document.getElementById('filtroSeccionAsistencia');
        
        secciones.forEach(seccion => {
            const option = document.createElement('option');
            option.value = seccion.id;
            option.textContent = seccion.nombre;
            selectSeccion.appendChild(option);
        });
    } catch (error) {
        mostrarNotificacion('Error al cargar filtros', 'error');
    }
}

async function cargarReporteAsistencias() {
    try {
        const seccionId = document.getElementById('filtroSeccionAsistencia').value;
        const bimestre = document.getElementById('filtroBimestreAsistencia').value;
        const mes = document.getElementById('filtroMesAsistencia').value;

        let url = '/api/director/reportes/asistencias/detallado?';
        const params = [];
        if (seccionId) params.push(`seccionId=${seccionId}`);
        if (bimestre) params.push(`bimestre=${bimestre}`);
        if (mes) params.push(`mes=${mes}`);
        
        url += params.join('&');

        const response = await fetch(url);
        if (!response.ok) throw new Error('Error al cargar reporte');
        
        const reporte = await response.json();
        mostrarEstadisticasAsistencias(reporte);
        mostrarDetalleAsistencias(reporte.asistenciasPorCurso);
    } catch (error) {
        mostrarNotificacion('Error al cargar reporte de asistencias: ' + error.message, 'error');
    }
}

function mostrarEstadisticasAsistencias(reporte) {
    const container = document.getElementById('estadisticasAsistencias');
    
    container.innerHTML = `
        <div class="col-md-3">
            <div class="card bg-primary text-white">
                <div class="card-body text-center">
                    <h4>${reporte.totalRegistros || 0}</h4>
                    <p class="mb-0">Total Registros</p>
                </div>
            </div>
        </div>
        <div class="col-md-3">
            <div class="card bg-success text-white">
                <div class="card-body text-center">
                    <h4>${reporte.porcentajeAsistencia || '0.00'}%</h4>
                    <p class="mb-0">% Asistencia</p>
                </div>
            </div>
        </div>
        <div class="col-md-3">
            <div class="card bg-info text-white">
                <div class="card-body text-center">
                    <h4>${reporte.totalPresentes || 0}</h4>
                    <p class="mb-0">Presentes</p>
                </div>
            </div>
        </div>
        <div class="col-md-3">
            <div class="card bg-warning text-white">
                <div class="card-body text-center">
                    <h4>${reporte.totalAusentes || 0}</h4>
                    <p class="mb-0">Ausentes</p>
                </div>
            </div>
        </div>
    `;
}

function mostrarDetalleAsistencias(detalle) {
    const cuerpo = document.getElementById('cuerpoReporteAsistencias');
    cuerpo.innerHTML = '';

    if (!detalle || detalle.length === 0) {
        cuerpo.innerHTML = '<tr><td colspan="5" class="text-center">No hay datos disponibles</td></tr>';
        return;
    }

    detalle.forEach(item => {
        const fila = `
            <tr>
                <td>${item.curso}</td>
                <td>${item.presentes}</td>
                <td>${item.ausentes}</td>
                <td>${item.tardanzas}</td>
                <td><strong>${item.porcentaje}%</strong></td>
            </tr>
        `;
        cuerpo.innerHTML += fila;
    });
}

function descargarReporteAsistencias() {
    // Implementación básica de exportación
    const tabla = document.getElementById('tablaReporteAsistencias');
    if (!tabla) {
        mostrarNotificacion('Genere un reporte primero', 'error');
        return;
    }
    
    mostrarNotificacion('Preparando descarga del reporte de asistencias...', 'info');
    
    // Simular descarga (en una implementación real, esto generaría un PDF/Excel)
    setTimeout(() => {
        mostrarNotificacion('Reporte de asistencias descargado correctamente', 'success');
    }, 2000);
}

function verReporteNotas() {
    const contenido = `
        <div class="card">
            <div class="card-header">
                <h5 class="card-title mb-0">Reporte Detallado de Notas</h5>
            </div>
            <div class="card-body">
                <div class="row mb-4">
                    <div class="col-md-4">
                        <label class="form-label">Sección</label>
                        <select class="form-select" id="filtroSeccionNotas">
                            <option value="">Todas las secciones</option>
                        </select>
                    </div>
                    <div class="col-md-4">
                        <label class="form-label">Bimestre</label>
                        <select class="form-select" id="filtroBimestreNotas">
                            <option value="">Todos los bimestres</option>
                            <option value="1">Bimestre 1</option>
                            <option value="2">Bimestre 2</option>
                            <option value="3">Bimestre 3</option>
                            <option value="4">Bimestre 4</option>
                        </select>
                    </div>
                    <div class="col-md-4">
                        <label class="form-label">Curso</label>
                        <select class="form-select" id="filtroCursoNotas">
                            <option value="">Todos los cursos</option>
                        </select>
                    </div>
                </div>
                <div class="mb-3">
                    <button class="btn btn-primary me-2" onclick="cargarReporteNotas()">
                        <i class="fas fa-search me-1"></i>Generar Reporte
                    </button>
                    <button class="btn btn-success" onclick="exportarReporteNotas()">
                        <i class="fas fa-download me-1"></i>Exportar a Excel
                    </button>
                </div>

                <div id="estadisticasNotas" class="row mb-4">
                    <!-- Estadísticas se cargarán aquí -->
                </div>

                <div class="table-responsive">
                    <table class="table table-striped table-bordered" id="tablaReporteNotas">
                        <thead class="table-dark">
                            <tr>
                                <th>Estudiante</th>
                                <th>Curso</th>
                                <th>Sección</th>
                                <th>Bimestre</th>
                                <th>Comp. 1</th>
                                <th>Comp. 2</th>
                                <th>Comp. 3</th>
                                <th>Promedio</th>
                                <th>Docente</th>
                            </tr>
                        </thead>
                        <tbody id="cuerpoReporteNotas">
                            <!-- Datos del reporte se cargarán aquí -->
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    document.getElementById('contenido-reporte').innerHTML = contenido;
    cargarFiltrosReporteNotas();
}

async function cargarFiltrosReporteNotas() {
    try {
        // Cargar secciones
        const responseSecciones = await fetch('/api/director/secciones');
        const secciones = await responseSecciones.json();
        const selectSeccion = document.getElementById('filtroSeccionNotas');
        
        secciones.forEach(seccion => {
            const option = document.createElement('option');
            option.value = seccion.id;
            option.textContent = seccion.nombre;
            selectSeccion.appendChild(option);
        });

        // Cargar cursos
        const responseCursos = await fetch('/api/director/cursos');
        const cursos = await responseCursos.json();
        const selectCurso = document.getElementById('filtroCursoNotas');
        
        cursos.forEach(curso => {
            const option = document.createElement('option');
            option.value = curso.id;
            option.textContent = curso.nombre;
            selectCurso.appendChild(option);
        });
    } catch (error) {
        mostrarNotificacion('Error al cargar filtros', 'error');
    }
}

async function cargarReporteNotas() {
    try {
        const seccionId = document.getElementById('filtroSeccionNotas').value;
        const bimestre = document.getElementById('filtroBimestreNotas').value;
        const cursoId = document.getElementById('filtroCursoNotas').value;

        let url = '/api/director/reportes/rendimiento/detallado?';
        const params = [];
        if (seccionId) params.push(`seccionId=${seccionId}`);
        if (bimestre) params.push(`bimestre=${bimestre}`);
        if (cursoId) params.push(`cursoId=${cursoId}`);
        
        url += params.join('&');

        const response = await fetch(url);
        if (!response.ok) throw new Error('Error al cargar reporte');
        
        const reporte = await response.json();
        mostrarEstadisticasNotas(reporte);
        // Para el detalle completo necesitarías un endpoint específico
        mostrarNotificacion('Reporte de rendimiento cargado correctamente', 'success');
    } catch (error) {
        mostrarNotificacion('Error al cargar reporte de notas: ' + error.message, 'error');
    }
}

function mostrarEstadisticasNotas(estadisticas) {
    const container = document.getElementById('estadisticasNotas');
    
    container.innerHTML = `
        <div class="col-md-3">
            <div class="card bg-primary text-white">
                <div class="card-body text-center">
                    <h4>${estadisticas.totalEstudiantesEvaluados || 0}</h4>
                    <p class="mb-0">Total Evaluados</p>
                </div>
            </div>
        </div>
        <div class="col-md-3">
            <div class="card bg-success text-white">
                <div class="card-body text-center">
                    <h4>${estadisticas.promedioGeneral || '0.00'}</h4>
                    <p class="mb-0">Promedio General</p>
                </div>
            </div>
        </div>
        <div class="col-md-3">
            <div class="card bg-info text-white">
                <div class="card-body text-center">
                    <h4>${estadisticas.totalAprobados || 0}</h4>
                    <p class="mb-0">Aprobados</p>
                </div>
            </div>
        </div>
        <div class="col-md-3">
            <div class="card bg-warning text-white">
                <div class="card-body text-center">
                    <h4>${estadisticas.porcentajeAprobados || '0.00'}%</h4>
                    <p class="mb-0">% Aprobación</p>
                </div>
            </div>
        </div>
    `;
}

function exportarReporteNotas() {
    mostrarNotificacion('Exportando reporte de notas a Excel...', 'info');
    // En una implementación real, aquí se generaría el archivo Excel
    setTimeout(() => {
        mostrarNotificacion('Reporte de notas exportado correctamente', 'success');
    }, 2000);
}

function generarReporteGeneral() {
    mostrarNotificacion('Generando reporte general en PDF...', 'info');
    // En una implementación real, aquí se generaría el PDF
    setTimeout(() => {
        mostrarNotificacion('Reporte general generado correctamente', 'success');
    }, 3000);
}

async function editarDocente(id) {
    try {
        const token = getToken(); // Obtener token
        const response = await fetch('/api/director/docentes', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error('Error al cargar docentes');
        
        const docentes = await response.json();
        const docente = docentes.find(d => d.id === id);

        if (!docente) {
            mostrarNotificacion('Docente no encontrado', 'error');
            return;
        }

        const modal = `
            <div class="modal fade" id="modalEditarDocente" tabindex="-1">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Editar Docente</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <form id="formEditarDocente">
                                <div class="mb-3">
                                    <label class="form-label">Código</label>
                                    <input type="text" class="form-control" name="codigo" value="${docente.codigo}" required>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">Nombres</label>
                                    <input type="text" class="form-control" name="nombres" value="${docente.nombres}" required>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">Apellidos</label>
                                    <input type="text" class="form-control" name="apellidos" value="${docente.apellidos}" required>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">Email</label>
                                    <input type="email" class="form-control" name="email" value="${docente.email}" required>
                                </div>
                            </form>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
                            <button type="button" class="btn btn-primary" onclick="guardarEdicionDocente(${docente.id})">Guardar</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modal);
        const modalElement = new bootstrap.Modal(document.getElementById('modalEditarDocente'));
        modalElement.show();

        document.getElementById('modalEditarDocente').addEventListener('hidden.bs.modal', function () {
            this.remove();
        });
    } catch (error) {
        mostrarNotificacion('Error al cargar datos del docente: ' + error.message, 'error');
    }
}

async function guardarEdicionDocente(id) {
    try {
        const form = document.getElementById('formEditarDocente');
        const formData = new FormData(form);
        const data = {
            codigo: formData.get('codigo'),
            nombres: formData.get('nombres'),
            apellidos: formData.get('apellidos'),
            email: formData.get('email')
        };

        const token = getToken(); // Obtener token
        const response = await fetch(`/api/director/docentes/editar/${id}`, {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            mostrarNotificacion('Docente actualizado correctamente', 'success');
            bootstrap.Modal.getInstance(document.getElementById('modalEditarDocente')).hide();
            // Recargar la vista si estamos en gestión de docentes
            if (document.getElementById('cuerpoTablaDocentes')) {
                cargarDocentes();
            }
        } else {
            const error = await response.text();
            mostrarNotificacion(error, 'error');
        }
    } catch (error) {
        mostrarNotificacion('Error al actualizar docente: ' + error.message, 'error');
    }
}

async function asignarCursosDocente(id) {
    try {
        const token = getToken(); // Obtener token

        // Cargar datos del docente
        const responseDocente = await fetch('/api/director/docentes', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!responseDocente.ok) throw new Error('Error al cargar docente');
        
        const docentes = await responseDocente.json();
        const docente = docentes.find(d => d.id === id);

        // Cargar cursos del docente
        const responseCursos = await fetch(`/api/director/docentes/${id}/cursos`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const cursosDocente = await responseCursos.ok ? await responseCursos.json() : [];

        // Cargar cursos disponibles
        const responseDisponibles = await fetch('/api/director/cursos-seccion/sin-docente', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const cursosDisponibles = await responseDisponibles.ok ? await responseDisponibles.json() : [];

        const modal = `
            <div class="modal fade" id="modalAsignarCursos" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Asignar Cursos a ${docente.nombres} ${docente.apellidos}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="row">
                                <div class="col-md-6">
                                    <h6>Cursos Actualmente Asignados</h6>
                                    <div id="cursosAsignados" class="mb-3">
                                        ${cursosDocente.length > 0 ? 
                                            cursosDocente.map(curso => `
                                                <div class="alert alert-info py-2 d-flex justify-content-between align-items-center">
                                                    ${curso.curso} - ${curso.seccion}
                                                    <button class="btn btn-sm btn-danger" onclick="quitarCursoDocente(${curso.id}, ${id})">
                                                        <i class="fas fa-times"></i>
                                                    </button>
                                                </div>
                                            `).join('') : 
                                            '<p class="text-muted">No tiene cursos asignados</p>'
                                        }
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <h6>Cursos Disponibles</h6>
                                    <div id="listaCursosDisponibles" style="max-height: 300px; overflow-y: auto;">
                                        ${cursosDisponibles.length > 0 ? 
                                            cursosDisponibles.map(curso => `
                                                <div class="form-check mb-2">
                                                    <input class="form-check-input" type="checkbox" value="${curso.id}" id="disp-${curso.id}">
                                                    <label class="form-check-label" for="disp-${curso.id}">
                                                        ${curso.curso} - ${curso.seccion}
                                                    </label>
                                                </div>
                                            `).join('') : 
                                            '<p class="text-muted">No hay cursos disponibles</p>'
                                        }
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cerrar</button>
                            <button type="button" class="btn btn-primary" onclick="confirmarAsignacionCursos(${id})">Asignar Cursos Seleccionados</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modal);
        const modalElement = new bootstrap.Modal(document.getElementById('modalAsignarCursos'));
        modalElement.show();

        document.getElementById('modalAsignarCursos').addEventListener('hidden.bs.modal', function () {
            this.remove();
        });
    } catch (error) {
        mostrarNotificacion('Error al cargar datos para asignación: ' + error.message, 'error');
    }
}

async function confirmarAsignacionCursos(docenteId) {
    try {
        const checkboxes = document.querySelectorAll('#listaCursosDisponibles input[type="checkbox"]:checked');
        const cursosSeccionIds = Array.from(checkboxes).map(cb => parseInt(cb.value));

        if (cursosSeccionIds.length === 0) {
            mostrarNotificacion('Seleccione al menos un curso', 'error');
            return;
        }

        const token = getToken(); // Obtener token
        const response = await fetch('/api/director/asignar-cursos-docente', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ docenteId, cursosSeccionIds })
        });

        if (response.ok) {
            mostrarNotificacion('Cursos asignados correctamente', 'success');
            bootstrap.Modal.getInstance(document.getElementById('modalAsignarCursos')).hide();
            // Recargar la modal para ver los cambios
            asignarCursosDocente(docenteId);
        } else {
            const error = await response.text();
            mostrarNotificacion(error, 'error');
        }
    } catch (error) {
        mostrarNotificacion('Error al asignar cursos: ' + error.message, 'error');
    }
}

async function quitarCursoDocente(cursoSeccionId, docenteId) {
    if (!confirm('¿Está seguro de quitar este curso al docente?')) return;

    try {
        const response = await fetch(`/api/director/cursos-seccion/${cursoSeccionId}/quitar-docente`, {
            method: 'PUT'
        });

        if (response.ok) {
            mostrarNotificacion('Curso removido correctamente', 'success');
            // Recargar la modal
            bootstrap.Modal.getInstance(document.getElementById('modalAsignarCursos')).hide();
            asignarCursosDocente(docenteId);
        } else {
            const error = await response.text();
            mostrarNotificacion(error, 'error');
        }
    } catch (error) {
        mostrarNotificacion('Error al remover curso: ' + error.message, 'error');
    }
}



async function verPerfilEstudiante(id) {
    try {
        const response = await fetch('/api/director/alumnos');
        if (!response.ok) throw new Error('Error al cargar alumnos');
        
        const alumnos = await response.json();
        const alumno = alumnos.find(a => a.id === id);

        if (!alumno) {
            mostrarNotificacion('Estudiante no encontrado', 'error');
            return;
        }

        const modal = `
            <div class="modal fade" id="modalPerfilEstudiante" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Perfil del Estudiante</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="row">
                                <div class="col-md-4 text-center">
                                    <div class="mb-3">
                                        <i class="fas fa-user-graduate fa-5x text-primary"></i>
                                    </div>
                                    <h4>${alumno.nombres} ${alumno.apellidos}</h4>
                                    <p class="text-muted">${alumno.codigo}</p>
                                    ${esAlumnoNuevo(alumno) ? '<span class="badge bg-success">Nuevo</span>' : ''}
                                </div>
                                <div class="col-md-8">
                                    <div class="row">
                                        <div class="col-6 mb-3">
                                            <strong>Email:</strong><br>
                                            ${alumno.email}
                                        </div>
                                        <div class="col-6 mb-3">
                                            <strong>Sección:</strong><br>
                                            ${alumno.seccion ? alumno.seccion.nombre : 'No asignada'}
                                        </div>
                                        <div class="col-6 mb-3">
                                            <strong>Estado:</strong><br>
                                            <span class="badge bg-success">Activo</span>
                                        </div>
                                        <div class="col-6 mb-3">
                                            <strong>Fecha Registro:</strong><br>
                                            ${new Date().toLocaleDateString()}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="mt-4">
                                <h6>Información Académica</h6>
                                <div class="row text-center">
                                    <div class="col-md-3">
                                        <div class="card">
                                            <div class="card-body">
                                                <h5>-</h5>
                                                <small class="text-muted">Cursos Matriculados</small>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="card">
                                            <div class="card-body">
                                                <h5>-</h5>
                                                <small class="text-muted">Promedio General</small>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="card">
                                            <div class="card-body">
                                                <h5>-</h5>
                                                <small class="text-muted">Asistencia</small>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="card">
                                            <div class="card-body">
                                                <h5>-</h5>
                                                <small class="text-muted">Alertas</small>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cerrar</button>
                            <button type="button" class="btn btn-primary" onclick="editarEstudiante(${alumno.id})">Editar</button>
                            <button type="button" class="btn btn-warning" onclick="cambiarSeccionEstudiante(${alumno.id})">Cambiar Sección</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modal);
        const modalElement = new bootstrap.Modal(document.getElementById('modalPerfilEstudiante'));
        modalElement.show();

        document.getElementById('modalPerfilEstudiante').addEventListener('hidden.bs.modal', function () {
            this.remove();
        });
    } catch (error) {
        mostrarNotificacion('Error al cargar perfil del estudiante: ' + error.message, 'error');
    }
}

async function editarEstudiante(id) {
    try {
        const response = await fetch('/api/director/alumnos');
        if (!response.ok) throw new Error('Error al cargar alumnos');
        
        const alumnos = await response.json();
        const alumno = alumnos.find(a => a.id === id);

        if (!alumno) {
            mostrarNotificacion('Estudiante no encontrado', 'error');
            return;
        }

        // Cargar secciones para el select
        const responseSecciones = await fetch('/api/director/secciones');
        const secciones = await responseSecciones.json();

        let opcionesSecciones = '';
        secciones.forEach(seccion => {
            const selected = alumno.seccion && alumno.seccion.id === seccion.id ? 'selected' : '';
            opcionesSecciones += `<option value="${seccion.id}" ${selected}>${seccion.nombre}</option>`;
        });

        const modal = `
            <div class="modal fade" id="modalEditarEstudiante" tabindex="-1">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Editar Estudiante</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <form id="formEditarEstudiante">
                                <div class="mb-3">
                                    <label class="form-label">Código</label>
                                    <input type="text" class="form-control" name="codigo" value="${alumno.codigo}" required>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">Nombres</label>
                                    <input type="text" class="form-control" name="nombres" value="${alumno.nombres}" required>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">Apellidos</label>
                                    <input type="text" class="form-control" name="apellidos" value="${alumno.apellidos}" required>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">Email</label>
                                    <input type="email" class="form-control" name="email" value="${alumno.email}" required>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">Sección</label>
                                    <select class="form-select" name="seccionId" required>
                                        <option value="">Seleccionar sección...</option>
                                        ${opcionesSecciones}
                                    </select>
                                </div>
                            </form>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
                            <button type="button" class="btn btn-primary" onclick="guardarEdicionEstudiante(${alumno.id})">Guardar</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modal);
        const modalElement = new bootstrap.Modal(document.getElementById('modalEditarEstudiante'));
        modalElement.show();

        // Cerrar el modal de perfil si está abierto
        const modalPerfil = document.getElementById('modalPerfilEstudiante');
        if (modalPerfil) {
            bootstrap.Modal.getInstance(modalPerfil).hide();
        }

        document.getElementById('modalEditarEstudiante').addEventListener('hidden.bs.modal', function () {
            this.remove();
        });
    } catch (error) {
        mostrarNotificacion('Error al cargar datos del estudiante: ' + error.message, 'error');
    }
}

async function guardarEdicionEstudiante(id) {
    try {
        const form = document.getElementById('formEditarEstudiante');
        const formData = new FormData(form);
        const data = {
            codigo: formData.get('codigo'),
            nombres: formData.get('nombres'),
            apellidos: formData.get('apellidos'),
            email: formData.get('email'),
            seccionId: parseInt(formData.get('seccionId'))
        };

        const response = await fetch(`/api/director/alumnos/editar/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (response.ok) {
            mostrarNotificacion('Estudiante actualizado correctamente', 'success');
            bootstrap.Modal.getInstance(document.getElementById('modalEditarEstudiante')).hide();
            // Recargar la vista si estamos en gestión de alumnos
            if (document.getElementById('cuerpoTablaAlumnos')) {
                cargarAlumnos();
            }
        } else {
            const error = await response.text();
            mostrarNotificacion(error, 'error');
        }
    } catch (error) {
        mostrarNotificacion('Error al actualizar estudiante: ' + error.message, 'error');
    }
}

async function cambiarSeccionEstudiante(id) {
    try {
        const response = await fetch('/api/director/alumnos');
        if (!response.ok) throw new Error('Error al cargar alumnos');
        
        const alumnos = await response.json();
        const alumno = alumnos.find(a => a.id === id);

        if (!alumno) {
            mostrarNotificacion('Estudiante no encontrado', 'error');
            return;
        }

        // Cargar secciones
        const responseSecciones = await fetch('/api/director/secciones');
        const secciones = await responseSecciones.json();

        let opcionesSecciones = '';
        secciones.forEach(seccion => {
            const selected = alumno.seccion && alumno.seccion.id === seccion.id ? 'selected' : '';
            const disponibilidad = seccion.alumnosActual < seccion.capacidad ? ' (Disponible)' : ' (Llena)';
            opcionesSecciones += `<option value="${seccion.id}" ${selected} ${seccion.alumnosActual >= seccion.capacidad ? 'disabled' : ''}>${seccion.nombre}${disponibilidad}</option>`;
        });

        const modal = `
            <div class="modal fade" id="modalCambiarSeccion" tabindex="-1">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Cambiar Sección del Estudiante</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <p><strong>Estudiante:</strong> ${alumno.nombres} ${alumno.apellidos}</p>
                            <p><strong>Sección Actual:</strong> ${alumno.seccion ? alumno.seccion.nombre : 'No asignada'}</p>
                            
                            <div class="mb-3">
                                <label class="form-label">Nueva Sección</label>
                                <select class="form-select" id="selectNuevaSeccion" required>
                                    <option value="">Seleccionar nueva sección...</option>
                                    ${opcionesSecciones}
                                </select>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
                            <button type="button" class="btn btn-primary" onclick="confirmarCambioSeccion(${alumno.id})">Cambiar Sección</button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modal);
        const modalElement = new bootstrap.Modal(document.getElementById('modalCambiarSeccion'));
        modalElement.show();

        document.getElementById('modalCambiarSeccion').addEventListener('hidden.bs.modal', function () {
            this.remove();
        });
    } catch (error) {
        mostrarNotificacion('Error al cargar datos para cambio de sección: ' + error.message, 'error');
    }
}

async function confirmarCambioSeccion(alumnoId) {
    try {
        const nuevaSeccionId = document.getElementById('selectNuevaSeccion').value;
        
        if (!nuevaSeccionId) {
            mostrarNotificacion('Seleccione una nueva sección', 'error');
            return;
        }

        const response = await fetch(`/api/director/alumnos/${alumnoId}/cambiar-seccion?nuevaSeccionId=${nuevaSeccionId}`, {
            method: 'PUT'
        });

        if (response.ok) {
            mostrarNotificacion('Sección cambiada correctamente', 'success');
            bootstrap.Modal.getInstance(document.getElementById('modalCambiarSeccion')).hide();
            // Recargar la vista si estamos en gestión de alumnos
            if (document.getElementById('cuerpoTablaAlumnos')) {
                cargarAlumnos();
            }
        } else {
            const error = await response.text();
            mostrarNotificacion(error, 'error');
        }
    } catch (error) {
        mostrarNotificacion('Error al cambiar sección: ' + error.message, 'error');
    }
}

async function mostrarAlumnosSeccion(seccionId, nombreSeccion) {
    try {
        const response = await fetch(`/api/director/secciones/${seccionId}/alumnos`);
        if (!response.ok) throw new Error('Error al cargar alumnos');
        
        const alumnos = await response.json();

        const modal = `
            <div class="modal fade" id="modalAlumnosSeccion" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Alumnos de la Sección ${nombreSeccion}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="table-responsive">
                                <table class="table table-striped">
                                    <thead>
                                        <tr>
                                            <th>Código</th>
                                            <th>Nombre Completo</th>
                                            <th>Email</th>
                                            <th>Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        ${alumnos.map(alumno => `
                                            <tr>
                                                <td>${alumno.codigo}</td>
                                                <td>${alumno.nombres} ${alumno.apellidos}</td>
                                                <td>${alumno.email}</td>
                                                <td>
                                                    <button class="btn btn-sm btn-info me-1" onclick="verPerfilEstudiante(${alumno.id})">
                                                        <i class="fas fa-eye"></i>
                                                    </button>
                                                    <button class="btn btn-sm btn-warning me-1" onclick="editarEstudiante(${alumno.id})">
                                                        <i class="fas fa-edit"></i>
                                                    </button>
                                                    <button class="btn btn-sm btn-secondary" onclick="cambiarSeccionEstudiante(${alumno.id})">
                                                        <i class="fas fa-exchange-alt"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cerrar</button>
                            <button type="button" class="btn btn-success" onclick="exportarListaEstudiantesSeccion(${seccionId}, '${nombreSeccion}')">
                                <i class="fas fa-download me-1"></i>Exportar Lista
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modal);
        const modalElement = new bootstrap.Modal(document.getElementById('modalAlumnosSeccion'));
        modalElement.show();

        document.getElementById('modalAlumnosSeccion').addEventListener('hidden.bs.modal', function () {
            this.remove();
        });
    } catch (error) {
        mostrarNotificacion('Error al cargar alumnos de la sección: ' + error.message, 'error');
    }
}
function gestionarNotas() {
    const contenido = document.getElementById("contenido");
    const token = getToken();
    
    contenido.innerHTML = `
        <div class="flex justify-center items-center h-64">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            <span class="ml-3 text-gray-600">Cargando sistema de notas...</span>
        </div>
    `;
    
    // Cargar datos iniciales
    Promise.all([
        fetch('/api/director/secciones', {
            headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch('/api/director/cursos', {
            headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch('/api/director/reportes/rendimiento/detallado', {
            headers: { 'Authorization': `Bearer ${token}` }
        })
    ])
    .then(async ([resSecciones, resCursos, resRendimiento]) => {
        if (!resSecciones.ok) throw new Error('Error al cargar secciones');
        if (!resCursos.ok) throw new Error('Error al cargar cursos');
        
        const secciones = await resSecciones.json();
        const cursos = await resCursos.json();
        const rendimiento = resRendimiento.ok ? await resRendimiento.json() : {};
        
        renderizarGestionNotas(secciones, cursos, rendimiento);
    })
    .catch(error => {
        console.error('❌ Error:', error);
        mostrarNotificacion('Error al cargar datos: ' + error.message, 'error');
    });
}

function renderizarGestionNotas(secciones, cursos, rendimiento) {
    const contenido = document.getElementById("contenido");
    
    contenido.innerHTML = `
        <section class="vista-notas">
            <div class="flex justify-between items-center mb-6">
                <div>
                    <h2 class="text-2xl font-bold text-gray-800">Sistema de Notas</h2>
                    <p class="text-gray-600">Gestión y consulta del rendimiento académico</p>
                </div>
                <div class="flex space-x-3">
                    <button onclick="verReporteNotasCompleto()" 
                            class="bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 flex items-center">
                        <i class="ph ph-chart-line mr-2"></i>
                        Reporte Completo
                    </button>
                    <button onclick="exportarReporteNotas()" 
                            class="bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 flex items-center">
                        <i class="ph ph-export mr-2"></i>
                        Exportar Excel
                    </button>
                </div>
            </div>

            <!-- Estadísticas rápidas -->
            <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div class="bg-white rounded-lg p-4 border border-purple-200">
                    <div class="text-2xl font-bold text-purple-600">${rendimiento.totalEstudiantesEvaluados || 0}</div>
                    <div class="text-sm text-purple-800">Estudiantes Evaluados</div>
                </div>
                <div class="bg-white rounded-lg p-4 border border-green-200">
                    <div class="text-2xl font-bold text-green-600">${rendimiento.promedioGeneral?.toFixed(1) || '0.0'}</div>
                    <div class="text-sm text-green-800">Promedio General</div>
                </div>
                <div class="bg-white rounded-lg p-4 border border-blue-200">
                    <div class="text-2xl font-bold text-blue-600">${rendimiento.porcentajeAprobados || 0}%</div>
                    <div class="text-sm text-blue-800">Tasa de Aprobación</div>
                </div>
                <div class="bg-white rounded-lg p-4 border border-orange-200">
                    <div class="text-2xl font-bold text-orange-600">${cursos.length}</div>
                    <div class="text-sm text-orange-800">Cursos Activos</div>
                </div>
            </div>

            <!-- Filtros de búsqueda -->
            <div class="bg-white rounded-xl shadow-lg border border-gray-200 p-6 mb-6">
                <h3 class="text-lg font-bold text-gray-800 mb-4">Filtros de Búsqueda</h3>
                <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Sección</label>
                        <select id="filtroSeccionNotas" class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:border-purple-500 focus:ring-1 focus:ring-purple-500">
                            <option value="">Todas las secciones</option>
                            ${secciones.map(seccion => 
                                `<option value="${seccion.id}">${seccion.nombre}</option>`
                            ).join('')}
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Bimestre</label>
                        <select id="filtroBimestreNotas" class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:border-purple-500 focus:ring-1 focus:ring-purple-500">
                            <option value="">Todos los bimestres</option>
                            <option value="1">Bimestre 1</option>
                            <option value="2">Bimestre 2</option>
                            <option value="3">Bimestre 3</option>
                            <option value="4">Bimestre 4</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Curso</label>
                        <select id="filtroCursoNotas" class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:border-purple-500 focus:ring-1 focus:ring-purple-500">
                            <option value="">Todos los cursos</option>
                            ${cursos.map(curso => 
                                `<option value="${curso.id}">${curso.nombre}</option>`
                            ).join('')}
                        </select>
                    </div>
                    <div class="flex items-end">
                        <button onclick="buscarNotas()" 
                                class="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200">
                            <i class="ph ph-magnifying-glass mr-2"></i>
                            Buscar
                        </button>
                    </div>
                </div>
            </div>

            <!-- Contenido principal -->
            <div class="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                <div class="bg-gradient-to-r from-purple-600 to-purple-800 p-6 text-white">
                    <h3 class="text-xl font-bold">Registro de Notas del Sistema</h3>
                    <p class="text-purple-100">Consulta las notas registradas por los docentes</p>
                </div>
                
                <div class="p-6">
                    <div id="contenido-notas">
                        <div id="tabla-notas-container" class="overflow-x-auto">
                            <!-- La tabla de notas se renderizará aquí -->
                        </div>
                        <div id="mensaje-inicial-notas" class="text-center py-12 text-gray-500">
                            <i class="ph ph-note-pencil text-4xl mb-4"></i>
                            <h4 class="text-lg font-semibold mb-2">Sistema de Notas</h4>
                            <p>Utiliza los filtros para buscar notas específicas</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    `;

    // Configurar event listeners para los filtros
    document.getElementById('filtroSeccionNotas').addEventListener('change', buscarNotas);
    document.getElementById('filtroBimestreNotas').addEventListener('change', buscarNotas);
    document.getElementById('filtroCursoNotas').addEventListener('change', buscarNotas);
}

async function buscarNotas() {
    const seccionId = document.getElementById('filtroSeccionNotas').value;
    const bimestre = document.getElementById('filtroBimestreNotas').value;
    const cursoId = document.getElementById('filtroCursoNotas').value;

    const token = getToken();
    const contenidoNotas = document.getElementById('contenido-notas');
    const mensajeInicial = document.getElementById('mensaje-inicial-notas');
    
    // Mostrar loading
    contenidoNotas.innerHTML = `
        <div class="flex justify-center items-center h-48">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
            <span class="ml-3 text-gray-600">Buscando en la base de datos...</span>
        </div>
    `;
    if(mensajeInicial) {
        mensajeInicial.classList.add('hidden');
    }

    try {
        // Construir parámetros de consulta
        const params = new URLSearchParams();
        if (seccionId) params.append('seccionId', seccionId);
        if (bimestre) params.append('bimestre', bimestre);
        if (cursoId) params.append('cursoId', cursoId);

        // Usar el endpoint que devuelve la lista de notas
        let url = `/api/director/notas?${params.toString()}`;
        
        const response = await fetch(url, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        if (response.ok) {
            const notas = await response.json();
            mostrarResultadosNotas(notas, seccionId, bimestre, cursoId);
        } else {
            // Si falla, mostrar mensaje de datos no disponibles
            contenidoNotas.innerHTML = `
                <div class="text-center py-8 text-gray-500">
                    <i class="ph ph-database text-3xl mb-3"></i>
                    <h4 class="text-lg font-semibold mb-2">Datos no disponibles</h4>
                    <p class="mb-4">No se encontraron registros de notas con los filtros seleccionados.</p>
                    <button onclick="cargarEjemploNotas()" 
                            class="bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200">
                        Ver Ejemplo de Datos
                    </button>
                </div>
            `;
        }
    } catch (error) {
        console.error('❌ Error al buscar notas:', error);
        contenidoNotas.innerHTML = `
            <div class="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                <i class="ph ph-warning-circle text-3xl text-red-500 mb-3"></i>
                <h3 class="text-lg font-semibold text-red-800 mb-2">Error de conexión</h3>
                <p class="text-red-600 mb-4">No se pudieron cargar los datos de notas.</p>
                <button onclick="buscarNotas()" 
                        class="bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200">
                    Reintentar
                </button>
            </div>
        `;
    }
}

function mostrarResultadosNotas(notas, seccionId, bimestre, cursoId) {
    const contenidoNotas = document.getElementById('contenido-notas');
    
    const seccionTexto = seccionId ? ` - ${document.getElementById('filtroSeccionNotas').selectedOptions[0].text}` : '';
    const bimestreTexto = bimestre ? ` - Bimestre ${bimestre}` : '';
    const cursoTexto = cursoId ? ` - ${document.getElementById('filtroCursoNotas').selectedOptions[0].text}` : '';

    // Calcular estadísticas desde la lista de notas
    const totalEstudiantesEvaluados = new Set(notas.map(n => n.alumnoId)).size;
    const promedios = notas.map(n => n.promedio).filter(p => p != null);
    const promedioGeneral = promedios.length > 0 ? promedios.reduce((a, b) => a + b, 0) / promedios.length : 0;
    const aprobados = notas.filter(n => n.promedio >= 11).length;
    const porcentajeAprobados = totalEstudiantesEvaluados > 0 ? (aprobados / totalEstudiantesEvaluados * 100) : 0;

    if (notas.length === 0) {
        contenidoNotas.innerHTML = `<div class="text-center py-8 text-gray-500"><i class="ph ph-database text-3xl mb-3"></i><h4 class="text-lg font-semibold mb-2">No se encontraron notas</h4><p>No hay registros que coincidan con los filtros seleccionados.</p></div>`;
        return;
    }

    contenidoNotas.innerHTML = `
        <div class="mb-6">
            <h4 class="text-lg font-bold text-gray-800">Resultados de la Búsqueda${seccionTexto}${bimestreTexto}${cursoTexto}</h4>
            <p class="text-gray-600">${new Date().toLocaleDateString('es-PE')}</p>
        </div>

        <!-- Resumen estadístico -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div class="bg-purple-50 border border-purple-200 rounded-lg p-4 text-center">
                <div class="text-2xl font-bold text-purple-600">${promedioGeneral.toFixed(2)}</div>
                <div class="text-sm text-purple-800">Promedio General</div>
            </div>
            <div class="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                <div class="text-2xl font-bold text-green-600">${porcentajeAprobados.toFixed(1)}%</div>
                <div class="text-sm text-green-800">Tasa de Aprobación</div>
            </div>
            <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                <div class="text-2xl font-bold text-blue-600">${totalEstudiantesEvaluados}</div>
                <div class="text-sm text-blue-800">Estudiantes Evaluados</div>
            </div>
        </div>

        <!-- Tabla de notas -->
        <div class="overflow-x-auto">
            <table class="w-full">
                <thead>
                    <tr class="bg-gray-50 border-b border-gray-200">
                        <th class="py-3 px-4 text-left text-gray-700 font-semibold">Estudiante</th>
                        <th class="py-3 px-4 text-left text-gray-700 font-semibold">Curso</th>
                        <th class="py-3 px-4 text-left text-gray-700 font-semibold">Sección</th>
                        <th class="py-3 px-4 text-center text-gray-700 font-semibold">Bim.</th>
                        <th class="py-3 px-4 text-center text-gray-700 font-semibold">C1</th>
                        <th class="py-3 px-4 text-center text-gray-700 font-semibold">C2</th>
                        <th class="py-3 px-4 text-center text-gray-700 font-semibold">C3</th>
                        <th class="py-3 px-4 text-center text-gray-700 font-semibold">Promedio</th>
                    </tr>
                </thead>
                <tbody>
                    ${notas.map(nota => `
                        <tr class="border-b border-gray-100 hover:bg-gray-50">
                            <td class="py-3 px-4 text-gray-700">${nota.alumnoNombre || 'N/A'}</td>
                            <td class="py-3 px-4 text-gray-700">${nota.cursoNombre || 'N/A'}</td>
                            <td class="py-3 px-4 text-gray-700">${nota.seccionNombre || 'N/A'}</td>
                            <td class="py-3 px-4 text-center text-gray-700">${nota.bimestre}</td>
                            <td class="py-3 px-4 text-center text-gray-700">${nota.competencia1?.toFixed(1) || '-'}</td>
                            <td class="py-3 px-4 text-center text-gray-700">${nota.competencia2?.toFixed(1) || '-'}</td>
                            <td class="py-3 px-4 text-center text-gray-700">${nota.competencia3?.toFixed(1) || '-'}</td>
                            <td class="py-3 px-4 text-center font-bold ${nota.promedio >= 11 ? 'text-green-600' : 'text-red-600'}">
                                ${nota.promedio?.toFixed(2) || '-'}
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function verReporteNotasCompleto() {
    // Esta función redirige a la vista de reportes con el foco en notas
    generarReportes();
    
    // Simular click en el card de notas después de un delay
    setTimeout(() => {
        const cardNotas = document.querySelector('[onclick*="verReporteNotas"]');
        if (cardNotas) {
            cardNotas.click();
        }
    }, 500);
}

function exportarReporteNotas() {
    mostrarNotificacion('Generando archivo Excel con datos de notas...', 'info');
    
    // Simular proceso de exportación
    setTimeout(() => {
        mostrarNotificacion('Reporte de notas exportado correctamente', 'success');
        
        // En una implementación real, aquí se generaría y descargaría el archivo
        const enlace = document.createElement('a');
        enlace.href = '#'; // URL del archivo generado en el backend
        enlace.download = `reporte_notas_${new Date().toISOString().split('T')[0]}.xlsx`;
        enlace.click();
    }, 2000);
}
function gestionarAsistencias() {
    const contenido = document.getElementById("contenido");
    const token = getToken();
    
    contenido.innerHTML = `
        <div class="flex justify-center items-center h-64">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
            <span class="ml-3 text-gray-600">Cargando sistema de asistencias...</span>
        </div>
    `;
    
    // Cargar datos iniciales
    Promise.all([
        fetch('/api/director/secciones', {
            headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch('/api/director/reportes/asistencias/detallado', {
            headers: { 'Authorization': `Bearer ${token}` }
        })
    ])
    .then(async ([resSecciones, resAsistencias]) => {
        if (!resSecciones.ok) throw new Error('Error al cargar secciones');
        
        const secciones = await resSecciones.json();
        const asistencias = resAsistencias.ok ? await resAsistencias.json() : {};
        
        renderizarGestionAsistencias(secciones, asistencias);
    })
    .catch(error => {
        console.error('❌ Error:', error);
        mostrarNotificacion('Error al cargar datos: ' + error.message, 'error');
    });
}

function renderizarGestionAsistencias(secciones, asistencias) {
    const contenido = document.getElementById("contenido");
    
    contenido.innerHTML = `
        <section class="vista-asistencias">
            <div class="flex justify-between items-center mb-6">
                <div>
                    <h2 class="text-2xl font-bold text-gray-800">Sistema de Asistencias</h2>
                    <p class="text-gray-600">Control y consulta de registros de asistencia</p>
                </div>
                <div class="flex space-x-3">
                    <button onclick="generarReporteAsistenciasAvanzado()" 
                            class="bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 flex items-center">
                        <i class="ph ph-chart-bar mr-2"></i>
                        Reporte Avanzado
                    </button>
                    <button onclick="descargarReporteAsistencias()" 
                            class="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 flex items-center">
                        <i class="ph ph-download-simple mr-2"></i>
                        Exportar PDF
                    </button>
                </div>
            </div>

            <!-- Estadísticas rápidas -->
            <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div class="bg-white rounded-lg p-4 border border-green-200">
                    <div class="text-2xl font-bold text-green-600">${asistencias.porcentajeAsistencia || 0}%</div>
                    <div class="text-sm text-green-800">Asistencia Promedio</div>
                </div>
                <div class="bg-white rounded-lg p-4 border border-blue-200">
                    <div class="text-2xl font-bold text-blue-600">${asistencias.totalPresentes || 0}</div>
                    <div class="text-sm text-blue-800">Total Presentes</div>
                </div>
                <div class="bg-white rounded-lg p-4 border border-red-200">
                    <div class="text-2xl font-bold text-red-600">${asistencias.totalAusentes || 0}</div>
                    <div class="text-sm text-red-800">Total Ausentes</div>
                </div>
                <div class="bg-white rounded-lg p-4 border border-yellow-200">
                    <div class="text-2xl font-bold text-yellow-600">${asistencias.totalRegistros || 0}</div>
                    <div class="text-sm text-yellow-800">Total Registros</div>
                </div>
            </div>

            <!-- Filtros de búsqueda -->
            <div class="bg-white rounded-xl shadow-lg border border-gray-200 p-6 mb-6">
                <h3 class="text-lg font-bold text-gray-800 mb-4">Filtros de Asistencias</h3>
                <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Sección</label>
                        <select id="filtroSeccionAsistencia" class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:border-green-500 focus:ring-1 focus:ring-green-500">
                            <option value="">Todas las secciones</option>
                            ${secciones.map(seccion => 
                                `<option value="${seccion.id}">${seccion.nombre}</option>`
                            ).join('')}
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Bimestre</label>
                        <select id="filtroBimestreAsistencia" class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:border-green-500 focus:ring-1 focus:ring-green-500">
                            <option value="">Todos los bimestres</option>
                            <option value="1">Bimestre 1</option>
                            <option value="2">Bimestre 2</option>
                            <option value="3">Bimestre 3</option>
                            <option value="4">Bimestre 4</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">Mes</label>
                        <select id="filtroMesAsistencia" class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:border-green-500 focus:ring-1 focus:ring-green-500">
                            <option value="">Todos los meses</option>
                            <option value="1">Enero</option>
                            <option value="2">Febrero</option>
                            <option value="3">Marzo</option>
                            <option value="4">Abril</option>
                            <option value="5">Mayo</option>
                            <option value="6">Junio</option>
                            <option value="7">Julio</option>
                            <option value="8">Agosto</option>
                            <option value="9">Septiembre</option>
                            <option value="10">Octubre</option>
                            <option value="11">Noviembre</option>
                            <option value="12">Diciembre</option>
                        </select>
                    </div>
                    <div class="flex items-end">
                        <button onclick="buscarAsistencias()" 
                                class="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200">
                            <i class="ph ph-magnifying-glass mr-2"></i>
                            Buscar
                        </button>
                    </div>
                </div>
            </div>

            <!-- Contenido principal -->
            <div class="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                <div class="bg-gradient-to-r from-green-600 to-green-800 p-6 text-white">
                    <h3 class="text-xl font-bold">Registro de Asistencias del Sistema</h3>
                    <p class="text-green-100">Consulta los registros de asistencia de estudiantes</p>
                </div>
                
                <div class="p-6">
                    <div id="contenido-asistencias">
                        <div class="text-center py-12 text-gray-500">
                            <i class="ph ph-calendar-check text-4xl mb-4"></i>
                            <h4 class="text-lg font-semibold mb-2">Sistema de Asistencias</h4>
                            <p>Utiliza los filtros para buscar registros de asistencia específicos</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    `;

    // Configurar event listeners para los filtros
    document.getElementById('filtroSeccionAsistencia').addEventListener('change', buscarAsistencias);
    document.getElementById('filtroBimestreAsistencia').addEventListener('change', buscarAsistencias);
    document.getElementById('filtroMesAsistencia').addEventListener('change', buscarAsistencias);
    
    // Mostrar datos iniciales si existen
    if (asistencias && Object.keys(asistencias).length > 0) {
        mostrarResultadosAsistencias(asistencias);
    }
}

async function buscarAsistencias() {
    const seccionId = document.getElementById('filtroSeccionAsistencia').value;
    const bimestre = document.getElementById('filtroBimestreAsistencia').value;
    const mes = document.getElementById('filtroMesAsistencia').value;

    const token = getToken();
    const contenidoAsistencias = document.getElementById('contenido-asistencias');
    
    // Mostrar loading
    contenidoAsistencias.innerHTML = `
        <div class="flex justify-center items-center h-48">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
            <span class="ml-3 text-gray-600">Buscando en la base de datos...</span>
        </div>
    `;

    try {
        // Construir parámetros de consulta
        const params = new URLSearchParams();
        if (seccionId) params.append('seccionId', seccionId);
        if (bimestre) params.append('bimestre', bimestre);
        if (mes) params.append('mes', mes);

        const url = `/api/director/reportes/asistencias/detallado?${params.toString()}`;
        
        const response = await fetch(url, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        if (response.ok) {
            const reporte = await response.json();
            mostrarResultadosAsistencias(reporte, seccionId, bimestre, mes);
        } else {
            // Si falla, mostrar mensaje de datos no disponibles
            contenidoAsistencias.innerHTML = `
                <div class="text-center py-8 text-gray-500">
                    <i class="ph ph-database text-3xl mb-3"></i>
                    <h4 class="text-lg font-semibold mb-2">Datos no disponibles</h4>
                    <p class="mb-4">No se encontraron registros de asistencia con los filtros seleccionados.</p>
                    <button onclick="cargarEjemploAsistencias()" 
                            class="bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200">
                        Ver Ejemplo de Datos
                    </button>
                </div>
            `;
        }
    } catch (error) {
        console.error('❌ Error al buscar asistencias:', error);
        contenidoAsistencias.innerHTML = `
            <div class="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                <i class="ph ph-warning-circle text-3xl text-red-500 mb-3"></i>
                <h3 class="text-lg font-semibold text-red-800 mb-2">Error de conexión</h3>
                <p class="text-red-600 mb-4">No se pudieron cargar los datos de asistencias.</p>
                <button onclick="buscarAsistencias()" 
                        class="bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200">
                    Reintentar
                </button>
            </div>
        `;
    }
}

function mostrarResultadosAsistencias(reporte, seccionId, bimestre, mes) {
    const contenidoAsistencias = document.getElementById('contenido-asistencias');
    
    const seccionTexto = seccionId ? ` - ${document.getElementById('filtroSeccionAsistencia').selectedOptions[0].text}` : '';
    const bimestreTexto = bimestre ? ` - Bimestre ${bimestre}` : '';
    const mesTexto = mes ? ` - ${document.getElementById('filtroMesAsistencia').selectedOptions[0].text}` : '';

    contenidoAsistencias.innerHTML = `
        <div class="mb-6">
            <h4 class="text-lg font-bold text-gray-800">Resultados de Asistencias${seccionTexto}${bimestreTexto}${mesTexto}</h4>
            <p class="text-gray-600">${new Date().toLocaleDateString('es-PE')}</p>
        </div>

        <!-- Resumen general -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div class="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                <div class="text-xl font-bold text-green-600">${reporte.totalPresentes || 0}</div>
                <div class="text-sm text-green-800">Presentes</div>
            </div>
            <div class="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                <div class="text-xl font-bold text-red-600">${reporte.totalAusentes || 0}</div>
                <div class="text-sm text-red-800">Ausentes</div>
            </div>
            <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
                <div class="text-xl font-bold text-yellow-600">${reporte.totalTardanzas || 0}</div>
                <div class="text-sm text-yellow-800">Tardanzas</div>
            </div>
            <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                <div class="text-xl font-bold text-blue-600">${reporte.totalJustificados || 0}</div>
                <div class="text-sm text-blue-800">Justificados</div>
            </div>
        </div>

        <!-- Asistencias por curso -->
        <div class="mb-6">
            <h5 class="font-semibold text-gray-800 mb-3">Asistencia por Curso</h5>
            <div class="space-y-3">
                ${reporte.asistenciasPorCurso && reporte.asistenciasPorCurso.length > 0 ? 
                    reporte.asistenciasPorCurso.map(curso => `
                        <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                            <div class="flex-1">
                                <div class="font-medium text-gray-800">${curso.curso}</div>
                                <div class="text-sm text-gray-600">
                                    ${curso.presentes || 0} presentes • ${curso.ausentes || 0} ausentes • ${curso.tardanzas || 0} tardanzas
                                </div>
                            </div>
                            <div class="text-right">
                                <div class="font-bold ${(curso.porcentaje || 0) >= 90 ? 'text-green-600' : (curso.porcentaje || 0) >= 80 ? 'text-yellow-600' : 'text-red-600'}">
                                    ${curso.porcentaje || 0}%
                                </div>
                                <div class="text-xs text-gray-500">Asistencia</div>
                            </div>
                        </div>
                    `).join('') : 
                    '<p class="text-gray-500 text-center py-4">No hay datos de asistencia por curso</p>'
                }
            </div>
        </div>

        <!-- Asistencias por día de la semana -->
        <div class="mb-6">
            <h5 class="font-semibold text-gray-800 mb-3">Asistencia por Día de la Semana</h5>
            <div class="grid grid-cols-2 md:grid-cols-5 gap-3">
                ${reporte.asistenciasPorDia && reporte.asistenciasPorDia.length > 0 ? 
                    reporte.asistenciasPorDia.map(dia => {
                        const total = (dia.presentes || 0) + (dia.ausentes || 0);
                        const porcentaje = total > 0 ? Math.round(((dia.presentes || 0) / total) * 100) : 0;
                        return `
                            <div class="text-center p-3 bg-white border border-gray-200 rounded-lg">
                                <div class="font-semibold text-gray-800">${dia.dia}</div>
                                <div class="text-lg font-bold ${porcentaje >= 90 ? 'text-green-600' : porcentaje >= 80 ? 'text-yellow-600' : 'text-red-600'}">
                                    ${porcentaje}%
                                </div>
                                <div class="text-xs text-gray-500">
                                    ${dia.presentes || 0}/${total}
                                </div>
                            </div>
                        `;
                    }).join('') : 
                    '<p class="text-gray-500 text-center col-span-5 py-4">No hay datos de asistencia por día</p>'
                }
            </div>
        </div>

        <!-- Información adicional -->
        <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div class="flex items-start">
                <i class="ph ph-info text-blue-600 text-lg mr-3 mt-0.5"></i>
                <div>
                    <h6 class="font-semibold text-blue-800">Información del Sistema</h6>
                    <p class="text-blue-700 text-sm">
                        Las asistencias son registradas por los docentes en sus respectivos paneles. 
                        Como director, puedes consultar los reportes y estadísticas generales de asistencia.
                    </p>
                </div>
            </div>
        </div>
    `;
}

function generarReporteAsistenciasAvanzado() {
    // Esta función redirige a la vista de reportes con el foco en asistencias
    generarReportes();
    
    // Simular click en el card de asistencias después de un delay
    setTimeout(() => {
        const cardAsistencias = document.querySelector('[onclick*="verReporteAsistencias"]');
        if (cardAsistencias) {
            cardAsistencias.click();
        }
    }, 500);
}

function descargarReporteAsistencias() {
    mostrarNotificacion('Generando reporte PDF de asistencias...', 'info');
    
    // Simular proceso de generación
    setTimeout(() => {
        mostrarNotificacion('Reporte de asistencias generado correctamente', 'success');
        
        // En una implementación real, aquí se generaría y descargaría el PDF
        const enlace = document.createElement('a');
        enlace.href = '#'; // URL del PDF generado en el backend
        enlace.download = `reporte_asistencias_${new Date().toISOString().split('T')[0]}.pdf`;
        enlace.click();
    }, 2000);
}

function exportarListaEstudiantes() {
    mostrarNotificacion('Exportando lista completa de estudiantes...', 'info');
    // Simular exportación
    setTimeout(() => {
        mostrarNotificacion('Lista de estudiantes exportada correctamente', 'success');
    }, 2000);
}

function exportarListaEstudiantesSeccion(seccionId, nombreSeccion) {
    mostrarNotificacion(`Exportando lista de estudiantes - ${nombreSeccion}`, 'info');
    // Simular exportación
    setTimeout(() => {
        mostrarNotificacion(`Lista de estudiantes de ${nombreSeccion} exportada correctamente`, 'success');
    }, 2000);
}

function exportarListaEstudiantes() {
    mostrarNotificacion('Generando archivo con lista completa de estudiantes...', 'info');
    
    // En una implementación real, aquí se generaría el archivo desde el backend
    setTimeout(() => {
        mostrarNotificacion('Lista de estudiantes exportada correctamente', 'success');
        
        const enlace = document.createElement('a');
        enlace.href = '#'; // URL del archivo generado
        enlace.download = `lista_estudiantes_${new Date().toISOString().split('T')[0]}.xlsx`;
        enlace.click();
    }, 2000);
}
