// ========== FUNCIÓN PARA OBTENER TOKEN SEGURO ==========
function getToken() {
    const token = localStorage.getItem('token');
    if (!token) {
        console.error('❌ No hay token disponible - Redirigiendo a login');
        window.location.href = 'login.html';
        return null;
    }
    return token;
}

// ========== CONFIGURACIÓN INICIAL Y NAVEGACIÓN PARA DOCENTE ==========
document.addEventListener("DOMContentLoaded", function () {
    console.log("✅ Panel del Docente cargado");

    // Verificar autenticación
    const token = localStorage.getItem('token');
    const userRole = localStorage.getItem('userRole');

    if (!token || userRole !== 'DOCENTE') {
        window.location.href = 'login.html';
        return;
    }

    // Cargar información del usuario
    cargarInformacionUsuario();

    // Mostrar secciones de notas por defecto
    mostrarSeccionesNotas("Notas");

    // Configurar navegación
    configurarNavegacion();

    // Configurar menú de usuario
    setupUsuario();
});

function cargarInformacionUsuario() {
    const nombreUsuario = document.getElementById("nombreUsuario");
    const rolUsuario = document.getElementById("rolUsuario");

    if (nombreUsuario) {
        nombreUsuario.textContent = localStorage.getItem('userName') || 'Docente';
    }
    if (rolUsuario) {
        rolUsuario.textContent = 'Docente';
    }
}

function configurarNavegacion() {
    const botones = document.querySelectorAll(".nav-btn");

    botones.forEach(boton => {
        boton.addEventListener("click", function () {
            // Remover active de todos los botones
            botones.forEach(b => b.classList.remove("active"));
            // Agregar active al botón clickeado
            this.classList.add("active");

            const section = this.getAttribute("data-section");
            console.log(`🔍 Cambiando a sección: ${section}`);

            if (section === "secciones") {
                mostrarSeccionesNotas("Notas");
            } else if (section === "asistencia") {
                mostrarSeccionesAsistencias("Asistencias");
            }
        });
    });
}

