/**
 * GIST 250 Geoportal - Map & 8-Step Geographical Product Engine
 * Renders step-specific spatial products, multi-sensor shoreline overlays, and interactive transect selection
 */

class GeoportalMap {
    constructor(center = [33.189, -117.381], zoom = 14, onTransectClick = null) {
        this.center = center;
        this.zoom = zoom;
        this.onTransectClick = onTransectClick;
        this.map = null;
        this.baseTransectsLayer = null;
        this.activeProductGroup = null;
        this.selectedTransectHighlight = null;
        this.currentSurveyDate = '2024-02-09';
        this.init();
    }

    init() {
        this.map = L.map('map', {
            center: this.center,
            zoom: this.zoom,
            zoomControl: true
        });

        const esriSatellite = L.tileLayer(
            'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
            {
                attribution: 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics, USDA, USGS',
                maxZoom: 19
            }
        );

        const osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors',
            maxZoom: 19
        });

        esriSatellite.addTo(this.map);

        this.baseTransectsLayer = L.layerGroup().addTo(this.map);
        this.activeProductGroup = L.layerGroup().addTo(this.map);
        this.selectedTransectHighlight = L.layerGroup().addTo(this.map);

        // Dynamic Date-Matched Satellite Overlays across all 6 Scripps RTK-GPS Survey Windows
        this.satDatesMeta = {
            '2023-11-26': { ps_date: '2023-11-17', s2_date: '2023-11-24', landsat_date: '2023-11-02', shift_m: 0.54 },
            '2023-12-26': { ps_date: '2023-12-17', s2_date: '2023-12-24', landsat_date: '2023-12-28', shift_m: 1.92 },
            '2024-01-25': { ps_date: '2024-01-30', s2_date: '2024-01-23', landsat_date: '2024-01-29', shift_m: 0.80 },
            '2024-02-09': { ps_date: '2024-02-10', s2_date: '2024-02-12', landsat_date: '2024-02-22', shift_m: 1.37 },
            '2024-03-08': { ps_date: '2024-03-16', s2_date: '2024-03-08', landsat_date: '2024-03-09', shift_m: 2.15 },
            '2024-04-05': { ps_date: '2024-04-07', s2_date: '2024-04-07', landsat_date: '2024-04-02', shift_m: 1.84 }
        };

        this.satOverlays = {
            ps_visible_full: L.imageOverlay(
                'assets/rasters/ps_3m_visible_full_2024-02-09.png',
                [[33.165145, -117.410889], [33.211116, -117.355957]],
                { opacity: 0.98, interactive: false }
            ),
            ps_aligned: L.imageOverlay(
                'assets/rasters/ps_3m_rgb_aligned_2024-02-09.png',
                [[33.165865, -117.402214], [33.210129, -117.359789]],
                { opacity: 0.96, interactive: false }
            ),
            ps_raw: L.imageOverlay(
                'assets/rasters/ps_3m_rgb_raw_2024-02-09.png',
                [[33.165865, -117.402214], [33.210129, -117.359789]],
                { opacity: 0.96, interactive: false }
            ),
            s2_ref: L.imageOverlay(
                'assets/rasters/s2_10m_rgb_2024-02-09.png',
                [[33.165837, -117.402278], [33.210129, -117.359738]],
                { opacity: 0.98, interactive: false }
            ),
            landsat_30m: L.imageOverlay(
                'assets/rasters/landsat_30m_rgb_2024-02-09.png',
                [[33.165746, -117.402278], [33.210130, -117.359647]],
                { opacity: 0.98, interactive: false }
            )
        };
        this.currentSatKey = 'none';

        const baseMaps = {
            'Satellite (Esri World Imagery)': esriSatellite,
            'Cartographic (OpenStreetMap)': osm
        };

        const overlayMaps = {
            '📏 53 Beach Profiles (USGS)': this.baseTransectsLayer,
            '🎯 Active Workflow Map Layer': this.activeProductGroup,
            '🛰️ PlanetScope 3 m (Car-Lane Pixels — Dynamic Date)': this.satOverlays.ps_visible_full,
            '🛰️ Landsat 8/9 30 m (Basketball-Court Pixels — Dynamic Date)': this.satOverlays.landsat_30m,
            '🛰️ Sentinel-2 10 m (5-Day Public — Dynamic Date)': this.satOverlays.s2_ref,
            '🎯 PlanetScope 3 m Strip (15 cm Street-Locked)': this.satOverlays.ps_aligned,
            '⚠️ PlanetScope 3 m Strip (Raw Orbit Wobble)': this.satOverlays.ps_raw
        };

        L.control.layers(baseMaps, overlayMaps, { position: 'topleft' }).addTo(this.map);
        L.control.scale({ imperial: true, metric: true, position: 'bottomleft' }).addTo(this.map);

        // Reset Study Extent button (Roth / Shneiderman overview-first ergonomics)
        const resetCtrl = L.control({ position: 'topleft' });
        resetCtrl.onAdd = () => {
            const btn = L.DomUtil.create('button', 'leaflet-bar map-reset-btn');
            btn.type = 'button';
            btn.title = 'Reset map to full 3.9 km Oceanside study coast';
            btn.setAttribute('aria-label', 'Reset map extent');
            btn.innerHTML = '⌂';
            L.DomEvent.disableClickPropagation(btn);
            btn.addEventListener('click', () => {
                this.map.setView(this.center, this.zoom);
            });
            return btn;
        };
        resetCtrl.addTo(this.map);

        // Bind floating Satellite Imagery Switcher bar buttons
        document.querySelectorAll('.sat-overlay-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const satKey = btn.getAttribute('data-sat');
                this.setSatelliteOverlay(satKey);
            });
        });

        // Force Leaflet recalculation after DOM and flex render
        setTimeout(() => { if (this.map) this.map.invalidateSize(); }, 200);
        setTimeout(() => { if (this.map) this.map.invalidateSize(); }, 600);
        window.addEventListener('resize', () => { if (this.map) this.map.invalidateSize(); });
    }

    updateSatelliteUrlsForDate(surveyDate) {
        if (!this.satOverlays || !this.satDatesMeta) return;
        const winKey = (surveyDate && this.satDatesMeta[surveyDate]) ? surveyDate : '2024-02-09';
        const info = this.satDatesMeta[winKey];

        this.satOverlays.ps_visible_full.setUrl(`assets/rasters/ps_3m_visible_full_${winKey}.png`);
        this.satOverlays.ps_aligned.setUrl(`assets/rasters/ps_3m_rgb_aligned_${winKey}.png`);
        this.satOverlays.ps_raw.setUrl(`assets/rasters/ps_3m_rgb_raw_${winKey}.png`);
        this.satOverlays.s2_ref.setUrl(`assets/rasters/s2_10m_rgb_${winKey}.png`);
        this.satOverlays.landsat_30m.setUrl(`assets/rasters/landsat_30m_rgb_${winKey}.png`);

        const badge = document.getElementById('sat-date-badge');
        if (badge && info) {
            badge.textContent = `📅 Scene: PS ${info.ps_date} | S2 ${info.s2_date} | L8/9 ${info.landsat_date}`;
        }
    }

    setSatelliteOverlay(satKey) {
        if (!this.satOverlays) return;
        this.updateSatelliteUrlsForDate(this.currentSurveyDate);
        Object.values(this.satOverlays).forEach(layer => {
            if (this.map.hasLayer(layer)) this.map.removeLayer(layer);
        });
        this.currentSatKey = satKey || 'none';
        if (this.currentSatKey !== 'none' && this.satOverlays[this.currentSatKey]) {
            this.satOverlays[this.currentSatKey].addTo(this.map);
            this.satOverlays[this.currentSatKey].bringToBack();
        }
        document.querySelectorAll('.sat-overlay-btn').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-sat') === this.currentSatKey);
        });
    }

    renderBaseTransects(transectsGeoJSON) {
        if (!transectsGeoJSON) return;
        this.baseTransectsLayer.clearLayers();

        const layer = L.geoJSON(transectsGeoJSON, {
            style: {
                color: 'rgba(255, 255, 255, 0.38)',
                weight: 1.5,
                dashArray: '3,3'
            },
            onEachFeature: (feature, l) => {
                const tid = feature.properties?.transect_id || feature.properties?.id;
                l.on('click', () => {
                    if (this.onTransectClick && tid) this.onTransectClick(tid);
                });
                l.bindTooltip(`Transect ${tid} (Click to inspect RTK & Satellite profile)`, {
                    sticky: true,
                    direction: 'top'
                });
            }
        });

        this.baseTransectsLayer.addLayer(layer);
    }

    highlightTransect(transectId, transectsGeoJSON) {
        this.selectedTransectHighlight.clearLayers();
        if (!transectId || !transectsGeoJSON) return;

        const feat = (transectsGeoJSON.features || []).find(
            f => (f.properties?.transect_id || f.properties?.id) === transectId
        );
        if (!feat) return;

        const hl = L.geoJSON(feat, {
            style: {
                color: '#FFCC00',
                weight: 5,
                opacity: 0.95
            }
        });
        this.selectedTransectHighlight.addLayer(hl);
    }

    activateStepProduct(stepObj, allData, surveyDateFilter = null) {
        if (!stepObj || !allData) return;
        if (surveyDateFilter) this.currentSurveyDate = surveyDateFilter;
        this.updateSatelliteUrlsForDate(this.currentSurveyDate);

        this.activeProductGroup.clearLayers();
        const stepNum = stepObj.number;
        let legendHtml = '';

        if (stepNum === 1) {
            // Step 1: Cloud-Clipped Study Strip + Cloud Screening Zone (Okabe-Ito CUD-safe)
            if (allData.beachPolygons) {
                const roiLayer = L.geoJSON(allData.beachPolygons, {
                    style: {
                        color: '#56B4E9',
                        weight: 3,
                        fillColor: '#0072B2',
                        fillOpacity: 0.24
                    },
                    onEachFeature: (f, l) => {
                        l.bindPopup(`
                            <div class="popup-title">🛰️ Step 1: Cloud-Clipped Study Strip</div>
                            <div class="popup-row"><span class="prop-name">Area:</span><span class="prop-val">2.20 km² (53 Beach Profiles)</span></div>
                            <div class="popup-row"><span class="prop-name">PlanetScope (3 m):</span><span class="prop-val">26 clear strips (24 dates)</span></div>
                            <div class="popup-row"><span class="prop-name">Sentinel-2 (10 m):</span><span class="prop-val">25 clear dates (~3.6/mo)</span></div>
                            <div class="popup-row"><span class="prop-name">Landsat 8/9 (15/30 m):</span><span class="prop-val">10 clear dates (~1.4/mo)</span></div>
                            <div class="popup-row"><span class="prop-name">Combined Clear Views:</span><span class="prop-val">49 unique dates (~7/mo)</span></div>
                        `);
                    }
                });
                this.activeProductGroup.addLayer(roiLayer);
            }
            if (allData.cloudMask) {
                const maskLayer = L.geoJSON(allData.cloudMask, {
                    style: {
                        color: '#E69F00',
                        weight: 2,
                        dashArray: '5,5',
                        fillColor: '#E69F00',
                        fillOpacity: 0.14
                    },
                    onEachFeature: (f, l) => {
                        l.bindPopup(`
                            <div class="popup-title">☁️ Coastal Cloud &amp; Fog Check Zone</div>
                            <div class="popup-row"><span class="prop-name">Screening Match:</span><span class="prop-val">100% (40/40 checked scenes)</span></div>
                            <div class="popup-row"><span class="prop-name">Extra Quota Spent:</span><span class="prop-val">0 km² (Clipped in GEE)</span></div>
                        `);
                    }
                });
                this.activeProductGroup.addLayer(maskLayer);
            }
            legendHtml = `
                <span class="legend-item"><i style="background:#0072B2;border:1px solid #56B4E9"></i> 2.20 km² Cloud-Clipped Strip (53 Profiles)</span>
                <span class="legend-item"><i style="background:rgba(230,159,0,0.4);border:1px dashed #E69F00"></i> Marine Fog Screening Zone</span>
            `;
        } else if (stepNum === 2) {
            if (this.currentSatKey === 'none') {
                this.setSatelliteOverlay('ps_aligned');
            }
            if (allData.step2Coreg) {
                const coregLayer = L.geoJSON(allData.step2Coreg, {
                    style: {
                        color: '#FFCC00',
                        weight: 3.5,
                        opacity: 0.95
                    },
                    onEachFeature: (f, l) => {
                        const p = f.properties;
                        const c0 = f.geometry.coordinates[0];
                        const ptMarker = L.circleMarker([c0[1], c0[0]], {
                            radius: 5,
                            fillColor: '#0072B2',
                            color: '#FFCC00',
                            weight: 2,
                            fillOpacity: 1
                        });
                        const popup = `
                            <div class="popup-title">🎯 Step 2: Street-Lock Anchor ${p.id}</div>
                            <div class="popup-row"><span class="prop-name">Fixed Landmark:</span><span class="prop-val">${p.feature_type}</span></div>
                            <div class="popup-row"><span class="prop-name">Wobble Removed:</span><span class="prop-val">${p.shift_m} m (${p.dx_m} m, ${p.dy_m} m)</span></div>
                            <div class="popup-row"><span class="prop-name">Lock Precision:</span><span class="prop-val">15 cm (0.05 px to Sentinel-2)</span></div>
                        `;
                        l.bindPopup(popup);
                        ptMarker.bindPopup(popup);
                        this.activeProductGroup.addLayer(ptMarker);
                    }
                });
                this.activeProductGroup.addLayer(coregLayer);
            }
            legendHtml = `
                <span class="legend-item"><i style="background:#0072B2;border:2px solid #FFCC00;border-radius:50%"></i> Fixed Street / Roof Anchor</span>
                <span class="legend-item"><i style="background:#FFCC00;height:3px"></i> Camera Wobble Removed (25× zoom)</span>
            `;
        } else if (stepNum === 3) {
            if (allData.step3RefBuffer) {
                const bufLayer = L.geoJSON(allData.step3RefBuffer, {
                    filter: f => f.properties.layer_type !== 'landsat_usgs_ref_point',
                    style: f => {
                        if (f.properties.layer_type === 'buffer_corridor') {
                            return {
                                color: '#56B4E9',
                                weight: 1.8,
                                dashArray: '4,4',
                                fillColor: '#009E73',
                                fillOpacity: 0.22
                            };
                        }
                        return {
                            color: '#FFCC00',
                            weight: 3.5,
                            dashArray: '6,4'
                        };
                    },
                    onEachFeature: (f, l) => {
                        const p = f.properties;
                        l.bindPopup(`
                            <div class="popup-title">🛡️ Step 3: ${p.name}</div>
                            <div class="popup-row"><span class="prop-name">City/Rock Split:</span><span class="prop-val">96.0% Accuracy (0.935 F1)</span></div>
                            <p style="margin:6px 0 0;font-size:0.8rem;color:#4a5568;">Separates bright rooftops and dark granite boulders from beach sand inside the ±50 m coastal ribbon.</p>
                        `);
                    }
                });
                this.activeProductGroup.addLayer(bufLayer);
            }
            legendHtml = `
                <span class="legend-item"><i style="background:rgba(0,158,115,0.35);border:1px dashed #56B4E9"></i> ±50 m Beach Search Corridor</span>
                <span class="legend-item"><i style="background:#FFCC00;height:3px"></i> Historical USGS Baseline</span>
            `;
        } else if (stepNum === 4) {
            // Step 4: Instantaneous Sub-Pixel Waterlines (x_raw) across PS 3m, S2 10m, Landsat 15m
            if (allData.step4RawWaterlines) {
                const rawLayer = L.geoJSON(allData.step4RawWaterlines, {
                    style: f => {
                        const s = f.properties.sensor || '';
                        const isPS = s.includes('PlanetScope');
                        const isLS = s.includes('Landsat');
                        const isHighTide = f.properties.z_tide_m > 0.5;
                        return {
                            color: isPS ? (isHighTide ? '#0077C4' : '#38b2ac') : (isLS ? '#ed8936' : '#00d2d3'),
                            weight: isPS ? 3 : 2.5,
                            dashArray: isPS ? null : (isLS ? '2,4' : '5,4')
                        };
                    },
                    pointToLayer: (f, latlng) => {
                        const s = f.properties.sensor || '';
                        const isPS = s.includes('PlanetScope');
                        const isLS = s.includes('Landsat');
                        return L.circleMarker(latlng, {
                            radius: 4,
                            fillColor: isPS ? '#0077C4' : (isLS ? '#ed8936' : '#00d2d3'),
                            color: '#fff',
                            weight: 1,
                            fillOpacity: 0.9
                        });
                    },
                    onEachFeature: (f, l) => {
                        const p = f.properties;
                        if (p.transect_id) {
                            l.on('click', () => {
                                if (this.onTransectClick) this.onTransectClick(p.transect_id);
                            });
                        }
                        l.bindPopup(`
                            <div class="popup-title">🌊 Step 4: Raw Sub-Pixel Waterline (x_raw)</div>
                            <div class="popup-row"><span class="prop-name">Sensor:</span><span class="prop-val">${p.sensor}</span></div>
                            <div class="popup-row"><span class="prop-name">Date:</span><span class="prop-val">${p.sat_date}</span></div>
                            ${p.transect_id ? `<div class="popup-row"><span class="prop-name">Transect:</span><span class="prop-val">${p.transect_id}</span></div>` : ''}
                            ${p.x_raw_m !== undefined ? `<div class="popup-row"><span class="prop-name">Raw Waterline (x_raw):</span><span class="prop-val">${p.x_raw_m} m</span></div>` : ''}
                            <div class="popup-row"><span class="prop-name">Overpass Tide (z_tide):</span><span class="prop-val">${p.z_tide_m} m NAVD88</span></div>
                            <div class="popup-row"><span class="prop-name">Near-MSL ±0.50m Ops:</span><span class="prop-val">${p.in_msl_050m ? '✅ Retained' : 'Filtered Out'}</span></div>
                        `);
                    }
                });
                this.activeProductGroup.addLayer(rawLayer);
            }
            legendHtml = `
                <span class="legend-item"><i style="background:#0077C4;height:3px"></i> PS 3m x_raw (High Tide +1.64 m)</span>
                <span class="legend-item"><i style="background:#38b2ac;height:3px"></i> PS 3m x_raw (Sub-MLLW −0.10 m)</span>
                <span class="legend-item"><i style="background:#00d2d3;height:3px"></i> S2 10m x_raw (SWIR1)</span>
                <span class="legend-item"><i style="background:#ed8936;height:3px"></i> Landsat 15m Pan x_raw</span>
            `;
        } else if (stepNum === 5) {
            // Step 5: Decoupled Problem 1 (x_raw at z_water) vs Problem 2 (Linear 1/tan β MHW Shift)
            if (allData.step5TidalCorrection) {
                const tidalLayer = L.geoJSON(allData.step5TidalCorrection, {
                    style: () => ({
                        color: '#e53e3e',
                        weight: 3.5,
                        opacity: 0.9
                    }),
                    onEachFeature: (f, l) => {
                        const p = f.properties;
                        const cRaw = f.geometry.coordinates[0];
                        const cMhw = f.geometry.coordinates[1];
                        const rawDot = L.circleMarker([cRaw[1], cRaw[0]], {
                            radius: 4.5,
                            fillColor: '#0C6B8A',
                            color: '#fff',
                            weight: 1.5,
                            fillOpacity: 1
                        });
                        const mhwDot = L.circleMarker([cMhw[1], cMhw[0]], {
                            radius: 4,
                            fillColor: '#C2410C',
                            color: '#fff',
                            weight: 1,
                            fillOpacity: 0.95
                        });
                        const popup = `
                            <div class="popup-title">📐 Step 5: Direct z_water vs. Linear Slope (${p.transect_id})</div>
                            <div class="popup-row"><span class="prop-name">Pass Date / Tide:</span><span class="prop-val">${p.sat_date} (${p.z_tide_m} m NAVD88)</span></div>
                            <div class="popup-row"><span class="prop-name">Raw Waterline (x_raw):</span><span class="prop-val">${p.x_raw_m} m</span></div>
                            <div class="popup-row"><span class="prop-name">Direct Error at z_water:</span><span class="prop-val">${p.error_direct_m !== null && p.error_direct_m !== undefined ? `${p.error_direct_m > 0 ? '+' : ''}${p.error_direct_m} m` : 'Out of span'}</span></div>
                            <div class="popup-row"><span class="prop-name">Linear MHW Shift (1/tan β):</span><span class="prop-val">${p.dx_tidal_m > 0 ? '+' : ''}${p.dx_tidal_m} m</span></div>
                            <div class="popup-row"><span class="prop-name">MHW Proj. Error:</span><span class="prop-val">${p.error_mhw_m !== null && p.error_mhw_m !== undefined ? `${p.error_mhw_m > 0 ? '+' : ''}${p.error_mhw_m} m` : '—'}</span></div>
                        `;
                        l.bindPopup(popup);
                        rawDot.bindPopup(popup);
                        mhwDot.bindPopup(popup);
                        l.on('click', () => {
                            if (this.onTransectClick) this.onTransectClick(p.transect_id);
                        });
                        this.activeProductGroup.addLayer(rawDot);
                        this.activeProductGroup.addLayer(mhwDot);
                    }
                });
                this.activeProductGroup.addLayer(tidalLayer);
            }
            legendHtml = `
                <span class="legend-item"><i style="background:#0C6B8A;border-radius:50%"></i> Direct x_raw at z_water (8.95 m RMSE)</span>
                <span class="legend-item"><i style="background:#e53e3e;height:3px"></i> Straight-Line 1/tan β Terrace Overshoot</span>
                <span class="legend-item"><i style="background:#C2410C;border-radius:50%"></i> Old MHW Slope Offset (36.42 m RMSE)</span>
            `;
        } else if (stepNum === 6) {
            // Step 6: 4-Constellation Direct Overlay (3D Scripps RTK at z_water vs PS 3m vs S2 10m vs Landsat 15m)
            if (allData.step3RefBuffer) {
                const refLine = L.geoJSON(allData.step3RefBuffer, {
                    filter: f => f.properties.layer_type === 'landsat_usgs_ref_line',
                    style: {
                        color: '#cbd5e0',
                        weight: 2,
                        dashArray: '6,6',
                        opacity: 0.75
                    }
                });
                this.activeProductGroup.addLayer(refLine);
            }
            if (allData.step6RtkValidation) {
                const targetDate = this.currentSurveyDate || '2024-02-09';
                // Dark halo casing under shoreline lines so lines pop over bright surf foam & sand
                const haloLayer = L.geoJSON(allData.step6RtkValidation, {
                    filter: f => {
                        const gType = f.geometry?.type || '';
                        if (!gType.includes('Line')) return false;
                        return targetDate === 'ALL' ? true : f.properties.survey_date === targetDate;
                    },
                    style: { color: '#0b1e36', weight: 6.0, opacity: 0.65 },
                    interactive: false
                });
                this.activeProductGroup.addLayer(haloLayer);

                const valLayer = L.geoJSON(allData.step6RtkValidation, {
                    filter: f => {
                        if (targetDate === 'ALL') return true;
                        return f.properties.survey_date === targetDate;
                    },
                    style: f => {
                        const grp = f.properties.layer_group;
                        if (grp === 'rtk_gps_line') return { color: '#FFCC00', weight: 3.6, opacity: 0.98 };
                        if (grp === 'planetscope_mhw_line') return { color: '#56B4E9', weight: 3.2, opacity: 0.96 };
                        if (grp === 'sentinel2_mhw_line') return { color: '#009E73', weight: 2.8, dashArray: '5,4', opacity: 0.94 };
                        if (grp === 'landsat_mhw_line') return { color: '#D55E00', weight: 2.5, dashArray: '2,4', opacity: 0.94 };
                        return { color: '#fff', weight: 2 };
                    },
                    pointToLayer: (f, latlng) => {
                        const grp = f.properties.layer_group;
                        let fill = '#FFCC00';
                        let radius = 5.5;
                        if (grp === 'planetscope_mhw') { fill = '#0072B2'; radius = 4.6; }
                        else if (grp === 'sentinel2_mhw') { fill = '#009E73'; radius = 4.3; }
                        else if (grp === 'landsat_mhw') { fill = '#D55E00'; radius = 4.2; }
                        return L.circleMarker(latlng, {
                            radius,
                            fillColor: fill,
                            color: '#0b1e36',
                            weight: 1.5,
                            fillOpacity: 0.96
                        });
                    },
                    onEachFeature: (f, l) => {
                        const p = f.properties;
                        if (p.transect_id) {
                            l.on('click', () => {
                                if (this.onTransectClick) this.onTransectClick(p.transect_id);
                            });
                        }
                        l.bindPopup(`
                            <div class="popup-title">🎯 ${p.source}</div>
                            <div class="popup-row"><span class="prop-name">Survey Window:</span><span class="prop-val">${p.survey_date}</span></div>
                            ${p.sat_date ? `<div class="popup-row"><span class="prop-name">Satellite Overpass:</span><span class="prop-val">${p.sat_date} (${p.z_water_m ?? '—'} m)</span></div>` : ''}
                            ${p.transect_id ? `<div class="popup-row"><span class="prop-name">Transect:</span><span class="prop-val">${p.transect_id}</span></div>` : ''}
                            ${p.x_mhw_m !== undefined && p.x_mhw_m !== null ? `<div class="popup-row"><span class="prop-name">Cross-Shore Position:</span><span class="prop-val">${p.x_mhw_m} m</span></div>` : ''}
                            ${p.rtk_mhw_m !== undefined && p.rtk_mhw_m !== null ? `<div class="popup-row"><span class="prop-name">3D RTK at z_water:</span><span class="prop-val">${p.rtk_mhw_m} m</span></div>` : ''}
                            ${p.residual_mhw_m !== undefined && p.residual_mhw_m !== null ? `<div class="popup-row"><span class="prop-name">Direct Error (z_water):</span><span class="prop-val">${p.residual_mhw_m > 0 ? '+' : ''}${p.residual_mhw_m} m</span></div>` : ''}
                            ${p.n_points ? `<div class="popup-row"><span class="prop-name">3D RTK Points:</span><span class="prop-val">${p.n_points} pts (tan β = ${p.slope_tan_beta || 'N/A'})</span></div>` : ''}
                        `);
                    }
                });
                this.activeProductGroup.addLayer(valLayer);
            }
            legendHtml = `
                <span class="legend-item"><i style="background:#FFCC00;border:1px solid #000;border-radius:50%"></i> 3D GPS Walk (Water Height)</span>
                <span class="legend-item"><i style="background:#0072B2;border-radius:50%"></i> PlanetScope 3 m</span>
                <span class="legend-item"><i style="background:#009E73;border-radius:50%"></i> Sentinel-2 10 m</span>
                <span class="legend-item"><i style="background:#D55E00;border-radius:50%"></i> Landsat 8/9 15 m</span>
            `;
        } else if (stepNum === 7) {
            // Step 7: Okabe-Ito Colorblind-Safe El Niño Beach Swing Choropleth (Zero red-green stoplight!)
            if (allData.step7ChangeRates) {
                const halo7 = L.geoJSON(allData.step7ChangeRates, {
                    style: { color: '#0b1e36', weight: 6.5, opacity: 0.6 },
                    interactive: false
                });
                this.activeProductGroup.addLayer(halo7);
                const changeLayer = L.geoJSON(allData.step7ChangeRates, {
                    style: f => {
                        const exc = f.properties.winter_excursion_m || 0;
                        const color = exc > 35 ? '#D55E00' : (exc > 20 ? '#E69F00' : '#56B4E9');
                        return {
                            color,
                            weight: 4,
                            opacity: 0.95
                        };
                    },
                    onEachFeature: (f, l) => {
                        const p = f.properties;
                        l.on('click', () => {
                            if (this.onTransectClick) this.onTransectClick(p.transect_id);
                        });
                        l.bindPopup(`
                            <div class="popup-title">📉 Step 7: El Niño Beach Swing (${p.transect_id})</div>
                            <div class="popup-row"><span class="prop-name">Beach Type:</span><span class="prop-val">${p.regime}</span></div>
                            <div class="popup-row"><span class="prop-name">2023–24 Storm Swing:</span><span class="prop-val">${p.winter_excursion_m} m</span></div>
                            <div class="popup-row"><span class="prop-name">Typical Historical Swing:</span><span class="prop-val">${p.usgs_historical_excursion_m || 'N/A'} m</span></div>
                            <div class="popup-row"><span class="prop-name">Narrowest / Widest:</span><span class="prop-val">${p.min_winter_mhw_m} m / ${p.max_winter_mhw_m} m</span></div>
                        `);
                    }
                });
                this.activeProductGroup.addLayer(changeLayer);
            }
            legendHtml = `
                <span class="legend-item"><i style="background:#D55E00;height:4px"></i> Large El Niño Swing (&gt; 35 m)</span>
                <span class="legend-item"><i style="background:#E69F00;height:4px"></i> Moderate Swing (20–35 m)</span>
                <span class="legend-item"><i style="background:#56B4E9;height:4px"></i> Narrow / Rock-Limited (&lt; 20 m)</span>
            `;
        } else if (stepNum === 8) {
            if (allData.step7ChangeRates) {
                this.activeProductGroup.addLayer(
                    L.geoJSON(allData.step7ChangeRates, {
                        style: { color: 'rgba(255,255,255,0.5)', weight: 2 }
                    })
                );
            }
            if (allData.step8Hotspots) {
                const hotspotLayer = L.geoJSON(allData.step8Hotspots, {
                    pointToLayer: (f, latlng) => {
                        const isCrit = f.properties.risk_level.startsWith('CRITICAL');
                        return L.circleMarker(latlng, {
                            radius: isCrit ? 7.5 : 5.8,
                            fillColor: isCrit ? '#D55E00' : '#E69F00',
                            color: '#0b1e36',
                            weight: 2,
                            fillOpacity: 0.96
                        });
                    },
                    onEachFeature: (f, l) => {
                        const p = f.properties;
                        l.on('click', () => {
                            if (this.onTransectClick) this.onTransectClick(p.transect_id);
                        });
                        l.bindPopup(`
                            <div class="popup-title">⚠️ Step 8: Narrow Beach Hotspot (${p.transect_id})</div>
                            <div class="popup-row"><span class="prop-name">Pinch-Point Tier:</span><span class="prop-val">${p.risk_level}</span></div>
                            <div class="popup-row"><span class="prop-name">Narrowest Dry Sand:</span><span class="prop-val">${p.min_winter_mhw_m} m</span></div>
                            <div class="popup-row"><span class="prop-name">Storm Swing:</span><span class="prop-val">${p.winter_excursion_m} m</span></div>
                            <p style="margin:6px 0 0;font-size:0.8rem;color:#9a3412;"><strong>Why 3-m CubeSats + Capstone Matter:</strong> ${p.recommendation}</p>
                        `);
                    }
                });
                this.activeProductGroup.addLayer(hotspotLayer);
            }
            legendHtml = `
                <span class="legend-item"><i style="background:#D55E00;border:2px solid #fff;border-radius:50%"></i> Narrow Rock-Wall Pinch-Point (&lt; 12 m sand)</span>
                <span class="legend-item"><i style="background:#E69F00;border:2px solid #fff;border-radius:50%"></i> Large Storm Retreat (&gt; 35 m)</span>
            `;
        }

        // Update floating banner on map
        const bannerTitle = document.getElementById('active-product-title');
        const bannerDesc = document.getElementById('active-product-desc');
        const bannerLegend = document.getElementById('active-product-legend');
        if (bannerTitle) bannerTitle.textContent = `${stepObj.title} — ${stepObj.geoProductTitle}`;
        if (bannerDesc) bannerDesc.textContent = stepObj.geoProductExplanation;
        if (bannerLegend) bannerLegend.innerHTML = legendHtml;
    }

    fitToBounds(geojsonData) {
        if (!geojsonData) return;
        const temp = L.geoJSON(geojsonData);
        const bounds = temp.getBounds();
        if (bounds.isValid()) {
            this.map.fitBounds(bounds, { padding: [30, 30], maxZoom: 15 });
        }
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = GeoportalMap;
}
