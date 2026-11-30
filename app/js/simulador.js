// =============================================================================
// MOTOR DE SIMULACIÓN EN TIEMPO REAL, TELEMETRÍA E INFERENCIA SOC
// =============================================================================

        let isSimRunning = true;
        let simInterval = 1000;
        let simTimer = null;
        
        // Estado del generador de tráfico y forzado
        let currentTrafficType = 'BENIGN';
        let currentTrafficTicksLeft = 8;

        // Variables de Forzado de Ataques y Aleatoriedad
        let forcedAttackMode = 'NONE'; // 'NONE' (estocástico aleatorio), 'DDOS_SYN', 'DDOS_UDP', 'MIXED'
        let forcedTicksRemaining = 0; // > 0 ticks restantes, -1 permanente
        let spontaneousAttackRate = 0.45; // frecuencia de ataques espontáneos en modo automático (45%)

        // Elementos DOM
        const statusBadge = document.getElementById('status-badge');
        const statusText = document.getElementById('status-text');
        const scenarioSelect = document.getElementById('scenario-select');
        const toggleSimBtn = document.getElementById('toggle-sim-btn');
        const simBtnLabel = document.getElementById('sim-btn-label');
        const playIcon = document.getElementById('play-icon');
        const speedRange = document.getElementById('speed-range');
        const speedLabel = document.getElementById('speed-label');
        const trafficStateBadge = document.getElementById('traffic-state-badge');
        const socLogContainer = document.getElementById('soc-log-container');

        const forcedStatusPill = document.getElementById('forced-status-pill');
        const forcedDurationSelect = document.getElementById('forced-duration-select');
        const autoAttackFreqSelect = document.getElementById('auto-attack-freq-select');

        // Feature Elements
        const featTotSize = document.getElementById('feat-tot-size');
        const featSyn = document.getElementById('feat-syn');
        const featRate = document.getElementById('feat-rate');
        const featProto = document.getElementById('feat-proto');
        const protoName = document.getElementById('proto-name');
        const featVar = document.getElementById('feat-var');
        const featAck = document.getElementById('feat-ack');

        const traceStep1 = document.getElementById('trace-step-1');
        const traceStep2 = document.getElementById('trace-step-2');
        const traceConclusion = document.getElementById('trace-conclusion');

        // -------------------------------------------------------------
        // CONTROL DE FORZADO DE ATAQUES & SIMULACIÓN ESTOCÁSTICA
        // -------------------------------------------------------------
        function triggerForcedAttack(type) {
            const duration = forcedDurationSelect ? parseInt(forcedDurationSelect.value, 10) : 10;
            forcedAttackMode = type;
            forcedTicksRemaining = duration;

            const names = {
                'DDOS_SYN': 'DDoS SYN Flood (54B @ 11.3 pkts/s)',
                'DDOS_UDP': 'DDoS UDP Flood (50B @ >20k pkts/s)',
                'MIXED': 'Ataque Multivector (SYN + UDP Alternados)'
            };
            const durText = duration === -1 ? 'modo continuo permanente' : duration + ' ticks';
            addSocLog('[CONTROL FORZADO] ¡Ataque forzado activado!: ' + (names[type] || type) + ' durante ' + durText + '.', 'alert');
            updateForcedStateBadge();

            // Si la simulación estaba en pausa, ejecutar un tick inmediato para feedback en vivo
            if (!isSimRunning) {
                processVector(generateTelemetryVector());
            }
        }

        function resetToRandomStochastic() {
            forcedAttackMode = 'NONE';
            forcedTicksRemaining = 0;
            currentTrafficType = 'BENIGN';
            currentTrafficTicksLeft = Math.floor(Math.random() * 8) + 6;
            addSocLog('[CONTROL FORZADO] Ataque forzado cancelado. Retomando aleatoriedad estocástica natural.', 'info');
            updateForcedStateBadge();
            if (!isSimRunning) {
                processVector(generateTelemetryVector());
            }
        }

        function updateSpontaneousRate() {
            if (autoAttackFreqSelect) {
                spontaneousAttackRate = parseFloat(autoAttackFreqSelect.value);
                addSocLog('[SIMULADOR] Frecuencia de ataques automáticos aleatorios fijada en ' + (spontaneousAttackRate * 100).toFixed(0) + '%.', 'info');
            }
        }

        function updateForcedStateBadge() {
            if (!forcedStatusPill) return;

            if (forcedAttackMode === 'NONE') {
                forcedStatusPill.className = 'text-[10px] px-2.5 py-0.5 rounded-full border bg-emerald-500/10 text-emerald-400 border-emerald-500/30 font-mono font-semibold flex items-center gap-1.5';
                forcedStatusPill.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> Aleatorio Activo';
            } else {
                const countText = forcedTicksRemaining === -1 ? 'Continuo' : forcedTicksRemaining + ' ticks';
                if (forcedAttackMode === 'DDOS_SYN') {
                    forcedStatusPill.className = 'text-[10px] px-2.5 py-0.5 rounded-full border bg-amber-500/20 text-amber-300 border-amber-500/40 font-mono font-bold flex items-center gap-1.5 alert-syn';
                    forcedStatusPill.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping"></span> Forzado: SYN (' + countText + ')';
                } else if (forcedAttackMode === 'DDOS_UDP') {
                    forcedStatusPill.className = 'text-[10px] px-2.5 py-0.5 rounded-full border bg-red-500/20 text-red-300 border-red-500/40 font-mono font-bold flex items-center gap-1.5 alert-udp';
                    forcedStatusPill.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-red-400 animate-ping"></span> Forzado: UDP (' + countText + ')';
                } else if (forcedAttackMode === 'MIXED') {
                    forcedStatusPill.className = 'text-[10px] px-2.5 py-0.5 rounded-full border bg-purple-500/20 text-purple-300 border-purple-500/40 font-mono font-bold flex items-center gap-1.5';
                    forcedStatusPill.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-purple-400 animate-ping"></span> Forzado: Mixto (' + countText + ')';
                }
            }
        }

        // -------------------------------------------------------------
        // CONFIGURACIÓN DE CHART.JS (TELEMETRÍA EN VIVO)
        // -------------------------------------------------------------
        const liveCtx = document.getElementById('liveChart').getContext('2d');
        const MAX_POINTS = 35;
        const initialPoints = Array(MAX_POINTS).fill(1.65);
        const emptyLabels = Array(MAX_POINTS).fill('');

        const liveChart = new Chart(liveCtx, {
            type: 'line',
            data: {
                labels: emptyLabels,
                datasets: [
                    {
                        label: 'Tasa de Flujo (Rate pkts/s)',
                        data: [...initialPoints],
                        borderColor: '#06b6d4',
                        backgroundColor: 'rgba(6, 182, 212, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.35,
                        pointRadius: 0
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: { duration: 300 },
                scales: {
                    x: { display: false },
                    y: {
                        grid: { color: 'rgba(51, 65, 85, 0.35)' },
                        ticks: { color: '#94a3b8', font: { family: 'monospace' } },
                        beginAtZero: true
                    }
                },
                plugins: {
                    legend: { display: false }
                }
            }
        });

        // -------------------------------------------------------------
        // MOTOR DE SIMULACIÓN Y GENERACIÓN ESTOCÁSTICA REALISTA
        // (Calibrado con las medianas de la Sección 5 del Notebook 01)
        // -------------------------------------------------------------
        function generateTelemetryVector() {
            // 1. PRIORIDAD: Si hay un ataque forzado activo
            if (forcedAttackMode !== 'NONE') {
                let typeToEmit = forcedAttackMode;
                if (forcedAttackMode === 'MIXED') {
                    // Alterna entre SYN y UDP en cada tick
                    typeToEmit = (forcedTicksRemaining % 2 === 0) ? 'DDOS_SYN' : 'DDOS_UDP';
                }

                if (forcedTicksRemaining > 0) {
                    forcedTicksRemaining--;
                    if (forcedTicksRemaining === 0) {
                        // Al concluir la ráfaga forzada, retornar automáticamente al modo estocástico
                        forcedAttackMode = 'NONE';
                        currentTrafficType = 'BENIGN';
                        currentTrafficTicksLeft = Math.floor(Math.random() * 8) + 6;
                        addSocLog('[CONTROL FORZADO] Ráfaga forzada completada. Retomando aleatoriedad automática.', 'info');
                    }
                }
                updateForcedStateBadge();
                return createVectorByType(typeToEmit);
            }

            // 2. MODO ESTOCÁSTICO AUTOMÁTICO (Aleatoriedad Natural)
            if (currentTrafficTicksLeft <= 0) {
                const r = Math.random();
                const benignProb = Math.max(0.01, 1 - spontaneousAttackRate);
                const synProb = spontaneousAttackRate * 0.55;

                if (r < benignProb) {
                    currentTrafficType = 'BENIGN';
                    currentTrafficTicksLeft = Math.floor(Math.random() * 8) + 6; // 6 a 14 ticks de benigno
                } else if (r < benignProb + synProb) {
                    currentTrafficType = 'DDOS_SYN';
                    currentTrafficTicksLeft = Math.floor(Math.random() * 6) + 4; // 4 a 9 ticks de ataque SYN
                } else {
                    currentTrafficType = 'DDOS_UDP';
                    currentTrafficTicksLeft = Math.floor(Math.random() * 6) + 4; // 4 a 10 ticks de ataque UDP
                }
            } else {
                currentTrafficTicksLeft--;
            }

            updateForcedStateBadge();
            return createVectorByType(currentTrafficType);
        }

        function createVectorByType(type) {
            let totSize, rate, syn, ack, proto, variance, std;

            if (type === 'BENIGN') {
                // Benigno IoMT: Mediana Tot size = 80.8B, AVG = 83B, Rate = 1.65 pkts/s, Std = 17.2, ACK=1, TCP=1
                totSize = +(Math.random() * 40 + 70).toFixed(1);
                rate = +(Math.random() * 2.5 + 0.8).toFixed(2);
                syn = 0.0;
                ack = 1.0;
                proto = 6;
                variance = +(Math.random() * 0.4 + 0.2).toFixed(3);
                std = +(Math.random() * 15 + 10).toFixed(1);
            } else if (type === 'DDOS_SYN') {
                // DDoS SYN: Mediana Tot size = 54.0B (14E+20IP+20TCP), Rate = 11.29 pkts/s, SYN=1, ACK=0, Std = 0
                totSize = 54.0;
                rate = +(Math.random() * 8 + 9.5).toFixed(2);
                syn = 1.0;
                ack = 0.0;
                proto = 6;
                variance = 0.000;
                std = 0.0;
            } else if (type === 'DDOS_UDP') {
                // DDoS UDP: Mediana Tot size = 50.0B, Rate = 20,335 pkts/s!, UDP=17, SYN=0, ACK=0, Std = 0
                totSize = 50.0;
                rate = +(Math.random() * 6000 + 18000).toFixed(1);
                syn = 0.0;
                ack = 0.0;
                proto = 17;
                variance = 0.000;
                std = 0.0;
            } else if (type === 'ENTERPRISE') {
                // Red Tradicional CIC-DDoS2019 sin cabecera alineada (payload 0B)
                totSize = +(Math.random() * 20 + 20).toFixed(1);
                rate = +(Math.random() * 30 + 15).toFixed(2);
                syn = 0.0; // por el bug de CICFlowMeter-V3
                ack = 1.0;
                proto = 6;
                variance = 0.005;
                std = 0.5;
            }

            return { totSize, rate, syn, ack, proto, variance, std, realClass: type };
        }

        // -------------------------------------------------------------
        // MOTOR DE INFERENCIA SEGÚN EL ESCENARIO EXPERIMENTAL
        // -------------------------------------------------------------
        function runModelInference(features, scenario) {
            // Escenario 1: Ensamble Óptimo (LightGBM/XGBoost - Mismo Dominio)
            if (scenario === 'optimal_iomt') {
                if (features.realClass === 'DDOS_SYN') {
                    return {
                        predLabel: 'DDoS SYN Flood',
                        isAttack: true,
                        attackType: 'SYN',
                        color: '#f59e0b',
                        confidence: 99.8,
                        ruleUsed: 'Tot size == 54.0B y syn_flag == 1.0 detectado. Clasificación precisa sin falsas alarmas.'
                    };
                } else if (features.realClass === 'DDOS_UDP') {
                    return {
                        predLabel: 'DDoS UDP Flood',
                        isAttack: true,
                        attackType: 'UDP',
                        color: '#ef4444',
                        confidence: 99.9,
                        ruleUsed: 'Tot size == 50.0B y Rate masivo (>10k pkts/s) en protocolo UDP (17).'
                    };
                } else {
                    return {
                        predLabel: 'Benigno',
                        isAttack: false,
                        color: '#10b981',
                        confidence: 100.0,
                        ruleUsed: 'Tot size normal (>70B), varianza alta y bandera ACK presente.'
                    };
                }
            }

            // Escenario 2: Sesgo de Variantes V1 (Entrenado solo con Benigno + SYN - Notebook 03)
            if (scenario === 'bias_v1') {
                if (features.realClass === 'DDOS_UDP') {
                    // ¡FALLO CRÍTICO DEMOSTRADO EN NOTEBOOK 03!
                    return {
                        predLabel: 'Benigno (¡Falso Negativo Catastrófico!)',
                        isAttack: false,
                        isMisclassifiedAttack: true,
                        color: '#f43f5e',
                        confidence: 50.4,
                        ruleUsed: '¡FALLO V1! El modelo solo vio SYN en entrenamiento. UDP no coincide con syn_flag=1 y se clasifica erróneamente como Benigno (Recall UDP = 0.0%).'
                    };
                } else if (features.realClass === 'DDOS_SYN') {
                    return {
                        predLabel: 'DDoS SYN Flood',
                        isAttack: true,
                        attackType: 'SYN',
                        color: '#f59e0b',
                        confidence: 99.7,
                        ruleUsed: 'syn_flag == 1.0 reconocido correctamente.'
                    };
                } else {
                    return {
                        predLabel: 'Benigno',
                        isAttack: false,
                        color: '#10b981',
                        confidence: 99.8,
                        ruleUsed: 'Tráfico benigno clasificado normalmente.'
                    };
                }
            }

            // Escenario 3: Despliegue Cruzado sin Adaptar (Tradicional → IoMT - Notebook 04)
            if (scenario === 'cross_trad_iomt') {
                if (features.realClass === 'DDOS_UDP') {
                    // En Notebook 04 tabla generalizacion_cruzada: Recall UDP fue apenas 3.2% (97.2% perdido!)
                    const randomPass = Math.random() < 0.968;
                    if (randomPass) {
                        return {
                            predLabel: 'Benigno (¡Omisión por Degradación Cruzada!)',
                            isAttack: false,
                            isMisclassifiedAttack: true,
                            color: '#e11d48',
                            confidence: 38.9,
                            ruleUsed: '¡DEGRADACIÓN CRUZADA! El modelo tradicional ignora las características de IoMT (Recall UDP 3.2%). -63.5% caída F1.'
                        };
                    } else {
                        return {
                            predLabel: 'DDoS UDP Flood (Detectado al azar)',
                            isAttack: true,
                            attackType: 'UDP',
                            color: '#ef4444',
                            confidence: 52.0,
                            ruleUsed: 'Detección marginal por tasa.'
                        };
                    }
                } else if (features.realClass === 'DDOS_SYN') {
                    if (Math.random() < 0.31) {
                        return {
                            predLabel: 'Benigno (Falso Negativo por Extractores)',
                            isAttack: false,
                            isMisclassifiedAttack: true,
                            color: '#e11d48',
                            confidence: 45.0,
                            ruleUsed: 'Discrepancia entre CICFlowMeter y CICIoMT2024 produce falso negativo.'
                        };
                    } else {
                        return {
                            predLabel: 'DDoS SYN Flood',
                            isAttack: true,
                            attackType: 'SYN',
                            color: '#f59e0b',
                            confidence: 68.2,
                            ruleUsed: 'DDoS SYN detectado con confianza reducida.'
                        };
                    }
                } else {
                    return {
                        predLabel: 'Benigno',
                        isAttack: false,
                        color: '#10b981',
                        confidence: 99.6,
                        ruleUsed: 'Benigno tradicional.'
                    };
                }
            }

            // Escenario 4: Homologación Corregida (Ablación +34B y Filtrado SYN/ACK)
            if (scenario === 'cross_ablated') {
                if (features.realClass === 'DDOS_SYN' || features.realClass === 'DDOS_UDP') {
                    return {
                        predLabel: features.realClass === 'DDOS_SYN' ? 'DDoS SYN (Homologado)' : 'DDoS UDP (Homologado)',
                        isAttack: true,
                        attackType: features.realClass === 'DDOS_SYN' ? 'SYN' : 'UDP',
                        color: features.realClass === 'DDOS_SYN' ? '#f59e0b' : '#ef4444',
                        confidence: 76.5,
                        ruleUsed: 'Alineación de longitud (+34B cabeceras) y filtrado de banderas corruptas permite recuperar detección en dominio cruzado.'
                    };
                } else {
                    return {
                        predLabel: 'Benigno (Homologado)',
                        isAttack: false,
                        color: '#10b981',
                        confidence: 96.5,
                        ruleUsed: 'Homologación estabilizada.'
                    };
                }
            }

            // Escenario 5: Árbol de Decisión Base (Profundidad 4 - Notebook 03)
            if (scenario === 'decision_tree') {
                if (features.totSize <= 67.0) {
                    if (features.syn > 0.5) {
                        return {
                            predLabel: 'DDoS SYN (Árbol)',
                            isAttack: true,
                            attackType: 'SYN',
                            color: '#f59e0b',
                            confidence: 99.6,
                            ruleUsed: 'Regla 1: Tot size <= 67.0B AND syn_flag_number > 0.5'
                        };
                    } else {
                        return {
                            predLabel: 'DDoS UDP (Árbol)',
                            isAttack: true,
                            attackType: 'UDP',
                            color: '#ef4444',
                            confidence: 99.4,
                            ruleUsed: 'Regla 2: Tot size <= 67.0B AND syn_flag_number <= 0.5'
                        };
                    }
                } else {
                    return {
                        predLabel: 'Benigno (Árbol)',
                        isAttack: false,
                        color: '#10b981',
                        confidence: 99.7,
                        ruleUsed: 'Regla 3: Tot size > 67.0B'
                    };
                }
            }

            // Escenario 6: Red Neuronal MLP (Notebook 05)
            if (scenario === 'mlp_neural_net') {
                if (features.realClass === 'DDOS_SYN') {
                    return {
                        predLabel: 'DDoS SYN Flood (MLP)',
                        isAttack: true,
                        attackType: 'SYN',
                        color: '#f59e0b',
                        confidence: 99.7,
                        ruleUsed: 'Perceptrón Multicapa (128x64 ReLU): Red con regularización L2 (alpha=0.001) y normalización StandardScaler. Recall SYN: 99.70%.'
                    };
                } else if (features.realClass === 'DDOS_UDP') {
                    return {
                        predLabel: 'DDoS UDP Flood (MLP)',
                        isAttack: true,
                        attackType: 'UDP',
                        color: '#ef4444',
                        confidence: 99.9,
                        ruleUsed: 'Perceptrón Multicapa (128x64 ReLU): Activación continua sobre vector de entrada normalizado. Recall UDP: 99.94%.'
                    };
                } else {
                    return {
                        predLabel: 'Benigno (MLP)',
                        isAttack: false,
                        color: '#10b981',
                        confidence: 99.99,
                        ruleUsed: 'Perceptrón Multicapa (128x64 ReLU): Superficie continua con 0.008% falsas alarmas (Recall Benigno: 99.992%).'
                    };
                }
            }

            return { predLabel: 'Benigno', isAttack: false, color: '#10b981', confidence: 99.0, ruleUsed: 'Fallback' };
        }

        // -------------------------------------------------------------
        // CICLO DE SIMULACIÓN Y ACTUALIZACIÓN EN VIVO
        // -------------------------------------------------------------
        function tick() {
            const features = generateTelemetryVector();
            processVector(features);
        }

        function processVector(features) {
            const scenario = scenarioSelect.value;
            const pred = runModelInference(features, scenario);

            // Actualizar métricas visuales del vector
            featTotSize.innerText = features.totSize.toFixed(1);
            featSyn.innerText = features.syn.toFixed(1);
            featRate.innerText = features.rate >= 1000 ? Math.round(features.rate).toLocaleString() : features.rate.toFixed(2);
            featProto.innerText = features.proto;
            protoName.innerText = features.proto === 6 ? '(TCP)' : '(UDP)';
            featVar.innerText = features.variance.toFixed(3);
            featAck.innerText = features.ack.toFixed(1);

            // Actualizar Visualizador Dinámico del Árbol de Decisión
            const treeEvalSize = document.getElementById('tree-eval-size');
            const treeEvalSizeResult = document.getElementById('tree-eval-size-result');
            const treeEvalSyn = document.getElementById('tree-eval-syn');
            const treeBranchAttack = document.getElementById('tree-branch-attack');
            const treeBranchBenign = document.getElementById('tree-branch-benign');
            const treeLeafSyn = document.getElementById('tree-leaf-syn');
            const treeLeafUdp = document.getElementById('tree-leaf-udp');
            const treeLeafBenign = document.getElementById('tree-leaf-benign');
            const treeDecisionSummary = document.getElementById('tree-decision-summary');

            if (treeEvalSize) treeEvalSize.innerText = features.totSize.toFixed(1) + 'B';
            if (treeEvalSyn) treeEvalSyn.innerText = features.syn.toFixed(1);

            if (features.totSize <= 67.0) {
                // Rama de Ataque (&le; 67B)
                if (treeEvalSizeResult) {
                    treeEvalSizeResult.innerHTML = '&le; 67.0B (Trama corta sintética detectada)';
                    treeEvalSizeResult.className = 'text-amber-400 font-bold';
                }
                if (treeBranchAttack) treeBranchAttack.className = 'p-2.5 rounded-lg border border-amber-500/80 bg-amber-950/30 transition-all duration-300 space-y-2 shadow';
                if (treeBranchBenign) treeBranchBenign.className = 'p-2.5 rounded-lg border border-slate-800 bg-slate-900/40 opacity-40 transition-all duration-300 flex flex-col justify-between';

                if (features.syn > 0.5) {
                    // SYN Flood
                    if (treeLeafSyn) treeLeafSyn.className = 'p-1.5 rounded bg-amber-500/20 border border-amber-500 text-amber-300 font-bold transition-all text-center alert-syn shadow';
                    if (treeLeafUdp) treeLeafUdp.className = 'p-1.5 rounded bg-slate-950 border border-slate-800 text-slate-600 transition-all text-center';
                    if (treeDecisionSummary) {
                        treeDecisionSummary.innerHTML = 'Tot size (' + features.totSize + 'B &le; 67B) AND syn_flag (' + features.syn + ' > 0.5) &rarr; <span class="text-amber-400 font-bold">DDoS SYN Flood</span> detectado.';
                    }
                } else {
                    // UDP Flood
                    if (treeLeafUdp) treeLeafUdp.className = 'p-1.5 rounded bg-red-500/20 border border-red-500 text-red-300 font-bold transition-all text-center alert-udp shadow';
                    if (treeLeafSyn) treeLeafSyn.className = 'p-1.5 rounded bg-slate-950 border border-slate-800 text-slate-600 transition-all text-center';
                    if (treeDecisionSummary) {
                        treeDecisionSummary.innerHTML = 'Tot size (' + features.totSize + 'B &le; 67B) AND syn_flag &le; 0.5 AND UDP (17) &rarr; <span class="text-red-400 font-bold">DDoS UDP Flood</span> detectado.';
                    }
                }
            } else {
                // Rama Benigna (> 67B)
                if (treeEvalSizeResult) {
                    treeEvalSizeResult.innerHTML = '&gt; 67.0B (Carga útil legítima detectada)';
                    treeEvalSizeResult.className = 'text-emerald-400 font-bold';
                }
                if (treeBranchBenign) treeBranchBenign.className = 'p-2.5 rounded-lg border border-emerald-500 bg-emerald-950/40 transition-all duration-300 flex flex-col justify-between shadow';
                if (treeBranchAttack) treeBranchAttack.className = 'p-2.5 rounded-lg border border-slate-800 bg-slate-900/40 opacity-40 transition-all duration-300 space-y-2';

                if (treeLeafSyn) treeLeafSyn.className = 'p-1.5 rounded bg-slate-950 border border-slate-800 text-slate-600 transition-all text-center';
                if (treeLeafUdp) treeLeafUdp.className = 'p-1.5 rounded bg-slate-950 border border-slate-800 text-slate-600 transition-all text-center';
                if (treeDecisionSummary) {
                    treeDecisionSummary.innerHTML = 'Tot size (' + features.totSize + 'B > 67.0B) &rarr; <span class="text-emerald-400 font-bold">Tráfico Benigno</span> (descarta ataque).';
                }
            }

            // Actualizar gráfico de telemetría en vivo
            liveChart.data.datasets[0].data.push(features.rate);
            liveChart.data.datasets[0].data.shift();
            liveChart.data.datasets[0].borderColor = pred.color;
            liveChart.data.datasets[0].backgroundColor = pred.isAttack ? pred.color + '22' : 'rgba(6, 182, 212, 0.08)';
            liveChart.update();

            // Actualizar Banner de Estado Principal
            if (pred.isAttack) {
                const isSyn = pred.attackType === 'SYN';
                statusBadge.className = 'flex items-center space-x-2 px-4 py-1.5 rounded-full border text-xs font-semibold tracking-wide transition-all duration-300 ' + (isSyn ? 'border-amber-500 text-amber-400 alert-syn' : 'border-red-500 text-red-400 alert-udp');
                statusText.innerText = '¡ALERTA SOC: ' + pred.predLabel.toUpperCase() + '!';
                trafficStateBadge.innerText = 'Ataque en Curso: ' + pred.predLabel;
                trafficStateBadge.className = 'px-2.5 py-1 text-xs rounded-full font-semibold border ' + (isSyn ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' : 'bg-red-500/10 text-red-400 border-red-500/30');

                addSocLog('[INTRUSIÓN ML] Alerta crítica: ' + pred.predLabel + ' detectada (Tot size=' + features.totSize + 'B, Rate=' + features.rate + ' pkts/s, Proto=' + features.proto + ')', 'alert');
                playAlertBeep(isSyn ? 520 : 750, 0.2);
            } else if (pred.isMisclassifiedAttack) {
                statusBadge.className = "flex items-center space-x-2 px-4 py-1.5 rounded-full border border-red-500/80 bg-red-950/60 text-red-300 text-xs font-semibold tracking-wide animate-pulse";
                statusText.innerText = "¡FALLO DE GENERALIZACIÓN! ATAQUE NO DETECTADO";
                trafficStateBadge.innerText = "Vulnerabilidad de Modelo";
                trafficStateBadge.className = "px-2.5 py-1 text-xs rounded-full font-semibold border bg-red-500/20 text-red-400 border-red-500/40";

                addSocLog('[FALLO CRÍTICO] Ataque omitido: Flujo malicioso clasificado como Benigno debido a limitaciones del escenario (' + scenario + ').', 'alert');
                playAlertBeep(330, 0.35);
            } else {
                statusBadge.className = "flex items-center space-x-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold tracking-wide transition-all duration-300";
                statusText.innerText = "TRÁFICO BENIGNO SALUDABLE";
                trafficStateBadge.innerText = "Tráfico Normal Regular";
                trafficStateBadge.className = "px-2.5 py-1 text-xs rounded-full font-semibold border bg-emerald-500/10 text-emerald-400 border-emerald-500/30";

                if (Math.random() < 0.25) {
                    addSocLog('[INFO TELEMETRÍA] Sensor IoMT normal verificado. Rate=' + features.rate + ' pkts/s, Tot size=' + features.totSize + 'B.', 'info');
                }
            }
        }

        function addSocLog(msg, type = 'info') {
            const time = new Date().toLocaleTimeString();
            const el = document.createElement('div');
            if (type === 'alert') {
                el.className = 'text-red-400 font-semibold';
            } else {
                el.className = 'text-slate-400';
            }
            el.innerText = '[' + time + '] ' + msg;
            socLogContainer.appendChild(el);
            socLogContainer.scrollTop = socLogContainer.scrollHeight;
        }

        function clearSocLogs() {
            socLogContainer.innerHTML = '<div class="text-slate-500">[SISTEMA SOC] Registro depurado por el analista.</div>';
        }

        function injectPreset(type) {
            let vec;
            if (type === 'benign') vec = createVectorByType('BENIGN');
            else if (type === 'ddos_syn') vec = createVectorByType('DDOS_SYN');
            else if (type === 'ddos_udp') vec = createVectorByType('DDOS_UDP');
            else if (type === 'enterprise') vec = createVectorByType('ENTERPRISE');

            addSocLog('[INYECCIÓN MANUAL] Inyectando caso de estudio: ' + type.toUpperCase(), 'info');
            processVector(vec);
        }

        // Controladores de eventos de la simulación
        toggleSimBtn.addEventListener('click', () => {
            isSimRunning = !isSimRunning;
            if (isSimRunning) {
                simBtnLabel.innerText = 'Pausar';
                playIcon.setAttribute('data-lucide', 'pause');
                simTimer = setInterval(tick, simInterval);
                addSocLog('[SIMULADOR] Motor reanudado.', 'info');
            } else {
                simBtnLabel.innerText = 'Reanudar';
                playIcon.setAttribute('data-lucide', 'play');
                clearInterval(simTimer);
                addSocLog('[SIMULADOR] Motor en pausa por el operador.', 'info');
            }
            lucide.createIcons();
        });

        speedRange.addEventListener('input', (e) => {
            simInterval = parseInt(e.target.value);
            speedLabel.innerText = (simInterval / 1000).toFixed(1) + 's';
            if (isSimRunning) {
                clearInterval(simTimer);
                simTimer = setInterval(tick, simInterval);
            }
        });

