// =============================================================================
// EXPLICABILIDAD POR PERMUTACIÓN Y ESTABILIDAD DE VARIABLES (KS/PSI)
// =============================================================================

        // -------------------------------------------------------------
        // PESTAÑA 4: EXPLICABILIDAD & ESTABILIDAD (CHART & TABLA)
        // -------------------------------------------------------------
        let importanceChartInstance = null;
        function initImportanceChart() {
            renderStabilityTable();
            if (importanceChartInstance) return;

            const ctx = document.getElementById('importanceChart').getContext('2d');
            const topVars = [
                { name: 'Variance', imp: 0.00060 },
                { name: 'Rate', imp: 0.00032 },
                { name: 'syn_flag_number', imp: 0.00016 },
                { name: 'Tot sum', imp: 0.00011 },
                { name: 'Header_Length', imp: 0.00009 },
                { name: 'Protocol Type', imp: 0.00007 },
                { name: 'HTTPS', imp: 0.00005 },
                { name: 'ARP', imp: 0.00005 },
                { name: 'Tot size', imp: 0.00005 },
                { name: 'Covariance', imp: 0.00005 },
                { name: 'ack_flag_number', imp: 0.00005 },
                { name: 'Duration', imp: 0.00005 }
            ];

            importanceChartInstance = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: topVars.map(v => v.name),
                    datasets: [
                        {
                            label: 'Caída de F1 Macro al Permutar',
                            data: topVars.map(v => v.imp),
                            backgroundColor: '#fbbf24',
                            borderRadius: 4
                        }
                    ]
                },
                options: {
                    indexAxis: 'y',
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        x: {
                            grid: { color: 'rgba(51, 65, 85, 0.4)' },
                            ticks: { color: '#94a3b8', font: { family: 'monospace' } }
                        },
                        y: {
                            grid: { display: false },
                            ticks: { color: '#cbd5e1', font: { family: 'monospace', size: 10 } }
                        }
                    },
                    plugins: {
                        legend: { display: false }
                    }
                }
            });
        }

        function renderStabilityTable() {
            const filter = document.getElementById('stability-filter').value;
            const rows = NOTEBOOK_DATA['estabilidad_variables_iomt'] || [];
            const tbody = document.getElementById('stability-table-body');
            tbody.innerHTML = '';

            let filtered = rows;
            if (filter === 'stable') {
                filtered = rows.filter(r => parseFloat(r['KS medio']) < 0.05);
            } else if (filter === 'drift') {
                filtered = rows.filter(r => parseFloat(r['KS medio']) >= 0.05);
            }

            filtered.forEach(r => {
                const ks = parseFloat(r['KS medio']) || 0;
                const psi = parseFloat(r['PSI medio']) || 0;
                const imp = parseFloat(r['Importancia']) || 0;

                let diagnosisBadge = '';
                if (ks < 0.02 && psi < 0.05) {
                    diagnosisBadge = '<span class="text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded text-[10px]">Ultra Estable (Ideal)</span>';
                } else if (ks > 0.15 || psi > 0.25) {
                    diagnosisBadge = '<span class="text-red-400 bg-red-950 px-2 py-0.5 rounded text-[10px]">Deriva Alta (Riesgo)</span>';
                } else {
                    diagnosisBadge = '<span class="text-amber-400 bg-amber-950 px-2 py-0.5 rounded text-[10px]">Deriva Moderada</span>';
                }

                const tr = document.createElement('tr');
                tr.className = 'hover:bg-slate-800/40 transition';
                tr.innerHTML = `
                    <td class="p-3 text-cyan-300 font-bold">${r.Variable}</td>
                    <td class="p-3 text-slate-300 font-mono">${ks.toFixed(4)}</td>
                    <td class="p-3 text-slate-400 font-mono">${(parseFloat(r['KS máximo']) || 0).toFixed(4)}</td>
                    <td class="p-3 text-slate-300 font-mono">${psi.toFixed(4)}</td>
                    <td class="p-3 text-amber-300 font-mono">${imp.toFixed(6)}</td>
                    <td class="p-3">${diagnosisBadge}</td>
                `;
                tbody.appendChild(tr);
            });
        }

