// ============================================================
// Encuesta Curiosa - Lógica principal
// ============================================================

(function () {
    'use strict';

    // --- Inicializar Supabase ---
    const supabase = window.supabase.createClient(
        CONFIG.supabaseUrl,
        CONFIG.supabaseKey
    );

    // --- Referencias del DOM ---
    const $ = (sel) => document.querySelector(sel);
    const $$ = (sel) => document.querySelectorAll(sel);

    const screens = {
        start: $('#screen-start'),
        survey: $('#screen-survey'),
        success: $('#screen-success'),
        results: $('#screen-results'),
    };

    const formStart = $('#form-start');
    const inputNombre = $('#input-nombre');
    const errorNombre = $('#error-nombre');

    const formSurvey = $('#form-survey');
    const greetingName = $('#greeting-name');
    const errorComida = $('#error-comida');
    const errorActividad = $('#error-actividad');
    const btnBack = $('#btn-back');

    const toast = $('#toast');
    const statsHeader = $('#stats-header');

    // Results
    const tableBody = $('#table-body');
    const searchInput = $('#search-input');
    const pageSizeSelect = $('#page-size-select');
    const prevPageBtn = $('#prev-page');
    const nextPageBtn = $('#next-page');
    const pageInfo = $('#page-info');
    const statTotal = $('#stat-total');
    const statComida = $('#stat-comida-mas');
    const statActividad = $('#stat-actividad-mas');

    // --- Estado ---
    let currentPage = 1;
    let pageSize = 10;
    let searchQuery = '';
    let allRecords = [];

    // --- Utilidad: mostrar pantalla ---
    function showScreen(name) {
        Object.keys(screens).forEach((key) => {
            screens[key].classList.toggle('active', key === name);
        });
    }

    // --- Utilidad: toast ---
    function showToast(message, type = 'success') {
        toast.textContent = message;
        toast.className = `toast ${type}`;
        toast.classList.add('show');
        clearTimeout(toast._timeout);
        toast._timeout = setTimeout(() => {
            toast.classList.remove('show');
        }, 3500);
    }

    // --- Utilidad: limpiar errores ---
    function clearErrors() {
        errorNombre.textContent = '';
        errorComida.textContent = '';
        errorActividad.textContent = '';
    }

    // --- Validar nombre ---
    function validateNombre(nombre) {
        const trimmed = nombre.trim();
        if (!trimmed) {
            errorNombre.textContent = 'Por favor ingresa tu nombre.';
            return false;
        }
        if (trimmed.length < 2) {
            errorNombre.textContent = 'El nombre debe tener al menos 2 caracteres.';
            return false;
        }
        errorNombre.textContent = '';
        return true;
    }

    // --- Validar encuesta ---
    function validateSurvey() {
        let valid = true;

        const comida = document.querySelector('input[name="comida"]:checked');
        if (!comida) {
            errorComida.textContent = 'Selecciona una opción.';
            valid = false;
        } else {
            errorComida.textContent = '';
        }

        const actividad = document.querySelector('input[name="actividad"]:checked');
        if (!actividad) {
            errorActividad.textContent = 'Selecciona una opción.';
            valid = false;
        } else {
            errorActividad.textContent = '';
        }

        return valid;
    }

    // --- Resetear formulario de encuesta ---
    function resetSurveyForm() {
        document.querySelectorAll('input[name="comida"]').forEach((r) => (r.checked = false));
        document.querySelectorAll('input[name="actividad"]').forEach((r) => (r.checked = false));
        clearErrors();
    }

    // --- Guardar respuesta en Supabase ---
    async function saveResponse(nombre, comida, actividad) {
        const { data, error } = await supabase
            .from(CONFIG.tableName)
            .insert([
                {
                    nombre_participante: nombre,
                    comida_favorita: comida,
                    actividad_favorita: actividad,
                },
            ])
            .select();

        if (error) throw error;
        return data;
    }

    // --- Cargar todos los registros ---
    async function loadRecords() {
        try {
            const { data, error } = await supabase
                .from(CONFIG.tableName)
                .select('*')
                .order('fecha_registro', { ascending: false });

            if (error) throw error;
            allRecords = data || [];
            updateStats();
            applyFilters();
            updateHeaderStats();
        } catch (err) {
            console.error('Error al cargar registros:', err);
            showToast('Error al cargar los registros.', 'error');
        }
    }

    // --- Actualizar estadísticas generales ---
    function updateStats() {
        statTotal.textContent = allRecords.length;

        if (allRecords.length === 0) {
            statComida.textContent = '-';
            statActividad.textContent = '-';
            return;
        }

        const comidaCount = {};
        const actividadCount = {};

        allRecords.forEach((r) => {
            comidaCount[r.comida_favorita] = (comidaCount[r.comida_favorita] || 0) + 1;
            actividadCount[r.actividad_favorita] = (actividadCount[r.actividad_favorita] || 0) + 1;
        });

        statComida.textContent = Object.entries(comidaCount).sort((a, b) => b[1] - a[1])[0][0];
        statActividad.textContent = Object.entries(actividadCount).sort((a, b) => b[1] - a[1])[0][0];
    }

    // --- Actualizar badge del header ---
    function updateHeaderStats() {
        statsHeader.textContent = `${allRecords.length} respuesta${allRecords.length !== 1 ? 's' : ''}`;
    }

    // --- Aplicar filtros y paginación ---
    function applyFilters() {
        const query = searchQuery.toLowerCase().trim();
        let filtered = allRecords;

        if (query) {
            filtered = allRecords.filter((r) =>
                r.nombre_participante.toLowerCase().includes(query)
            );
        }

        const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
        if (currentPage > totalPages) currentPage = totalPages;

        const start = (currentPage - 1) * pageSize;
        const end = start + pageSize;
        const pageData = filtered.slice(start, end);

        renderTable(pageData, start);
        renderPagination(totalPages, filtered.length);
    }

    // --- Renderizar tabla ---
    function renderTable(records, startIndex) {
        if (records.length === 0) {
            tableBody.innerHTML = `
                <tr class="table-empty">
                    <td colspan="5">No se encontraron registros.</td>
                </tr>
            `;
            return;
        }

        tableBody.innerHTML = records
            .map((r, i) => {
                const fecha = new Date(r.fecha_registro);
                const fechaStr = fecha.toLocaleDateString('es-PE', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                });
                const horaStr = fecha.toLocaleTimeString('es-PE', {
                    hour: '2-digit',
                    minute: '2-digit',
                });

                return `
                    <tr>
                        <td class="td-num">${startIndex + i + 1}</td>
                        <td class="td-name">${escapeHtml(r.nombre_participante)}</td>
                        <td>${escapeHtml(r.comida_favorita)}</td>
                        <td>${escapeHtml(r.actividad_favorita)}</td>
                        <td class="td-date">${fechaStr} ${horaStr}</td>
                    </tr>
                `;
            })
            .join('');
    }

    // --- Renderizar paginación ---
    function renderPagination(totalPages, totalFiltered) {
        pageInfo.textContent = `Página ${currentPage} de ${totalPages} (${totalFiltered} registros)`;
        prevPageBtn.disabled = currentPage <= 1;
        nextPageBtn.disabled = currentPage >= totalPages;
    }

    // --- Escape básico para HTML ---
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // ============================================================
    // EVENTOS
    // ============================================================

    // --- Pantalla 1: Iniciar encuesta ---
    formStart.addEventListener('submit', (e) => {
        e.preventDefault();
        const nombre = inputNombre.value;

        if (!validateNombre(nombre)) return;

        greetingName.textContent = `¡Hola, ${nombre.trim()}!`;
        resetSurveyForm();
        showScreen('survey');
    });

    // --- Botón Volver (de encuesta a inicio) ---
    btnBack.addEventListener('click', () => {
        showScreen('start');
    });

    // --- Pantalla 2: Enviar respuestas ---
    formSurvey.addEventListener('submit', async (e) => {
        e.preventDefault();

        const nombre = inputNombre.value.trim();
        if (!validateNombre(nombre)) {
            showScreen('start');
            return;
        }

        if (!validateSurvey()) return;

        const comida = document.querySelector('input[name="comida"]:checked').value;
        const actividad = document.querySelector('input[name="actividad"]:checked').value;

        // Mostrar estado de carga
        const submitBtn = formSurvey.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Enviando...';
        submitBtn.disabled = true;

        try {
            await saveResponse(nombre, comida, actividad);
            showToast('¡Respuestas guardadas con éxito!');
            document.getElementById('success-message').textContent =
                `Gracias, ${nombre}. Tus respuestas han sido registradas.`;
            showScreen('success');
            await loadRecords();
        } catch (err) {
            console.error(err);
            showToast('Error al guardar. Revisa tu conexión a Supabase.', 'error');
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });

    // --- Pantalla 3: Nueva encuesta / Ver resultados ---
    document.getElementById('btn-new-survey').addEventListener('click', () => {
        inputNombre.value = '';
        clearErrors();
        resetSurveyForm();
        showScreen('start');
    });

    document.getElementById('btn-view-results').addEventListener('click', () => {
        currentPage = 1;
        searchQuery = '';
        searchInput.value = '';
        showScreen('results');
        applyFilters();
    });

    document.getElementById('btn-back-home').addEventListener('click', () => {
        inputNombre.value = '';
        clearErrors();
        resetSurveyForm();
        showScreen('start');
    });

    // --- Búsqueda en tabla ---
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        currentPage = 1;
        applyFilters();
    });

    // --- Cambio de tamaño de página ---
    pageSizeSelect.addEventListener('change', (e) => {
        pageSize = parseInt(e.target.value, 10);
        currentPage = 1;
        applyFilters();
    });

    // --- Paginación ---
    prevPageBtn.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            applyFilters();
        }
    });

    nextPageBtn.addEventListener('click', () => {
        const query = searchQuery.toLowerCase().trim();
        const filtered = query
            ? allRecords.filter((r) => r.nombre_participante.toLowerCase().includes(query))
            : allRecords;
        const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
        if (currentPage < totalPages) {
            currentPage++;
            applyFilters();
        }
    });

    // --- Inicialización ---
    async function init() {
        try {
            await loadRecords();
        } catch (err) {
            console.warn('No se pudieron cargar los registros iniciales:', err);
        }
    }

    init();
})();
