// =============================================================================
// ESTUDIO DE GENERALIZACIÓN CRUZADA Y ABLACIÓN
// =============================================================================

        // -------------------------------------------------------------
        // PESTAÑA 3: GENERALIZACIÓN CRUZADA & ABLACIÓN (CHART)
        // -------------------------------------------------------------
        let ablationChartInstance = null;
        function initAblationChart() {
            if (ablationChartInstance) return;
            const ctx = document.getElementById('ablationChart').getContext('2d');

            const variants = ['A. Original', 'B. Longitud alineada', 'C. B sin SYN/ACK', 'D. C sin tasa', 'E. C + normalización'];
            const crossedData = [0.245, 0.398, 0.480, 0.450, 0.336];
            const sameDomainData = [0.997, 0.997, 0.987, 0.992, 0.864];

            ablationChartInstance = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: variants,
                    datasets: [
                        {
                            label: 'F1 Macro Dominio Cruzado',
                            data: crossedData,
                            backgroundColor: '#38bdf8',
                            borderRadius: 6
                        },
                        {
                            label: 'F1 Macro Mismo Dominio',
                            data: sameDomainData,
                            backgroundColor: '#f97316',
                            borderRadius: 6
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            min: 0,
                            max: 1.05,
                            grid: { color: 'rgba(51, 65, 85, 0.4)' },
                            ticks: { color: '#94a3b8', font: { family: 'monospace' } }
                        },
                        x: {
                            grid: { display: false },
                            ticks: { color: '#cbd5e1', font: { size: 10 } }
                        }
                    },
                    plugins: {
                        legend: {
                            labels: { color: '#e2e8f0', font: { size: 11 } }
                        }
                    }
                }
            });
        }

