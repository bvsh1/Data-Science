// =============================================================================
// ENRUTADOR DE PESTAÑAS E INICIALIZACIÓN GLOBAL
// =============================================================================

function switchTab(tabId) {
    ['monitor', 'benchmarks', 'generalizacion', 'explicabilidad', 'figuras'].forEach(t => {
        const view = document.getElementById('view-' + t);
        const btn = document.getElementById('tab-btn-' + t);
        if (t === tabId) {
            view.classList.remove('hidden');
            btn.classList.add('active');
        } else {
            view.classList.add('hidden');
            btn.classList.remove('active');
        }
    });

    if (tabId === 'benchmarks') {
        if (typeof initBenchmarkCharts === 'function') initBenchmarkCharts();
    } else if (tabId === 'generalizacion') {
        if (typeof initAblationChart === 'function') initAblationChart();
    } else if (tabId === 'explicabilidad') {
        if (typeof initImportanceChart === 'function') initImportanceChart();
        if (typeof renderStabilityTable === 'function') renderStabilityTable();
    } else if (tabId === 'figuras') {
        if (typeof renderGallery === 'function') renderGallery('all');
    }

    if (window.lucide) {
        lucide.createIcons();
    }
}

// Inicializar vistas, controles y simulación al cargar
document.addEventListener('DOMContentLoaded', () => {
    // 1. Inicializar iconos Lucide
    if (window.lucide) {
        lucide.createIcons();
    }

    // 2. Inicializar controles de sonido
    if (typeof initSoundControls === 'function') {
        initSoundControls();
    }

    // 3. Renderizar galería de figuras
    if (typeof renderGallery === 'function') {
        renderGallery('all');
    }

    // 4. Iniciar bucle de simulación
    if (typeof tick === 'function') {
        simTimer = setInterval(tick, simInterval);
    }

    // 5. Registro de inicio en el SOC
    if (typeof addSocLog === 'function') {
        addSocLog('[INICIALIZACIÓN] Aplicación modular vinculada exitosamente con deliverables y figuras de notebooks.', 'info');
    }
});
