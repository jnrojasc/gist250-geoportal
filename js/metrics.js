/**
 * GIST 250 Geoportal - Educational Metrics, Sensor Quality Comparison & RTK-GPS Inspector
 */

class MetricsDashboard {
    constructor(config) {
        this.config = config || {};
        this.usableDaysChart = null;
        this.ablationChart = null;
        this.transectProfileChart = null;
        this.transectProfiles = {};
    }

    init() {
        this.initUsableDaysChart();
        this.initAblationChart();
        this.initTransectProfileChart();
    }

    initUsableDaysChart() {
        const ctx = document.getElementById('cloud-cover-chart');
        if (!ctx) return;

        this.usableDaysChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Oct 23', 'Nov 23', 'Dec 23', 'Jan 24', 'Feb 24', 'Mar 24', 'Apr 24'],
                datasets: [
                    {
                        label: 'PlanetScope (3m)',
                        data: [11, 9, 12, 7, 7, 10, 6],
                        backgroundColor: '#005A9C',
                        borderRadius: 3
                    },
                    {
                        label: 'Sentinel-2 (10m)',
                        data: [3, 5, 3, 4, 5, 3, 3],
                        backgroundColor: '#00b5d8',
                        borderRadius: 3
                    },
                    {
                        label: 'Landsat 8/9 (30m)',
                        data: [1, 2, 1, 1, 2, 1, 1],
                        backgroundColor: '#a0aec0',
                        borderRadius: 3
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top',
                        labels: { boxWidth: 10, font: { size: 10 } }
                    },
                    tooltip: {
                        callbacks: {
                            label: c => `${c.dataset.label}: ${c.parsed.y} usable days`
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: { display: true, text: 'Usable Days / Month', font: { size: 10 } }
                    },
                    x: {
                        ticks: { font: { size: 10 } }
                    }
                }
            }
        });
    }

    initAblationChart() {
        const ctx = document.getElementById('change-events-chart');
        if (!ctx) return;

        this.ablationChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: [
                    'PlanetScope 3.0 m SR',
                    'Sentinel-2 10.0 m SWIR1',
                    'Landsat 8/9 15 m Pan',
                    'Apr 02 Sub-MLLW (−0.10 m)'
                ],
                datasets: [
                    {
                        label: 'Problem 1: Direct at z_water (0 tan β)',
                        data: [6.07, 10.90, 15.10, 8.95],
                        backgroundColor: '#0C6B8A',
                        borderRadius: 4
                    },
                    {
                        label: 'Problem 2: Linear MHW Slope Proj. (1/tan β)',
                        data: [20.21, 15.02, 31.03, 36.42],
                        backgroundColor: '#C2410C',
                        borderRadius: 4
                    },
                    {
                        label: 'Near-MSL / Modal ±0.50m (0 tan β)',
                        data: [3.74, 7.18, 7.23, null],
                        backgroundColor: '#15803D',
                        borderRadius: 4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top',
                        labels: { boxWidth: 10, font: { size: 9.5 } }
                    },
                    tooltip: {
                        callbacks: {
                            label: c => `${c.dataset.label}: ${c.parsed.y} m vs. 3D Scripps RTK`
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: { display: true, text: 'RMSE vs. 3D Scripps RTK-GPS (m)', font: { size: 10 } }
                    },
                    x: {
                        ticks: { font: { size: 9 } }
                    }
                }
            }
        });
    }

    initTransectProfileChart() {
        const ctx = document.getElementById('transect-profile-chart');
        if (!ctx) return;

        this.transectProfileChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: []
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top',
                        labels: { boxWidth: 10, font: { size: 10 } }
                    },
                    tooltip: {
                        callbacks: {
                            label: c => `${c.dataset.label}: ${c.parsed.y} m from origin`
                        }
                    }
                },
                scales: {
                    y: {
                        title: { display: true, text: 'MHW Cross-Shore Position (m)', font: { size: 10 } }
                    },
                    x: {
                        ticks: { font: { size: 9 } }
                    }
                }
            }
        });
    }

    updateMetrics(allData) {
        if (!allData) return;

        // 1. Update Usable Days Chart from step1Screening
        if (allData.step1Screening?.monthly_usable_days && this.usableDaysChart) {
            const m = allData.step1Screening.monthly_usable_days;
            this.usableDaysChart.data.labels = m.map(d => d.month);
            this.usableDaysChart.data.datasets[0].data = m.map(d => d.ps_scene_usable_days);
            this.usableDaysChart.data.datasets[1].data = m.map(d => d.s2_usable_days);
            this.usableDaysChart.data.datasets[2].data = m.map(d => d.landsat_est_usable_days);
            this.usableDaysChart.update();
        }

        // 2. Populate Sensor Comparison Table & Ablation Table
        if (allData.step6Metrics) {
            this.transectProfiles = allData.step6Metrics.transect_profiles || {};
            this.renderSensorComparisonTable(allData.step6Metrics.sensor_comparison || []);
            this.renderAblationTable(allData.step6Metrics.ablation_metrics || []);
            this.populateTransectSelector(Object.keys(this.transectProfiles));
        }
    }

    renderSensorComparisonTable(rows) {
        const tbody = document.getElementById('sensor-comparison-tbody');
        if (!tbody) return;
        tbody.innerHTML = rows
            .map(
                r => `
            <tr>
                <td><strong>${r.sensor}</strong></td>
                <td>${r.pixel_size_m} m</td>
                <td>${r.revisit_days} d</td>
                <td>${r.usable_scenes_winter}</td>
                <td><span class="rmse-pill">${r.oceanside_rmse_m}</span></td>
                <td>${r.role}<br><small style="color:#718096"><em>Note: ${r.limitation}</em></small></td>
            </tr>
        `
            )
            .join('');
    }

    renderAblationTable(rows) {
        const tbody = document.getElementById('ablation-tbody');
        if (!tbody) return;
        tbody.innerHTML = rows
            .map(
                r => `
            <tr>
                <td><strong>${r.sensor}</strong></td>
                <td>${r.stage}</td>
                <td>${r.n_pairs}</td>
                <td><strong>${r.rmse_raw_m} m</strong></td>
                <td>${r.rmse_mhw_m} m</td>
                <td>${r.mae_mhw_m} m</td>
            </tr>
        `
            )
            .join('');
    }

    populateTransectSelector(transectIds) {
        const sel = document.getElementById('transect-select');
        if (!sel || transectIds.length === 0) return;

        const preferred = 'CA_S017_T042';
        sel.innerHTML = transectIds
            .map(tid => {
                const prof = this.transectProfiles[tid];
                const nRtk = prof?.rtk_surveys?.length || 0;
                const nPs = prof?.ps_observations?.length || 0;
                const nLs = prof?.ls_observations?.length || 0;
                const badge = nRtk > 0 ? ` (${nRtk} RTK · ${nPs} PS · ${nLs} LS)` : '';
                return `<option value="${tid}" ${tid === preferred ? 'selected' : ''}>${tid}${badge}</option>`;
            })
            .join('');

        this.renderTransectInspector(sel.value || transectIds[0]);
    }

    renderTransectInspector(transectId) {
        const prof = this.transectProfiles[transectId];
        if (!prof) return;
        this.currentTransectId = transectId;

        const sel = document.getElementById('transect-select');
        if (sel && sel.value !== transectId) sel.value = transectId;

        const tideFilter = document.getElementById('tide-filter-select')?.value || 'all';
        const passFilter = obs => (tideFilter === 'msl_050m' ? Boolean(obs.in_msl_050m) : true);

        const psList = (prof.ps_observations || []).filter(passFilter);
        const s2List = (prof.s2_observations || []).filter(passFilter);
        const lsList = (prof.ls_observations || []).filter(passFilter);

        const dateSet = new Set();
        (prof.rtk_surveys || []).forEach(r => dateSet.add(r.survey_date));
        psList.forEach(r => dateSet.add(r.sat_date));
        s2List.forEach(r => dateSet.add(r.sat_date));
        lsList.forEach(r => dateSet.add(r.sat_date));
        const allDates = Array.from(dateSet).sort();

        const rtkMap = {};
        (prof.rtk_surveys || []).forEach(r => {
            rtkMap[r.survey_date] = tideFilter === 'msl_050m'
                ? (r.insitu_msl_m ?? r.insitu_mhw_m)
                : (r.insitu_mhw_m ?? r.insitu_msl_m);
        });

        const psMap = {};
        psList.forEach(r => { psMap[r.sat_date] = r.x_raw_m ?? r.x_mhw_m; });

        const s2Map = {};
        s2List.forEach(r => { s2Map[r.sat_date] = r.x_raw_m ?? r.x_mhw_m; });

        const lsMap = {};
        lsList.forEach(r => { lsMap[r.sat_date] = r.x_raw_m ?? r.x_mhw_m; });

        if (this.transectProfileChart) {
            this.transectProfileChart.data.labels = allDates;
            this.transectProfileChart.data.datasets = [
                {
                    label: tideFilter === 'msl_050m' ? '3D Scripps RTK (MSL)' : '3D Scripps RTK (MHW)',
                    data: allDates.map(d => rtkMap[d] ?? null),
                    borderColor: '#d69e2e',
                    backgroundColor: '#FFCC00',
                    pointRadius: 5,
                    borderWidth: 2.5,
                    spanGaps: true
                },
                {
                    label: 'PlanetScope 3m (x_raw)',
                    data: allDates.map(d => psMap[d] ?? null),
                    borderColor: '#005A9C',
                    backgroundColor: '#0077C4',
                    pointRadius: 4.5,
                    borderWidth: 2,
                    spanGaps: true
                },
                {
                    label: 'Sentinel-2 10m (x_raw)',
                    data: allDates.map(d => s2Map[d] ?? null),
                    borderColor: '#00b5d8',
                    backgroundColor: '#00d2d3',
                    borderDash: [4, 3],
                    pointRadius: 4,
                    borderWidth: 2,
                    spanGaps: true
                },
                {
                    label: 'Landsat 8/9 15m (x_raw)',
                    data: allDates.map(d => lsMap[d] ?? null),
                    borderColor: '#dd6b20',
                    backgroundColor: '#ed8936',
                    borderDash: [2, 3],
                    pointRadius: 4.5,
                    borderWidth: 2,
                    spanGaps: true
                },
                {
                    label: `USGS Baseline (x_ref = ${prof.usgs_ref_m ?? 'N/A'} m)`,
                    data: allDates.map(() => prof.usgs_ref_m ?? null),
                    borderColor: '#718096',
                    borderDash: [6, 6],
                    pointRadius: 0,
                    borderWidth: 1.4,
                    fill: false
                }
            ];
            this.transectProfileChart.update();
        }

        const elRef = document.getElementById('inspector-xref');
        const elSlope = document.getElementById('inspector-slope');
        const elExcursion = document.getElementById('inspector-excursion');
        if (elRef) elRef.textContent = prof.usgs_ref_m !== null ? `${prof.usgs_ref_m} m` : 'N/A';
        if (elSlope) elSlope.textContent = `tan β = ${prof.tan_beta_model}`;
        if (elExcursion) {
            elExcursion.textContent = prof.stl_seasonal_excursion_m ? `${prof.stl_seasonal_excursion_m} m` : 'N/A';
        }

        const rtkTbody = document.getElementById('rtk-transect-tbody');
        if (rtkTbody) {
            if (!prof.rtk_surveys || prof.rtk_surveys.length === 0) {
                rtkTbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:#718096;">No direct 3D RTK-GPS Wheelie profile recorded on this transect (select CA_S017_T042, CA_S018_T001, or CA_S019_T001).</td></tr>`;
            } else {
                const fmtCell = m => {
                    if (!m) return '—';
                    const err = m.res_direct_m !== null && m.res_direct_m !== undefined ? m.res_direct_m : m.res_mhw_m;
                    const errTxt = err !== null && err !== undefined ? `${err > 0 ? '+' : ''}${err} m` : 'span';
                    return `${m.x_raw_m} m <small>(${errTxt}, ${m.sat_date.slice(5)})</small>`;
                };
                rtkTbody.innerHTML = prof.rtk_surveys
                    .map(r => `
                        <tr>
                            <td><strong>${r.survey_date}</strong></td>
                            <td><strong>${r.insitu_mhw_m ?? '—'} m</strong></td>
                            <td>${r.n_points}</td>
                            <td>${fmtCell(r.ps_match)}</td>
                            <td>${fmtCell(r.s2_match)}</td>
                            <td>${fmtCell(r.ls_match)}</td>
                        </tr>
                    `)
                    .join('');
            }
        }
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = MetricsDashboard;
}
