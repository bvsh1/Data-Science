// =============================================================================
// BENCHMARKS Y COMPARATIVAS EXPERIMENTALES DE MODELOS
// =============================================================================

        // -------------------------------------------------------------
        // PESTAÑA 2: BENCHMARKS & MODELOS (DATOS CSV)
        // -------------------------------------------------------------
        let currentBenchView = 'binaria';
        let benchmarkChartInstance = null;

        function renderBenchmarkView(view) {
            currentBenchView = view;
            const btnBin = document.getElementById('btn-bench-binaria');
            const btnMulti = document.getElementById('btn-bench-multi');
            const btnMlp = document.getElementById('btn-bench-mlp');

            const inactiveClass = 'px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 text-slate-300 hover:bg-slate-700 transition';
            const activeClass = 'px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-600 text-white transition shadow';

            if (btnBin) btnBin.className = view === 'binaria' ? activeClass : inactiveClass;
            if (btnMulti) btnMulti.className = view === 'multiclase' ? activeClass : inactiveClass;
            if (btnMlp) btnMlp.className = view === 'mlp' ? activeClass : inactiveClass;

            const sub = document.getElementById('benchmark-chart-subtitle');
            let dataKey = 'comparacion_binaria_prueba_oficial';
            if (view === 'multiclase') {
                dataKey = 'comparacion_multiclase_prueba_oficial';
                if (sub) sub.innerText = 'Notebook 04 · Sección 3 (Multiclase)';
            } else if (view === 'mlp') {
                dataKey = 'comparacion_general_arboles_vs_mlp';
                if (sub) sub.innerText = 'Notebook 05 · Sección 5 (Red Neuronal MLP vs Modelos de Árboles)';
            } else {
                if (sub) sub.innerText = 'Notebook 04 · Sección 3 (Binaria)';
            }

            const rows = NOTEBOOK_DATA[dataKey] || [];

            // Renderizar encabezados
            const headersRow = document.getElementById('benchmark-table-headers');
            headersRow.innerHTML = '';
            if (rows.length > 0) {
                Object.keys(rows[0]).forEach(k => {
                    const th = document.createElement('th');
                    th.className = 'p-3';
                    th.innerText = k;
                    headersRow.appendChild(th);
                });
            }

            // Renderizar filas
            const tbody = document.getElementById('benchmark-table-body');
            tbody.innerHTML = '';
            rows.forEach(r => {
                const tr = document.createElement('tr');
                tr.className = 'hover:bg-slate-800/40 transition';
                Object.entries(r).forEach(([k, v]) => {
                    const td = document.createElement('td');
                    td.className = 'p-3';
                    if (k === 'Modelo') {
                        td.className += ' font-bold text-white';
                        td.innerText = v;
                    } else {
                        const num = parseFloat(v);
                        if (!isNaN(num) && String(v).includes('.')) {
                            td.innerText = num.toFixed(4);
                            if (k.includes('F1') || k.includes('Accuracy')) {
                                td.className += num > 0.99 ? ' text-emerald-400 font-bold' : (num < 0.6 ? ' text-red-400' : ' text-slate-200');
                            }
                        } else {
                            td.innerText = v !== null && v !== undefined ? v : '-';
                        }
                    }
                    tr.appendChild(td);
                });
                tbody.appendChild(tr);
            });

            updateBenchmarkChart(rows);
        }

        function initBenchmarkCharts() {
            renderBenchmarkView(currentBenchView);
            renderHyperparamsTable();
        }

        function updateBenchmarkChart(rows) {
            const ctx = document.getElementById('benchmarkChart').getContext('2d');
            const labels = rows.map(r => r.Modelo);
            const f1Values = rows.map(r => parseFloat(r['F1 macro']) || 0);
            const bgColors = rows.map(r => {
                if (r.Modelo === 'Red Neuronal (MLP)') return '#a855f7';
                const v = parseFloat(r['F1 macro']) || 0;
                return v > 0.995 ? '#10b981' : (v < 0.6 ? '#ef4444' : '#0ea5e9');
            });

            if (benchmarkChartInstance) {
                benchmarkChartInstance.destroy();
            }

            benchmarkChartInstance = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: labels,
                    datasets: [
                        {
                            label: 'F1 Macro (Prueba Oficial)',
                            data: f1Values,
                            backgroundColor: bgColors,
                            borderRadius: 6,
                            borderWidth: 0
                        }
                    ]
                },
                options: {
                    indexAxis: 'y',
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        x: {
                            min: 0,
                            max: 1.05,
                            grid: { color: 'rgba(51, 65, 85, 0.4)' },
                            ticks: { color: '#94a3b8', font: { family: 'monospace' } }
                        },
                        y: {
                            grid: { display: false },
                            ticks: { color: '#e2e8f0', font: { weight: '600' } }
                        }
                    },
                    plugins: {
                        legend: { display: false }
                    }
                }
            });
        }

        function renderHyperparamsTable() {
            const rows = NOTEBOOK_DATA['busqueda_hiperparametros'] || [];
            const tbody = document.getElementById('hyperparam-table-body');
            tbody.innerHTML = '';
            rows.forEach(r => {
                const tr = document.createElement('tr');
                tr.className = 'hover:bg-slate-800/40 transition';
                tr.innerHTML = `
                    <td class="p-3 uppercase text-[10px] text-slate-400 font-bold">${r.Tarea}</td>
                    <td class="p-3 text-cyan-400 font-bold">${r.Modelo}</td>
                    <td class="p-3 text-slate-300 text-[10px] font-mono">${r['Mejores hiperparámetros']}</td>
                    <td class="p-3 text-emerald-400 font-bold">${(parseFloat(r['F1 macro CV']) || 0).toFixed(4)}</td>
                    <td class="p-3 text-slate-400">${(parseFloat(r['Segundos de entrenamiento']) || 0).toFixed(2)}s</td>
                `;
                tbody.appendChild(tr);
            });
        }

