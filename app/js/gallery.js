// =============================================================================
// GALERÍA DE FIGURAS OFICIALES CRISP-DM Y MODAL DE ZOOM
// =============================================================================

        // -------------------------------------------------------------
        // PESTAÑA 5: GALERÍA DE FIGURAS OFICIALES
        // -------------------------------------------------------------
        const FIGURES_CATALOG = [
            {
                id: '01_fig01',
                stage: '01_eda',
                title: 'Distribución de Clases en Particiones (Train vs Test)',
                path: '../deliverables/figuras/01_fig01.png',
                caption: 'Muestra el desbalance severo en la prueba oficial: mientras entrenamiento está balanceado (~33% cada clase), la prueba oficial contiene un 9% de benigno y un 91% de ataques DDoS.'
            },
            {
                id: '01_fig02',
                stage: '01_eda',
                title: 'Banderas TCP y Protocolos por Clase',
                path: '../deliverables/figuras/01_fig02.png',
                caption: 'Mapa de calor mostrando el poder de separación: DDoS UDP tiene 100% protocolo UDP y banderas 0; DDoS SYN tiene 87% de bandera SYN activa y 100% TCP.'
            },
            {
                id: '01_fig03',
                stage: '01_eda',
                title: 'Distribución de Variables Clave por Clase',
                path: '../deliverables/figuras/01_fig03.png',
                caption: 'Distribución log(1+x) de Header_Length, Rate, Tot size, Std, Variance e IAT. Evidencia cómo los ataques tienen varianza nula y tamaños de trama estrictamente fijos (54B y 50B).'
            },
            {
                id: '01_fig04',
                stage: '01_eda',
                title: 'Matriz de Correlación de Pearson',
                path: '../deliverables/figuras/01_fig04.png',
                caption: 'Matriz de correlación absoluta usada para descartar variables colineales (>0.98), eliminando redundancias como Srate con Rate, y TCP/UDP con Protocol Type.'
            },
            {
                id: '02_fig01',
                stage: '02_fe',
                title: 'Poder Discriminante Individual (Exactitud Balanceada)',
                path: '../deliverables/figuras/02_fig01.png',
                caption: 'Evaluación de variables usadas individualmente: AVG (99.26%), Tot size (99.15%), Max (98.61%), Tot sum (98.04%) y Min (97.56%) lideran la capacidad de separación.'
            },
            {
                id: '03_fig01',
                stage: '03_base',
                title: 'Prueba Oficial: Matriz de Confusión Binaria (V1 vs V2)',
                path: '../deliverables/figuras/03_fig01.png',
                caption: 'Evidencia del sesgo de variantes: el modelo V1 (entrenado solo con SYN) falla catastróficamente ante UDP flood dejando 206.141 ataques sin detectar.'
            },
            {
                id: '03_fig02',
                stage: '03_base',
                title: 'Prueba Oficial: Matriz de Confusión Multiclase (Línea Base)',
                path: '../deliverables/figuras/03_fig02.png',
                caption: 'Comparación de Regresión Logística frente al Árbol de Decisión: ambos modelos superan el 99.8% de precisión cuando se entrenan con ambas variantes de DDoS.'
            },
            {
                id: '03_fig03',
                stage: '03_base',
                title: 'Variables Utilizadas por el Árbol Multiclase',
                path: '../deliverables/figuras/03_fig03.png',
                caption: 'Importancia interna del árbol con profundidad 4: Tot size (49.6%) y syn_flag_number (48.96%) dominan casi la totalidad de las decisiones del modelo.'
            },
            {
                id: '04_fig01',
                stage: '04_final',
                title: 'Comparativa de Modelos Finales: F1 Macro',
                path: '../deliverables/figuras/04_fig01.png',
                caption: 'Rendimiento comparativo en prueba oficial: LightGBM y XGBoost superan a los modelos lineales y a Random Forest con F1 Macro > 0.997 y 0 falsas alarmas.'
            },
            {
                id: '04_fig02',
                stage: '04_final',
                title: 'Matriz de Confusión del Mejor Modelo (LightGBM)',
                path: '../deliverables/figuras/04_fig02.png',
                caption: 'Desempeño del mejor ensamble (LightGBM): 1.000 recall en benigno (0 falsos positivos sobre 37.607 flujos) y 0.998 en DDoS SYN y 1.000 en DDoS UDP.'
            },
            {
                id: '04_fig03',
                stage: '04_final',
                title: 'Importancia por Permutación (LightGBM)',
                path: '../deliverables/figuras/04_fig03.png',
                caption: 'Explicabilidad independiente del algoritmo: Variance y Rate encabezan el impacto en la predicción, mostrando que el boosting aprende a identificar la regularidad artificial del ataque.'
            },
            {
                id: '04_fig04',
                stage: '04_final',
                title: 'Importancia vs Estabilidad de Variables (KS Medio)',
                path: '../deliverables/figuras/04_fig04.png',
                caption: 'Prueba de robustez conceptual: identifica qué variables tienen alto poder predictivo pero baja deriva temporal entre Train y Test.'
            },
            {
                id: '04_fig05',
                stage: '04_final',
                title: 'Estudio de Ablación de la Homologación',
                path: '../deliverables/figuras/04_fig05.png',
                caption: 'Impacto de corregir las discrepancias de extractores: alinear longitud de cabeceras (+34B) y eliminar banderas SYN/ACK corruptas recupera el F1 cruzado de 0.245 a 0.480.'
            },
            {
                id: '04_fig06',
                stage: '04_final',
                title: 'Degradación Cruzada (Mismo Dominio vs Cruzado)',
                path: '../deliverables/figuras/04_fig06.png',
                caption: 'Visualización de la severa pérdida de generalización al transferir modelos entrenados en red tradicional hacia entornos médicos IoMT (-63.5%).'
            },
            {
                id: '04_fig07',
                stage: '04_final',
                title: 'Matrices de Confusión Cruzadas (IoMT ↔ Tradicional)',
                path: '../deliverables/figuras/04_fig07.png',
                caption: 'Detalle del colapso cruzado: el modelo tradicional clasifica erróneamente el 97.2% de los ataques DDoS UDP en IoMT como Benignos.'
            },
            {
                id: '04_fig08',
                stage: '04_final',
                title: 'Cambio de Distribución entre IoMT y Red Tradicional',
                path: '../deliverables/figuras/04_fig08.png',
                caption: 'Estadística KS de variables comunes entre CICIoMT2024 y CIC-DDoS2019, evidenciando las enormes diferencias en tasas y longitudes por extractor.'
            },
            {
                id: '05_fig01',
                stage: '05_mlp',
                title: 'Matriz de Confusión — Red Neuronal (MLP)',
                path: '../deliverables/figuras/05_fig01.png',
                caption: 'Matriz de confusión multiclase en los 415.658 flujos de prueba oficial: el MLP alcanza 99.99% de Recall en Benigno (solo 3 falsas alarmas), 99.70% en SYN y 99.94% en UDP.'
            },
            {
                id: '05_fig02',
                stage: '05_mlp',
                title: 'Comparativa General: Red Neuronal vs Modelos de Árboles',
                path: '../deliverables/figuras/05_fig02.png',
                caption: 'Comparativa de F1 Macro en prueba oficial: el Perceptrón Multicapa (0.9966) supera a la Regresión Logística y al Árbol de Decisión, compitiendo de cerca con Random Forest (0.9968) y Boosting (0.9974).'
            }
        ];

        function renderGallery(filter = 'all') {
            const grid = document.getElementById('gallery-grid');
            grid.innerHTML = '';

            const filtered = filter === 'all' ? FIGURES_CATALOG : FIGURES_CATALOG.filter(f => f.stage === filter);

            filtered.forEach(fig => {
                const card = document.createElement('div');
                card.className = 'bg-slate-950 border border-slate-800 rounded-xl overflow-hidden hover:border-slate-700 transition flex flex-col justify-between group shadow-md';
                card.innerHTML = `
                    <div class="relative overflow-hidden cursor-pointer bg-slate-900 aspect-video flex items-center justify-center p-2" onclick="openImageModal('${fig.title}', '${fig.path}', '${fig.caption}')">
                        <img src="${fig.path}" alt="${fig.title}" class="max-h-full max-w-full object-contain group-hover:scale-105 transition duration-300">
                        <div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                            <span class="px-3 py-1.5 bg-slate-900/90 text-cyan-400 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow">
                                <i data-lucide="zoom-in" class="w-4 h-4"></i> Ampliar
                            </span>
                        </div>
                    </div>
                    <div class="p-4 border-t border-slate-800/80 flex-1 flex flex-col justify-between">
                        <div>
                            <div class="flex items-center justify-between mb-1">
                                <span class="text-[10px] uppercase font-mono text-cyan-400 font-semibold">${fig.id}</span>
                                <span class="text-[9px] uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">${fig.stage}</span>
                            </div>
                            <h4 class="text-xs font-bold text-white mb-1.5 line-clamp-1">${fig.title}</h4>
                            <p class="text-[11px] text-slate-400 line-clamp-3 leading-relaxed">${fig.caption}</p>
                        </div>
                    </div>
                `;
                grid.appendChild(card);
            });

            lucide.createIcons();
        }

        function filterGallery(stage) {
            document.querySelectorAll('.gallery-filter-btn').forEach(b => b.classList.remove('active-filter', 'bg-cyan-600', 'text-white'));
            renderGallery(stage);
        }

        function openImageModal(title, path, caption) {
            document.getElementById('modal-title').innerText = title;
            document.getElementById('modal-img').src = path;
            document.getElementById('modal-caption').innerText = caption;
            document.getElementById('image-modal').classList.remove('hidden');
        }

        function closeImageModal() {
            document.getElementById('image-modal').classList.add('hidden');
        }