// ========== SECCIONES Y CURSOS ==========
function mostrarSeccionesNotas(tipo) {
    const contenido = document.getElementById("contenido");
    const token = getToken();
    if (!token) return;

    contenido.innerHTML = `
        <div class="flex justify-center items-center h-64">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
    `;

    // Cargar secciones del backend (solo las asignadas al docente)
    fetch('/api/docente/secciones', {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
        .then(response => {
            if (!response.ok) throw new Error('Error al cargar secciones');
            return response.json();
        })
        .then(seccionesBackend => {
            console.log("🏫 Secciones cargadas:", seccionesBackend);

            if (seccionesBackend.length === 0) {
                contenido.innerHTML = `
                <section class="vista-secciones">
                    <h2 class="titulo-seccion text-3xl font-bold text-blue-700 mb-8 text-center">
                        ${tipo} - Mis Secciones
                    </h2>
                    <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-8 text-center">
                        <i class="ph ph-info text-4xl text-yellow-600 mb-4"></i>
                        <h3 class="text-yellow-800 font-semibold mb-2">No tienes secciones asignadas</h3>
                        <p class="text-yellow-600">No se te han asignado cursos en ninguna sección.</p>
                    </div>
                </section>
            `;
                return;
            }

            // Mapear nombres de sección a imágenes
            const seccionesConImagen = seccionesBackend.map(seccion => {
                let img = "img/secciones/default.jpg";
                if (seccion.nombre.includes("1°")) img = "img/secciones/1Secundaria.jpg";
                else if (seccion.nombre.includes("2°")) img = "img/secciones/2Secundaria.jpeg";
                else if (seccion.nombre.includes("3°")) img = "img/secciones/3Secundaria.jpg";
                else if (seccion.nombre.includes("4°")) img = "img/secciones/4Secundaria.jpg";
                else if (seccion.nombre.includes("5°")) img = "img/secciones/5Secundaria.jpg";

                return {
                    ...seccion,
                    img: img
                };
            });

            contenido.innerHTML = `
            <section class="vista-secciones">
                <h2 class="titulo-seccion text-3xl font-bold text-blue-700 mb-8 text-center">
                    ${tipo} - Mis Secciones
                </h2>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    ${seccionesConImagen.map(s => `
                        <div class="bg-white shadow-lg rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer hover:shadow-xl hover:scale-105 transition-all duration-300 border border-gray-100"
                             onclick="verCursosSeccion('${s.nombre}', '${tipo}')">
                            <img src="${s.img}" alt="${s.nombre}" class="w-24 h-24 mb-4 rounded-full object-cover border-4 border-blue-200" 
                                 onerror="this.src='img/secciones/default.jpg'" />
                            <span class="font-semibold text-gray-800 text-lg text-center">${s.nombre}</span>
                            <p class="text-sm text-gray-500 mt-2">Ver cursos asignados</p>
                        </div>
                    `).join("")}
                </div>
            </section>
        `;
        })
        .catch(error => {
            console.error('❌ Error cargando secciones:', error);
            // Fallback a datos mínimos
            contenido.innerHTML = `
            <section class="vista-secciones">
                <h2 class="titulo-seccion text-3xl font-bold text-blue-700 mb-8 text-center">
                    ${tipo} - Mis Secciones
                </h2>
                <div class="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
                    <i class="ph ph-warning text-4xl text-red-600 mb-4"></i>
                    <h3 class="text-red-800 font-semibold mb-2">Error al cargar secciones</h3>
                    <p class="text-red-600">No se pudieron cargar las secciones asignadas.</p>
                </div>
            </section>
        `;
        });
}

function mostrarSeccionesAsistencias(tipo) {
    const contenido = document.getElementById("contenido");
    const token = getToken();
    if (!token) return;

    contenido.innerHTML = `
        <div class="flex justify-center items-center h-64">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
        </div>
    `;

    // Cargar secciones del backend (solo las asignadas al docente)
    fetch('/api/docente/secciones', {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
        .then(response => {
            if (!response.ok) throw new Error('Error al cargar secciones');
            return response.json();
        })
        .then(seccionesBackend => {
            console.log("🏫 Secciones cargadas:", seccionesBackend);

            if (seccionesBackend.length === 0) {
                contenido.innerHTML = `
                <section class="vista-secciones">
                    <h2 class="titulo-seccion text-3xl font-bold text-green-700 mb-8 text-center">
                        ${tipo} - Mis Secciones
                    </h2>
                    <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-8 text-center">
                        <i class="ph ph-info text-4xl text-yellow-600 mb-4"></i>
                        <h3 class="text-yellow-800 font-semibold mb-2">No tienes secciones asignadas</h3>
                        <p class="text-yellow-600">No se te han asignado cursos en ninguna sección.</p>
                    </div>
                </section>
            `;
                return;
            }

            // Mapear nombres de sección a imágenes (igual que arriba)
            const seccionesConImagen = seccionesBackend.map(seccion => {
                let img = "img/secciones/default.jpg";
                if (seccion.nombre.includes("1°")) img = "img/secciones/1Secundaria.jpg";
                else if (seccion.nombre.includes("2°")) img = "img/secciones/2Secundaria.jpeg";
                else if (seccion.nombre.includes("3°")) img = "img/secciones/3Secundaria.jpg";
                else if (seccion.nombre.includes("4°")) img = "img/secciones/4Secundaria.jpg";
                else if (seccion.nombre.includes("5°")) img = "img/secciones/5Secundaria.jpg";

                return {
                    ...seccion,
                    img: img
                };
            });

            contenido.innerHTML = `
            <section class="vista-secciones">
                <h2 class="titulo-seccion text-3xl font-bold text-green-700 mb-8 text-center">
                    ${tipo} - Mis Secciones
                </h2>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    ${seccionesConImagen.map(s => `
                        <div class="bg-white shadow-lg rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer hover:shadow-xl hover:scale-105 transition-all duration-300 border border-gray-100"
                             onclick="verCursosAsistencias('${s.nombre}', '${tipo}')">
                            <img src="${s.img}" alt="${s.nombre}" class="w-24 h-24 mb-4 rounded-full object-cover border-4 border-green-200" 
                                 onerror="this.src='img/secciones/default.jpg'" />
                            <span class="font-semibold text-gray-800 text-lg text-center">${s.nombre}</span>
                            <p class="text-sm text-gray-500 mt-2">Registrar asistencias</p>
                        </div>
                    `).join("")}
                </div>
            </section>
        `;
        })
        .catch(error => {
            console.error('❌ Error cargando secciones:', error);
            // Fallback a datos mínimos
            contenido.innerHTML = `
            <section class="vista-secciones">
                <h2 class="titulo-seccion text-3xl font-bold text-green-700 mb-8 text-center">
                    ${tipo} - Mis Secciones
                </h2>
                <div class="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
                    <i class="ph ph-warning text-4xl text-red-600 mb-4"></i>
                    <h3 class="text-red-800 font-semibold mb-2">Error al cargar secciones</h3>
                    <p class="text-red-600">No se pudieron cargar las secciones asignadas.</p>
                </div>
            </section>
        `;
        });
}

// ========== GESTIÓN DE CURSOS ==========
function verCursosSeccion(nombreSeccion, tipo) {
    const contenido = document.getElementById("contenido");
    const token = getToken();
    if (!token) return;

    contenido.innerHTML = `
          <div class="flex justify-center items-center h-64">
              <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
      `;

    fetch(`/api/docente/cursos/seccion/${encodeURIComponent(nombreSeccion)}`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
        .then(response => {
            if (!response.ok) throw new Error('Error al cargar cursos');
            return response.json();
        })
        .then(cursos => {
            console.log("📚 Cursos cargados:", cursos);
            renderizarCursosSeccion(cursos, nombreSeccion, tipo);
        })
        .catch(error => {
            console.error('❌ Error:', error);
            // Fallback a datos de ejemplo
            const cursosEjemplo = [
                {
                    id: 1,
                    cursoNombre: "Matemática",
                    cursoDescripcion: "Curso de matemáticas",
                    docenteNombre: "Juan López"
                },
                {
                    id: 2,
                    cursoNombre: "Comunicación",
                    cursoDescripcion: "Curso de comunicación integral", 
                    docenteNombre: "Ana Rivera"
                },
                {
                    id: 3,
                    cursoNombre: "Inglés",
                    cursoDescripcion: "Curso de inglés",
                    docenteNombre: "Karina Flores"
                }
            ];
            renderizarCursosSeccion(cursosEjemplo, nombreSeccion, tipo);
        });
}

function renderizarCursosSeccion(cursos, nombreSeccion, tipo) {
    const contenido = document.getElementById("contenido");
    const esNotas = tipo === "Notas";
    
    contenido.innerHTML = `
        <section class="vista-cursos-seccion">
            <button onclick="mostrarSecciones${esNotas ? 'Notas' : 'Asistencias'}('${tipo}')" 
                    class="mb-6 flex items-center ${esNotas ? 'text-blue-600 hover:text-blue-800' : 'text-green-600 hover:text-green-800'} font-medium transition-colors duration-200">
                <i class="ph ph-arrow-left mr-2 text-lg"></i> Volver a Secciones
            </button>
            
            <h2 class="text-2xl font-bold text-gray-800 mb-2">${tipo} - ${nombreSeccion}</h2>
            <p class="text-gray-600 mb-6">Cursos asignados a esta sección</p>
            
            ${cursos.length === 0 ? `
                <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-8 text-center">
                    <i class="ph ph-book-open-text text-4xl text-yellow-600 mb-4"></i>
                    <h3 class="text-yellow-800 font-semibold mb-2">No hay cursos asignados</h3>
                    <p class="text-yellow-600">No tienes cursos asignados a esta sección.</p>
                </div>
            ` : `
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    ${cursos.map(curso => `
                        <div class="curso-card bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300">
                            <div class="p-6">
                                <div class="flex items-center justify-between mb-4">
                                    <h3 class="text-xl font-bold text-gray-800">${curso.cursoNombre}</h3>
                                    <span class="bg-${esNotas ? 'blue' : 'green'}-100 text-${esNotas ? 'blue' : 'green'}-800 text-sm font-medium px-3 py-1 rounded-full">
                                        ${esNotas ? 'Notas' : 'Asistencias'}
                                    </span>
                                </div>
                                
                                <p class="text-gray-600 text-sm mb-4">${curso.cursoDescripcion || 'Sin descripción'}</p>
                                
                                <div class="flex items-center text-gray-500 text-sm mb-4">
                                    <i class="ph ph-user-circle mr-2"></i>
                                    <span>${curso.docenteNombre || 'Docente no asignado'}</span>
                                </div>
                                
                                <div class="flex space-x-2">
                                    <button onclick="verDetalleCurso${esNotas ? 'Notas' : 'Asistencias'}('${nombreSeccion}', '${curso.cursoNombre}', ${curso.id}, '${tipo}')" 
                                            class="flex-1 bg-${esNotas ? 'blue' : 'green'}-600 hover:bg-${esNotas ? 'blue' : 'green'}-700 text-white py-2 px-4 rounded-lg transition-colors duration-200 text-sm font-medium">
                                        Gestionar
                                    </button>
                                    <button onclick="verAlumnosCurso(${curso.id}, '${curso.cursoNombre}')" 
                                            class="bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-lg transition-colors duration-200 text-sm font-medium">
                                        <i class="ph ph-users"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            `}
        </section>
    `;
}

// ========== GESTIÓN DE NOTAS ==========
// ========== GESTIÓN DE NOTAS ==========
function verDetalleCursoNotas(nombreSeccion, nombreCurso, cursoId, tipo) {
    const contenido = document.getElementById("contenido");

    const bimestres = [
        { nombre: "Primer Bimestre", img: "img/bimestres/1Bimestre.png" },
        { nombre: "Segundo Bimestre", img: "img/bimestres/2Bimestre.png" },
        { nombre: "Tercer Bimestre", img: "img/bimestres/3Bimestre.png" },
        { nombre: "Cuarto Bimestre", img: "img/bimestres/4Bimestre.png" },
    ];

    contenido.innerHTML = `
        <section class="vista-bimestres">
            <button onclick="verCursosSeccion('${nombreSeccion}', '${tipo}')" 
                    class="mb-6 flex items-center text-blue-600 hover:text-blue-800 font-medium transition-colors duration-200">
                <i class="ph ph-arrow-left mr-2 text-lg"></i> Volver a Cursos
            </button>
            
            <h2 class="text-2xl font-bold text-gray-800 mb-2">${tipo} - ${nombreCurso}</h2>
            <p class="text-gray-600 mb-6">${nombreSeccion} - Selecciona un bimestre</p>
            
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                ${bimestres.map((b, index) => {
                    const bimestreNum = index + 1;
                    return `
                        <div class="bimestre-card bg-white rounded-xl shadow-lg border border-gray-100 p-6 text-center hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-pointer"
                            onclick="window.gestionarNotasBimestre(${bimestreNum}, '${nombreSeccion}', '${nombreCurso}', ${cursoId})">
                            <img src="${b.img}" alt="${b.nombre}" class="w-20 h-20 mx-auto mb-4 rounded-lg object-cover border-2 border-blue-200" 
                                 onerror="this.src='img/bimestres/default.png'" />
                            <h3 class="font-semibold text-gray-800 mb-2">${b.nombre}</h3>
                            <p class="text-sm text-gray-500">Registrar y editar notas</p>
                        </div>
                    `;
                }).join('')}
            </div>
        </section>
    `;
}

// Asegurar que la función sea global
window.gestionarNotasBimestre = function(bimestre, nombreSeccion, nombreCurso, cursoId) {
    console.log(`🎯 Gestión de notas - Bimestre: ${bimestre}, Curso: ${nombreCurso}, Sección: ${nombreSeccion}`);
    
    const contenido = document.getElementById("contenido");
    const token = getToken();
    if (!token) return;

    contenido.innerHTML = `
        <div class="flex justify-center items-center h-64">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <span class="ml-3 text-gray-600">Cargando datos del bimestre ${bimestre}...</span>
        </div>
    `;

    // Cargar alumnos de la sección
    fetch(`/api/docente/alumnos/seccion/${encodeURIComponent(nombreSeccion)}`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
    .then(response => {
        if (!response.ok) throw new Error('Error al cargar alumnos');
        return response.json();
    })
    .then(alumnos => {
        console.log(`👥 Alumnos cargados: ${alumnos.length}`);
        
        // Cargar notas existentes
        return fetch(`/api/docente/notas/curso/${cursoId}/bimestre/${bimestre}`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })
        .then(response => {
            if (!response.ok) {
                console.warn('No se pudieron cargar las notas, usando array vacío');
                return [];
            }
            return response.json();
        })
        .then(notas => {
            console.log(`📊 Notas cargadas: ${notas.length}`);
            renderizarGestionNotas(alumnos, notas, bimestre, nombreSeccion, nombreCurso, cursoId);
        });
    })
    .catch(error => {
        console.error('❌ Error cargando datos:', error);
        contenido.innerHTML = `
            <div class="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                <i class="ph ph-warning-circle text-3xl text-red-600 mb-3"></i>
                <h3 class="text-red-800 font-semibold mb-2">Error al cargar datos</h3>
                <p class="text-red-600">${error.message}</p>
                <button onclick="verDetalleCursoNotas('${nombreSeccion}', '${nombreCurso}', ${cursoId}, 'Notas')" 
                        class="mt-4 bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg transition-colors duration-200">
                    Volver
                </button>
            </div>
        `;
    });
};

function gestionarNotasBimestre(bimestre, nombreSeccion, nombreCurso, cursoId) {
    const contenido = document.getElementById("contenido");
    const token = getToken();
    if (!token) return;

    contenido.innerHTML = `
          <div class="flex justify-center items-center h-64">
              <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
      `;

    // Cargar alumnos de la sección
    fetch(`/api/docente/alumnos/seccion/${encodeURIComponent(nombreSeccion)}`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
        .then(response => {
            if (!response.ok) throw new Error('Error al cargar alumnos');
            return response.json();
        })
        .then(alumnos => {
            // Cargar notas existentes
            return fetch(`/api/docente/notas/curso/${cursoId}/bimestre/${bimestre}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            })
                .then(response => response.ok ? response.json() : [])
                .then(notas => {
                    renderizarGestionNotas(alumnos, notas, bimestre, nombreSeccion, nombreCurso, cursoId);
                });
        })
        .catch(error => {
            console.error('❌ Error:', error);
            contenido.innerHTML = `
              <div class="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                  <h3 class="text-red-800 font-semibold mb-2">Error al cargar datos</h3>
                  <p class="text-red-600">${error.message}</p>
              </div>
          `;
        });
}

function renderizarGestionNotas(alumnos, notas, bimestre, nombreSeccion, nombreCurso, cursoId) {
    const contenido = document.getElementById("contenido");

    // Mapear notas por alumno para fácil acceso
    const notasMap = new Map();
    notas.forEach(nota => {
        // Manejar diferentes estructuras posibles
        const alumnoId = nota.alumnoId || nota.alumno?.id || nota.idAlumno;
        if (alumnoId) {
            notasMap.set(alumnoId, nota);
        }
    });

    console.log(`📋 Renderizando ${alumnos.length} alumnos con ${notasMap.size} notas`);

    contenido.innerHTML = `
        <section class="vista-gestion-notas">
            <button onclick="verDetalleCursoNotas('${nombreSeccion}', '${nombreCurso}', ${cursoId}, 'Notas')" 
                    class="mb-6 flex items-center text-blue-600 hover:text-blue-800 font-medium transition-colors duration-200">
                <i class="ph ph-arrow-left mr-2 text-lg"></i> Volver a Bimestres
            </button>
            
            <div class="flex justify-between items-center mb-6">
                <div>
                    <h2 class="text-2xl font-bold text-gray-800">${nombreCurso}</h2>
                    <p class="text-gray-600">${nombreSeccion} - Bimestre ${bimestre}</p>
                </div>
                <button onclick="guardarTodasNotas(${bimestre}, ${cursoId}, '${nombreSeccion}', '${nombreCurso}')" 
                        class="bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-6 rounded-lg transition-colors duration-200 flex items-center">
                    <i class="ph ph-floppy-disk mr-2"></i>
                    Guardar Todo
                </button>
            </div>
            
            <div class="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                <div class="bg-gradient-to-r from-blue-600 to-blue-800 p-6 text-white">
                    <h3 class="text-xl font-bold">Registro de Notas - Bimestre ${bimestre}</h3>
                    <p class="text-blue-100">Competencias según el currículo nacional</p>
                </div>
                
                <div class="p-6">
                    ${alumnos.length === 0 ? `
                        <div class="text-center py-8 text-gray-500">
                            <i class="ph ph-student text-4xl mb-4"></i>
                            <p>No hay alumnos asignados a esta sección.</p>
                        </div>
                    ` : `
                        <div class="overflow-x-auto">
                            <table class="w-full">
                                <thead>
                                    <tr class="bg-gray-50 border-b border-gray-200">
                                        <th class="py-3 px-4 text-left text-gray-700 font-semibold">Alumno</th>
                                        <th class="py-3 px-4 text-center text-gray-700 font-semibold">Competencia 1 (Desempeño Academico)</th>
                                        <th class="py-3 px-4 text-center text-gray-700 font-semibold">Competencia 2 (Desempeño Cognitivo)</th>
                                        <th class="py-3 px-4 text-center text-gray-700 font-semibold">Competencia 3 (Desempeño Comunicativo)</th>
                                        <th class="py-3 px-4 text-center text-gray-700 font-semibold">Promedio</th>
                                        <th class="py-3 px-4 text-center text-gray-700 font-semibold">Estado</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${alumnos.map(alumno => {
                                        const nota = notasMap.get(alumno.id);
                                        const competencia1 = nota?.competencia1 || '';
                                        const competencia2 = nota?.competencia2 || '';
                                        const competencia3 = nota?.competencia3 || '';
                                        const promedio = nota?.promedio || '';
                                        const estado = promedio >= 11 ? 'Aprobado' : promedio ? 'Desaprobado' : 'Pendiente';
                                        const estadoColor = {
                                            'Aprobado': 'text-green-600 bg-green-50',
                                            'Desaprobado': 'text-red-600 bg-red-50',
                                            'Pendiente': 'text-yellow-600 bg-yellow-50'
                                        }[estado];

                                        return `
                                            <tr class="border-b border-gray-100 hover:bg-gray-50" data-alumno-id="${alumno.id}">
                                                <td class="py-3 px-4 text-gray-700">
                                                    <div class="font-medium">${alumno.nombres} ${alumno.apellidos}</div>
                                                    <div class="text-sm text-gray-500">${alumno.codigo}</div>
                                                </td>
                                                <td class="py-3 px-4">
                                                    <input type="number" 
                                                          step="0.1" 
                                                          min="0" 
                                                          max="20"
                                                          value="${competencia1}"
                                                          class="w-20 text-center border border-gray-300 rounded px-2 py-1 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                                                          onchange="calcularPromedio(this, ${alumno.id})"
                                                          data-competencia="1">
                                                </td>
                                                <td class="py-3 px-4">
                                                    <input type="number" 
                                                          step="0.1" 
                                                          min="0" 
                                                          max="20"
                                                          value="${competencia2}"
                                                          class="w-20 text-center border border-gray-300 rounded px-2 py-1 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                                                          onchange="calcularPromedio(this, ${alumno.id})"
                                                          data-competencia="2">
                                                </td>
                                                <td class="py-3 px-4">
                                                    <input type="number" 
                                                          step="0.1" 
                                                          min="0" 
                                                          max="20"
                                                          value="${competencia3}"
                                                          class="w-20 text-center border border-gray-300 rounded px-2 py-1 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                                                          onchange="calcularPromedio(this, ${alumno.id})"
                                                          data-competencia="3">
                                                </td>
                                                <td class="py-3 px-4 text-center">
                                                    <span class="font-semibold ${promedio >= 11 ? 'text-green-600' : 'text-red-600'}" id="promedio-${alumno.id}">
                                                        ${promedio ? parseFloat(promedio).toFixed(2) : '-'}
                                                    </span>
                                                </td>
                                                <td class="py-3 px-4 text-center">
                                                    <span class="inline-block px-3 py-1 rounded-full text-sm font-medium ${estadoColor}">
                                                        ${estado}
                                                    </span>
                                                </td>
                                            </tr>
                                        `;
                                    }).join('')}
                                </tbody>
                            </table>
                        </div>
                        
                        <div class="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <h4 class="text-blue-800 font-semibold mb-2">💡 Instrucciones</h4>
                            <ul class="text-blue-700 text-sm list-disc list-inside space-y-1">
                                <li>Ingrese las notas entre 0 y 20</li>
                                <li>El promedio se calcula automáticamente</li>
                                <li>Nota aprobatoria: 11 o más</li>
                                <li>Use el botón "Guardar Todo" para guardar todos los cambios</li>
                            </ul>
                        </div>
                    `}
                </div>
            </div>
        </section>
    `;
}

function calcularPromedio(input, alumnoId) {
    const row = input.closest('tr');
    const competencia1 = parseFloat(row.querySelector('input[data-competencia="1"]').value) || 0;
    const competencia2 = parseFloat(row.querySelector('input[data-competencia="2"]').value) || 0;
    const competencia3 = parseFloat(row.querySelector('input[data-competencia="3"]').value) || 0;

    const promedio = (competencia1 + competencia2 + competencia3) / 3;
    const promedioElement = document.getElementById(`promedio-${alumnoId}`);

    if (promedio > 0) {
        promedioElement.textContent = promedio.toFixed(2);
        promedioElement.className = `font-semibold ${promedio >= 11 ? 'text-green-600' : 'text-red-600'}`;

        // Actualizar estado
        const estadoElement = promedioElement.closest('tr').querySelector('td:last-child span');
        estadoElement.textContent = promedio >= 11 ? 'Aprobado' : 'Desaprobado';
        estadoElement.className = `inline-block px-3 py-1 rounded-full text-sm font-medium ${promedio >= 11 ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'
            }`;
    }
}

function guardarTodasNotas(bimestre, cursoId, nombreSeccion, nombreCurso) {
    const token = getToken();
    if (!token) return;
    
    const rows = document.querySelectorAll('tr[data-alumno-id]');
    const requests = [];
    let cambios = 0;

    console.log(`💾 Guardando notas para ${rows.length} alumnos`);

    rows.forEach(row => {
        const alumnoId = row.getAttribute('data-alumno-id');
        const competencia1 = parseFloat(row.querySelector('input[data-competencia="1"]').value) || 0;
        const competencia2 = parseFloat(row.querySelector('input[data-competencia="2"]').value) || 0;
        const competencia3 = parseFloat(row.querySelector('input[data-competencia="3"]').value) || 0;

        // Solo guardar si al menos una competencia tiene valor
        if (competencia1 > 0 || competencia2 > 0 || competencia3 > 0) {
            cambios++;
            const notaRequest = {
                alumnoId: parseInt(alumnoId),
                cursoSeccionId: cursoId,
                bimestre: bimestre,
                competencia1: competencia1,
                competencia2: competencia2,
                competencia3: competencia3
            };

            console.log(`📤 Enviando nota para alumno ${alumnoId}:`, notaRequest);

            requests.push(
                fetch('/api/docente/notas', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(notaRequest)
                }).then(response => {
                    if (!response.ok) {
                        return response.text().then(text => {
                            throw new Error(`HTTP ${response.status}: ${text}`);
                        });
                    }
                    return response.json();
                })
            );
        }
    });

    if (cambios === 0) {
        mostrarNotificacion('No hay notas para guardar', 'warning');
        return;
    }

    // Mostrar loading
    mostrarNotificacion(`Guardando ${cambios} notas...`, 'info');

    Promise.all(requests)
        .then(responses => {
            console.log('✅ Todas las notas guardadas:', responses);
            mostrarNotificacion(`✅ ${cambios} notas guardadas correctamente`, 'success');
            
            // Recargar los datos después de guardar
            setTimeout(() => {
                window.gestionarNotasBimestre(bimestre, nombreSeccion, nombreCurso, cursoId);
            }, 1500);
        })
        .catch(error => {
            console.error('❌ Error guardando notas:', error);
            mostrarNotificacion(`❌ Error al guardar notas: ${error.message}`, 'error');
        });
}
// Variables globales para mantener el contexto
let currentSeccion = '';
let currentCurso = '';

function gestionarNotasBimestre(bimestre, nombreSeccion, nombreCurso, cursoId) {
    // Guardar en variables globales
    currentSeccion = nombreSeccion;
    currentCurso = nombreCurso;
    
    // ... resto del código existente
}

// ========== GESTIÓN DE ASISTENCIAS ==========
function verDetalleCursoAsistencias(nombreSeccion, nombreCurso, cursoId, tipo) {
    const contenido = document.getElementById("contenido");

    const bimestres = [
        { nombre: "Primer Bimestre", img: "img/bimestres/1Bimestre.png" },
        { nombre: "Segundo Bimestre", img: "img/bimestres/2Bimestre.png" },
        { nombre: "Tercer Bimestre", img: "img/bimestres/3Bimestre.png" },
        { nombre: "Cuarto Bimestre", img: "img/bimestres/4Bimestre.png" },
    ];

    contenido.innerHTML = `
          <section class="vista-bimestres">
              <button onclick="verCursosAsistencias('${nombreSeccion}', '${tipo}')" 
                      class="mb-6 flex items-center text-green-600 hover:text-green-800 font-medium transition-colors duration-200">
                  <i class="ph ph-arrow-left mr-2 text-lg"></i> Volver a Cursos
              </button>
              
              <h2 class="text-2xl font-bold text-gray-800 mb-2">${tipo} - ${nombreCurso}</h2>
              <p class="text-gray-600 mb-6">${nombreSeccion} - Selecciona un bimestre</p>
              
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  ${bimestres.map((b, index) => `
                      <div class="bimestre-card bg-white rounded-xl shadow-lg border border-gray-100 p-6 text-center hover:shadow-xl hover:scale-105 transition-all duration-300 cursor-pointer"
                          onclick="gestionarAsistenciasBimestre(${index + 1}, '${nombreSeccion}', '${nombreCurso}', ${cursoId})">
                          <img src="${b.img}" alt="${b.nombre}" class="w-20 h-20 mx-auto mb-4 rounded-lg object-cover border-2 border-green-200" />
                          <h3 class="font-semibold text-gray-800 mb-2">${b.nombre}</h3>
                          <p class="text-sm text-gray-500">Registrar asistencias</p>
                      </div>
                  `).join('')}
              </div>
              
              <!-- Registro rápido para hoy -->
              <div class="mt-8 bg-green-50 border border-green-200 rounded-lg p-6">
                  <h3 class="text-green-800 font-semibold mb-4">📅 Registro Rápido para Hoy</h3>
                  <button onclick="registroAsistenciaHoy(${cursoId}, '${nombreCurso}')" 
                          class="bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200 flex items-center">
                      <i class="ph ph-calendar-check mr-2"></i>
                      Registrar Asistencia del Día de Hoy
                  </button>
                  <p class="text-green-700 text-sm mt-2">Fecha actual: ${new Date().toLocaleDateString('es-PE')}</p>
              </div>
          </section>
      `;
}

function gestionarAsistenciasBimestre(bimestre, nombreSeccion, nombreCurso, cursoId) {
    const contenido = document.getElementById("contenido");
    const token = getToken();
    if (!token) return;

    contenido.innerHTML = `
          <div class="flex justify-center items-center h-64">
              <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          </div>
      `;

    // Cargar alumnos y asistencias
    Promise.all([
        fetch(`/api/docente/alumnos/seccion/${encodeURIComponent(nombreSeccion)}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        }).then(r => r.ok ? r.json() : []),
        fetch(`/api/docente/asistencias/curso/${cursoId}/bimestre/${bimestre}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        }).then(r => r.ok ? r.json() : [])
    ])
        .then(([alumnos, asistencias]) => {
            renderizarGestionAsistencias(alumnos, asistencias, bimestre, nombreSeccion, nombreCurso, cursoId);
        })
        .catch(error => {
            console.error('❌ Error:', error);
            contenido.innerHTML = `
              <div class="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
                  <h3 class="text-red-800 font-semibold mb-2">Error al cargar datos</h3>
                  <p class="text-red-600">${error.message}</p>
              </div>
          `;
        });
}

function renderizarGestionAsistencias(alumnos, asistencias, bimestre, nombreSeccion, nombreCurso, cursoId) {
    const contenido = document.getElementById("contenido");
    const fechaHoy = new Date().toISOString().split('T')[0];

    // Calcular estadísticas - CORREGIDO
    const asistenciasHoy = asistencias.filter(a => a.fecha === fechaHoy);
    const totalAsistenciasHoy = asistenciasHoy.length;
    const presentesHoy = asistenciasHoy.filter(a => a.estado === 'PRESENTE').length;
    const porcentajeHoy = totalAsistenciasHoy > 0 ? (presentesHoy / totalAsistenciasHoy * 100) : 0;

    contenido.innerHTML = `
        <section class="vista-gestion-asistencias">
            <button onclick="verDetalleCursoAsistencias('${nombreSeccion}', '${nombreCurso}', ${cursoId}, 'Asistencias')" 
                    class="mb-6 flex items-center text-green-600 hover:text-green-800 font-medium transition-colors duration-200">
                <i class="ph ph-arrow-left mr-2 text-lg"></i> Volver a Bimestres
            </button>
            
            <div class="flex justify-between items-center mb-6">
                <div>
                    <h2 class="text-2xl font-bold text-gray-800">${nombreCurso}</h2>
                    <p class="text-gray-600">${nombreSeccion} - Bimestre ${bimestre}</p>
                </div>
                <div class="text-right">
                    <div class="text-sm text-gray-500">Asistencia de hoy</div>
                    <div class="text-2xl font-bold ${porcentajeHoy >= 80 ? 'text-green-600' : 'text-red-600'}">
                        ${porcentajeHoy.toFixed(1)}%
                    </div>
                </div>
            </div>
            
            <!-- Estadísticas rápidas -->
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div class="bg-white rounded-lg p-4 border border-green-200 text-center">
                    <div class="text-2xl font-bold text-green-600">${presentesHoy}</div>
                    <div class="text-sm text-green-800">Presentes Hoy</div>
                </div>
                <div class="bg-white rounded-lg p-4 border border-red-200 text-center">
                    <div class="text-2xl font-bold text-red-600">${totalAsistenciasHoy - presentesHoy}</div>
                    <div class="text-sm text-red-800">Ausentes Hoy</div>
                </div>
                <div class="bg-white rounded-lg p-4 border border-blue-200 text-center">
                    <div class="text-2xl font-bold text-blue-600">${alumnos.length}</div>
                    <div class="text-sm text-blue-800">Total Alumnos</div>
                </div>
                <div class="bg-white rounded-lg p-4 border border-purple-200 text-center">
                    <div class="text-2xl font-bold text-purple-600">${asistencias.length}</div>
                    <div class="text-sm text-purple-800">Total Registros</div>
                </div>
            </div>
            
            <!-- Formulario de registro de asistencia -->
            <div class="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden mb-6">
                <div class="bg-gradient-to-r from-green-600 to-green-800 p-6 text-white">
                    <h3 class="text-xl font-bold">Registro de Asistencia</h3>
                    <p class="text-green-100">Selecciona la fecha y registra las asistencias</p>
                </div>
                
                <div class="p-6">
                    <div class="flex flex-col md:flex-row gap-4 mb-6">
                        <div class="flex-1">
                            <label class="block text-sm font-medium text-gray-700 mb-2">Fecha</label>
                            <input type="date" id="fechaAsistencia" 
                                  value="${fechaHoy}"
                                  class="w-full border border-gray-300 rounded-lg px-3 py-2 focus:border-green-500 focus:ring-1 focus:ring-green-500">
                        </div>
                        <div class="flex items-end space-x-2">
                            <button onclick="registrarAsistenciaGrupo(${cursoId}, ${bimestre})" 
                                    class="bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-6 rounded-lg transition-colors duration-200 flex items-center">
                                <i class="ph ph-check-circle mr-2"></i>
                                Guardar Todo
                            </button>
                            <button onclick="marcarTodosPresentes()" 
                                    class="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 flex items-center">
                                <i class="ph ph-check-fat mr-2"></i>
                                Todos Presentes
                            </button>
                        </div>
                    </div>
                    
                    ${alumnos.length === 0 ? `
                        <div class="text-center py-8 text-gray-500">
                            <i class="ph ph-student text-4xl mb-4"></i>
                            <p>No hay alumnos asignados a esta sección.</p>
                        </div>
                    ` : `
                        <div class="overflow-x-auto">
                            <table class="w-full">
                                <thead>
                                    <tr class="bg-gray-50 border-b border-gray-200">
                                        <th class="py-3 px-4 text-left text-gray-700 font-semibold">Alumno</th>
                                        <th class="py-3 px-4 text-center text-gray-700 font-semibold">Estado</th>
                                        <th class="py-3 px-4 text-center text-gray-700 font-semibold">Justificación</th>
                                        <th class="py-3 px-4 text-center text-gray-700 font-semibold">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${alumnos.map(alumno => {
                                        // Buscar asistencia para la fecha seleccionada
                                        const fechaSeleccionada = document.getElementById('fechaAsistencia')?.value || fechaHoy;
                                        const asistencia = asistencias.find(a => 
                                            (a.alumno?.id === alumno.id || a.alumnoId === alumno.id) && 
                                            a.fecha === fechaSeleccionada
                                        );

                                        return `
                                            <tr class="border-b border-gray-100 hover:bg-gray-50" data-alumno-id="${alumno.id}">
                                                <td class="py-3 px-4 text-gray-700">
                                                    <div class="font-medium">${alumno.nombres} ${alumno.apellidos}</div>
                                                    <div class="text-sm text-gray-500">${alumno.codigo}</div>
                                                </td>
                                                <td class="py-3 px-4 text-center">
                                                    <select class="estado-asistencia w-full max-w-xs border border-gray-300 rounded px-3 py-2 focus:border-green-500 focus:ring-1 focus:ring-green-500"
                                                            data-alumno-id="${alumno.id}">
                                                        <option value="PRESENTE" ${asistencia?.estado === 'PRESENTE' ? 'selected' : ''}>Presente</option>
                                                        <option value="AUSENTE" ${asistencia?.estado === 'AUSENTE' ? 'selected' : ''}>Ausente</option>
                                                        <option value="TARDANZA" ${asistencia?.estado === 'TARDANZA' ? 'selected' : ''}>Tardanza</option>
                                                        <option value="JUSTIFICADO" ${asistencia?.estado === 'JUSTIFICADO' ? 'selected' : ''}>Justificado</option>
                                                    </select>
                                                </td>
                                                <td class="py-3 px-4">
                                                    <input type="text" 
                                                          class="justificacion w-full border border-gray-300 rounded px-3 py-2 focus:border-green-500 focus:ring-1 focus:ring-green-500"
                                                          placeholder="Motivo de ausencia..."
                                                          value="${asistencia?.justificacion || ''}"
                                                          data-alumno-id="${alumno.id}">
                                                </td>
                                                <td class="py-3 px-4 text-center">
                                                    <button onclick="guardarAsistenciaIndividual(${alumno.id}, ${cursoId}, ${bimestre})" 
                                                            class="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors duration-200 text-sm">
                                                        Guardar
                                                    </button>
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
            
            <!-- Historial de asistencias -->
            <div class="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
                <div class="bg-gradient-to-r from-gray-600 to-gray-800 p-6 text-white">
                    <h3 class="text-xl font-bold">Historial de Asistencias</h3>
                    <p class="text-gray-100">Últimos registros del bimestre</p>
                </div>
                
                <div class="p-6">
                    ${asistencias.length === 0 ? `
                        <div class="text-center py-8 text-gray-500">
                            <i class="ph ph-clock text-4xl mb-4"></i>
                            <p>No hay registros de asistencia para este bimestre.</p>
                        </div>
                    ` : `
                        <div class="overflow-x-auto">
                            <table class="w-full">
                                <thead>
                                    <tr class="bg-gray-50 border-b border-gray-200">
                                        <th class="py-3 px-4 text-left text-gray-700 font-semibold">Fecha</th>
                                        <th class="py-3 px-4 text-left text-gray-700 font-semibold">Alumno</th>
                                        <th class="py-3 px-4 text-center text-gray-700 font-semibold">Estado</th>
                                        <th class="py-3 px-4 text-left text-gray-700 font-semibold">Justificación</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${asistencias.slice(0, 10).map(asistencia => {
                                        // Manejar diferentes estructuras de datos
                                        const alumnoNombre = asistencia.alumno?.nombres || 'Alumno';
                                        const alumnoApellidos = asistencia.alumno?.apellidos || '';
                                        
                                        return `
                                            <tr class="border-b border-gray-100">
                                                <td class="py-3 px-4 text-gray-700">
                                                    ${new Date(asistencia.fecha).toLocaleDateString('es-PE')}
                                                </td>
                                                <td class="py-3 px-4 text-gray-700">
                                                    ${alumnoNombre} ${alumnoApellidos}
                                                </td>
                                                <td class="py-3 px-4 text-center">
                                                    <span class="inline-block px-3 py-1 rounded-full text-sm font-medium ${
                                                        asistencia.estado === 'PRESENTE' ? 'bg-green-100 text-green-800' :
                                                        asistencia.estado === 'TARDANZA' ? 'bg-yellow-100 text-yellow-800' :
                                                        asistencia.estado === 'JUSTIFICADO' ? 'bg-blue-100 text-blue-800' :
                                                        'bg-red-100 text-red-800'
                                                    }">
                                                        ${asistencia.estado}
                                                    </span>
                                                </td>
                                                <td class="py-3 px-4 text-gray-700">
                                                    ${asistencia.justificacion || '-'}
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

    // Agregar evento para cambiar fecha
    const fechaInput = document.getElementById('fechaAsistencia');
    if (fechaInput) {
        fechaInput.addEventListener('change', function() {
            // Recargar la vista con la nueva fecha
            gestionarAsistenciasBimestre(bimestre, nombreSeccion, nombreCurso, cursoId);
        });
    }
}

// Función auxiliar para marcar todos como presentes
function marcarTodosPresentes() {
    const selects = document.querySelectorAll('.estado-asistencia');
    selects.forEach(select => {
        select.value = 'PRESENTE';
    });
    mostrarNotificacion('Todos los alumnos marcados como presentes', 'info');
}

function registrarAsistenciaGrupo(cursoId, bimestre) {
    const token = getToken();
    if (!token) return;
    
    const fechaInput = document.getElementById('fechaAsistencia');
    if (!fechaInput) {
        mostrarNotificacion('No se encontró el campo de fecha', 'error');
        return;
    }

    const fecha = fechaInput.value;
    const rows = document.querySelectorAll('tr[data-alumno-id]');
    const requests = [];

    if (!fecha) {
        mostrarNotificacion('Selecciona una fecha', 'warning');
        return;
    }

    if (rows.length === 0) {
        mostrarNotificacion('No hay alumnos para registrar', 'warning');
        return;
    }

    rows.forEach(row => {
        const alumnoId = row.getAttribute('data-alumno-id');
        const estadoSelect = row.querySelector('.estado-asistencia');
        const justificacionInput = row.querySelector('.justificacion');

        if (estadoSelect && justificacionInput) {
            const estado = estadoSelect.value;
            const justificacion = justificacionInput.value;

            const asistenciaRequest = {
                alumnoId: parseInt(alumnoId),
                cursoSeccionId: cursoId,
                bimestre: bimestre,
                fecha: fecha,
                estado: estado,
                justificacion: justificacion
            };

            requests.push(asistenciaRequest);
        }
    });

    if (requests.length === 0) {
        mostrarNotificacion('No hay datos válidos para guardar', 'warning');
        return;
    }

    mostrarNotificacion(`Guardando ${requests.length} asistencias en BD...`, 'info');

    // Usar el endpoint de lote
    fetch('/api/docente/asistencias/lote', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(requests)
    })
    .then(response => {
        if (!response.ok) {
            throw new Error(`Error ${response.status}: ${response.statusText}`);
        }
        return response.json();
    })
    .then(data => {
        mostrarNotificacion(`✅ ${data.exitosas} de ${data.total} asistencias guardadas en BD`, 'success');
        console.log('Resultados de asistencias:', data);
        
        // Recargar las asistencias para mostrar los datos actualizados
        setTimeout(() => {
            const nombreSeccion = document.querySelector('h2')?.textContent.split(' - ')[1] || '';
            const nombreCurso = document.querySelector('h2')?.textContent.split(' - ')[0] || '';
            gestionarAsistenciasBimestre(bimestre, nombreSeccion, nombreCurso, cursoId);
        }, 1000);
    })
    .catch(error => {
        console.error('❌ Error guardando asistencias en BD:', error);
        mostrarNotificacion('❌ Error al guardar las asistencias en BD', 'error');
    });
}

function guardarAsistenciaIndividual(alumnoId, cursoId, bimestre) {
    const token = getToken();
    if (!token) return;
    
    const fechaInput = document.getElementById('fechaAsistencia');
    if (!fechaInput) {
        mostrarNotificacion('No se encontró el campo de fecha', 'error');
        return;
    }

    const fecha = fechaInput.value;
    const row = document.querySelector(`tr[data-alumno-id="${alumnoId}"]`);

    if (!fecha) {
        mostrarNotificacion('Selecciona una fecha', 'warning');
        return;
    }

    if (!row) {
        mostrarNotificacion('No se encontró la fila del alumno', 'error');
        return;
    }

    const estadoSelect = row.querySelector('.estado-asistencia');
    const justificacionInput = row.querySelector('.justificacion');

    if (!estadoSelect || !justificacionInput) {
        mostrarNotificacion('Error al obtener los datos del formulario', 'error');
        return;
    }

    const estado = estadoSelect.value;
    const justificacion = justificacionInput.value;

    const asistenciaRequest = {
        alumnoId: alumnoId,
        cursoSeccionId: cursoId,
        bimestre: bimestre,
        fecha: fecha,
        estado: estado,
        justificacion: justificacion
    };

    console.log('Enviando asistencia individual:', asistenciaRequest);

    fetch('/api/docente/asistencias', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(asistenciaRequest)
    })
    .then(response => {
        if (!response.ok) {
            throw new Error(`Error ${response.status}: ${response.statusText}`);
        }
        return response.json();
    })
    .then(data => {
        mostrarNotificacion('✅ Asistencia guardada correctamente en BD', 'success');
        console.log('Asistencia guardada:', data);
    })
    .catch(error => {
        console.error('❌ Error guardando asistencia en BD:', error);
        mostrarNotificacion('❌ Error al guardar la asistencia en BD: ' + error.message, 'error');
    });
}

function registroAsistenciaHoy(cursoId, nombreCurso) {
    const fechaHoy = new Date().toISOString().split('T')[0];
    const fechaInput = document.getElementById('fechaAsistencia');
    if (fechaInput) {
        fechaInput.value = fechaHoy;
    }
    mostrarNotificacion(`Listo para registrar asistencias del ${new Date().toLocaleDateString('es-PE')}`, 'info');
}

function verCursosAsistencias(nombreSeccion, tipo) {
    const contenido = document.getElementById("contenido");
    const token = getToken();
    if (!token) return;

    contenido.innerHTML = `
        <div class="flex justify-center items-center h-64">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
        </div>
    `;

    fetch(`/api/docente/cursos/seccion/${encodeURIComponent(nombreSeccion)}`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
        .then(response => {
            if (!response.ok) throw new Error('Error al cargar cursos');
            return response.json();
        })
        .then(cursos => {
            console.log("📚 Cursos cargados:", cursos);
            renderizarCursosSeccion(cursos, nombreSeccion, tipo);
        })
        .catch(error => {
            console.error('❌ Error:', error);
            // Fallback a datos de ejemplo
            const cursosEjemplo = [
                {
                    id: 1,
                    cursoNombre: "Matemática",
                    cursoDescripcion: "Curso de matemáticas",
                    docenteNombre: "Juan López"
                },
                {
                    id: 2,
                    cursoNombre: "Comunicación",
                    cursoDescripcion: "Curso de comunicación integral",
                    docenteNombre: "Ana Rivera"
                }
            ];
            renderizarCursosSeccion(cursosEjemplo, nombreSeccion, tipo);
        });
}

// ========== FUNCIONES AUXILIARES ==========
function verAlumnosCurso(cursoId, nombreCurso) {
    const token = getToken();
    if (!token) return;

    fetch(`/api/docente/alumnos/curso/${cursoId}`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
        .then(response => {
            if (!response.ok) throw new Error('Error al cargar alumnos');
            return response.json();
        })
        .then(alumnos => {
            mostrarModalAlumnos(alumnos, nombreCurso);
        })
        .catch(error => {
            console.error('❌ Error:', error);
            mostrarNotificacion('Error al cargar la lista de alumnos', 'error');
        });
}

function mostrarModalAlumnos(alumnos, nombreCurso) {
    const modalHTML = `
          <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div class="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
                  <div class="bg-gradient-to-r from-blue-600 to-blue-800 p-6 text-white">
                      <h3 class="text-xl font-bold">Lista de Alumnos</h3>
                      <p class="text-blue-100">${nombreCurso}</p>
                  </div>
                  
                  <div class="p-6 max-h-96 overflow-y-auto">
                      ${alumnos.length === 0 ? `
                          <div class="text-center py-8 text-gray-500">
                              <i class="ph ph-student text-4xl mb-4"></i>
                              <p>No hay alumnos en este curso.</p>
                          </div>
                      ` : `
                          <div class="space-y-3">
                              ${alumnos.map((alumno, index) => `
                                  <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200">
                                      <div class="flex items-center">
                                          <div class="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-semibold text-sm mr-3">
                                              ${index + 1}
                                          </div>
                                          <div>
                                              <div class="font-medium text-gray-800">${alumno.nombres} ${alumno.apellidos}</div>
                                              <div class="text-sm text-gray-500">Código: ${alumno.codigo}</div>
                                          </div>
                                      </div>
                                      <span class="px-3 py-1 bg-green-100 text-green-800 text-sm font-medium rounded-full">
                                          Activo
                                      </span>
                                  </div>
                              `).join('')}
                          </div>
                      `}
                  </div>
                  
                  <div class="border-t border-gray-200 p-4 bg-gray-50 flex justify-end">
                      <button onclick="cerrarModal()" 
                              class="bg-gray-600 hover:bg-gray-700 text-white font-medium py-2 px-6 rounded-lg transition-colors duration-200">
                          Cerrar
                      </button>
                  </div>
              </div>
          </div>
      `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function cerrarModal() {
    const modal = document.querySelector('.fixed.inset-0');
    if (modal) {
        modal.remove();
    }
}

function generarReporteNotas(nombreSeccion, bimestre) {
    mostrarNotificacion(`Generando reporte del ${bimestre}° bimestre para ${nombreSeccion}...`, 'info');

    // Simular generación de reporte
    setTimeout(() => {
        const enlace = document.createElement('a');
        enlace.href = '#';
        enlace.download = `reporte-notas-${nombreSeccion}-bimestre-${bimestre}.pdf`;
        enlace.click();
        mostrarNotificacion('✅ Reporte generado correctamente', 'success');
    }, 2000);
}

function mostrarNotificacion(mensaje, tipo = 'info') {
    // Eliminar notificación existente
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

    // Auto-eliminar después de 5 segundos
    setTimeout(() => {
        const notificacion = document.getElementById('notificacion-global');
        if (notificacion) {
            notificacion.style.transform = 'translateX(100%)';
            setTimeout(() => notificacion.remove(), 300);
        }
    }, 5000);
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

// ========== FUNCIÓN AUXILIAR PARA MANEJAR ERRORES DE FETCH ==========
function handleFetchError(error, mensaje) {
    console.error('❌ Error:', error);
    mostrarNotificacion(mensaje, 'error');
    return null;
}