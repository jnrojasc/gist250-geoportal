/**
 * GIST 250 Geoportal - 8-Step Educational Pipeline & Geographical Product Explorer
 * Maps each step of the processing chain to its geographical product on the map
 */

class PipelineExplainer {
    constructor(onStepSelect) {
        this.onStepSelect = onStepSelect;
        this.currentMode = 'full';
        this.activeStep = 6; // Default to Step 6 (4-Way Validation overlay) or Step 1
        this.steps = [
            {
                number: 1,
                title: '1. Acquire + Screen',
                tool: 'Planet API · UDM2 cloud/haze mask',
                whatWeAdd: 'Empirical UDM2 usability audit for CA coastal marine layer',
                geoProductTitle: 'Oceanside ROI Chip Boundary & UDM2 Usable-Scene Footprint',
                geoProductExplanation: 'Shows the exact 2.20 km² coastal Region of Interest (ROI) polygon used to clip scenes in the cloud (avoiding 300 MB full-scene downloads) and the offshore marine-layer screening audit zone.',
                technical: 'Requires UDM2 clear_fraction >= 0.85 and ROI coverage >= 0.90. Yields 62 usable PlanetScope days (7–12/mo) vs. 26 Sentinel-2 days (3–5/mo) and ~7 Landsat days during the 2023–24 El Niño winter (100% agreement across 40 human-audited scenes).'
            },
            {
                number: 2,
                title: '2. Co-registration',
                tool: 'AROSICS local (Scheffler et al.)',
                whatWeAdd: 'Local tie-point co-registration default, not global shift',
                geoProductTitle: 'Local Sub-Pixel Tie-Point Shift Vectors (dx, dy)',
                geoProductExplanation: 'Displays a grid of local co-registration vectors anchored on stable back-beach infrastructure (Strand Way seawall, riprap, harbor jetties) that correct 1–3 m geometric jitter between PlanetScope Dove sensors.',
                technical: '128x128 px local Fourier phase-correlation windows align each PlanetScope ROI chip to the Sentinel-2 / NAIP orthorectified base (post-coregistration SSIM > 0.91, sub-pixel RMSE < 0.65 px).'
            },
            {
                number: 3,
                title: '3. Classify + Threshold',
                tool: 'CoastSat.PlanetScope · NDWI + Whitewater Mask',
                whatWeAdd: 'Retrained CA beach classifier + ±50 m reference shoreline buffer',
                geoProductTitle: 'Historical Landsat/USGS Baseline (x_ref) & ±50 m Buffer Corridor',
                geoProductExplanation: 'Maps the historical USGS / Landsat mean shoreline (x_ref) and the ±50 m spatial search corridor around the beach face. Pixels outside this corridor or flagged as high-albedo surf-zone foam are masked out.',
                technical: 'Computes NDWI = (Green - NIR)/(Green + NIR) inside the ±50 m x_ref corridor while masking bright breaking-wave whitewater, reducing PlanetScope MHW RMSE from 62.42 m down to 20.07 m.'
            },
            {
                number: 4,
                title: '4. Sub-pixel Waterline',
                tool: 'Marching squares · PS NEG_NDWI + CoastSat SWIR1 (S2 & L8/9)',
                whatWeAdd: 'Problem 1: Multi-sensor waterline extraction across nested 3/10/15/30 m grids',
                geoProductTitle: 'Instantaneous Multi-Sensor Waterlines (x_raw) at Overpass Water Level',
                geoProductExplanation: 'Shows the raw wet/dry boundary (x_raw) extracted blind at overpass timestamp across PlanetScope (3 m SR), Sentinel-2 (10 m SWIR1), and pansharpened Landsat 8/9 (15 m SWIR1), yielding 49 unique clear winter dates.',
                technical: 'Applies Green II − NIR (NEG_NDWI) on 3-m SuperDove alongside SHA-256-verified 20-feature CoastSat SWIR1 classifiers on nested 10/15/30-m grids inside a tide-centered ±50 m corridor.'
            },
            {
                number: 5,
                title: '5. Near-MSL Ops vs. Slope',
                tool: 'Near-MSL Tide Filter (|z − 0.774 m| ≤ 0.50 m) vs. Linear tan β',
                whatWeAdd: 'Decouples Problem 1 (waterline placement) from Problem 2 (sand-terrace slope bias)',
                geoProductTitle: 'Sub-MLLW Flat-Terrace Slope Artifact (x_raw vs. Linear x_MHW Shift)',
                geoProductExplanation: 'Demonstrates on the Apr 2, 2024 sub-MLLW pass (−0.10 m NAVD88) why direct waterline placement succeeds (8.95 m RMSE at z_water) while linear 1/tan β projection to MHW creates a +27.5 m terrace artifact (36.42 m RMSE).',
                technical: 'Operational exploitation filters passes near Mean Sea Level (+0.774 m ± 0.50 m), retaining 27 multi-sensor dates (3.9/mo) and cutting tidal spread −45% with zero tan β assumptions.'
            },
            {
                number: 6,
                title: '6. Direct 3D RTK Validation',
                tool: '3D Scripps RTK-GPS Profiles (z_water) + PS 3m + S2 10m + L8/9 15m',
                whatWeAdd: 'Blind direct validation at instantaneous z_water across all 6 winter RTK surveys',
                geoProductTitle: '4-Constellation Direct Overlay: 3D RTK (z_water) vs. PS 3m vs. S2 10m vs. Landsat 15m',
                geoProductExplanation: 'Simultaneously maps 3D Scripps RTK-GPS beach profiles interpolated at z_water against PlanetScope 3 m, Sentinel-2 10 m, and Landsat 8/9 15 m waterlines across all 6 valid winter surveys (Nov 2023 – Apr 2024).',
                technical: 'Evaluated blind at z_water (≤72 h, zero 1/tan β projection): PlanetScope 3 m achieves 6.07 m RMSE (3.40 m ≤66 h), outperforming Sentinel-2 10 m (10.90 m) and Landsat 8/9 15/30 m (15.10 / 14.96 m).'
            },
            {
                number: 7,
                title: '7. Change Rates + QA',
                tool: 'DSAS / Event-Scale Tracking · Visual QA',
                whatWeAdd: 'Event-scale storm retreat & recovery, not just decadal linear rates',
                geoProductTitle: 'El Niño Winter Storm Excursion Choropleth (Transect Change Map)',
                geoProductExplanation: 'Colors each of the 55 USGS transects by its 2023–24 El Niño storm excursion (max minus min MHW width) and compares it directly against the historical Landsat/USGS seasonal excursion (stl_seasonal_excursion_m).',
                technical: 'Captures 8 discrete El Niño erosion/recovery events (threshold >= 15 m median drop), including the Jan 1–8, 2024 peak swell event where 93% of transects retreated simultaneously.'
            },
            {
                number: 8,
                title: '8. Impact Indicators + Dashboard',
                tool: 'Python · Interactive Web Geoportal (OPC)',
                whatWeAdd: 'Rapid coastal hazard dissemination layer for California managers',
                geoProductTitle: 'Critical Coastal Pinch-Point & Infrastructure Vulnerability Hotspots',
                geoProductExplanation: 'Highlights coastal hazard hotspots where winter MHW dry-beach width collapsed below 12 m against back-beach riprap and revetments (south of Oceanside Pier), contrasting with wide accretional zones near the harbor.',
                technical: 'Provides immediate GeoJSON/CSV export of vulnerable transects, storm recovery lags, and sub-monthly shoreline states for California Ocean Protection Council (OPC) Track 1 decision support.'
            }
        ];
    }

    renderSteps() {
        const container = document.getElementById('pipeline-steps');
        if (!container) return;

        let html = '';
        this.steps.forEach(step => {
            const isActive = step.number === this.activeStep ? 'active-step' : '';
            html += `
                <div class="pipeline-step ${isActive}" data-step="${step.number}" id="pipeline-step-${step.number}">
                    <div class="step-header-row">
                        <h4>${step.title}</h4>
                        <span class="step-map-badge">🗺️ View Product</span>
                    </div>
                    <div class="step-tool-line">
                        <span class="tool-tag">${step.tool}</span>
                        <span class="improve-tag">✨ ${step.whatWeAdd}</span>
                    </div>
                    <div class="geo-product-box">
                        <strong>Geographical Product:</strong> ${step.geoProductTitle}
                        <p>${step.geoProductExplanation}</p>
                    </div>
                    <div class="tech-detail" style="display: ${this.currentMode === 'simplified' ? 'none' : 'block'};">
                        <strong>Technical & Validation Detail:</strong> ${step.technical}
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;

        // Bind click events to each step card
        container.querySelectorAll('.pipeline-step').forEach(card => {
            card.addEventListener('click', () => {
                const stepNum = parseInt(card.getAttribute('data-step'), 10);
                this.setActiveStep(stepNum);
            });
        });
    }

    setActiveStep(stepNumber) {
        this.activeStep = stepNumber;
        document.querySelectorAll('.pipeline-step').forEach(el => {
            const n = parseInt(el.getAttribute('data-step'), 10);
            el.classList.toggle('active-step', n === stepNumber);
        });
        const stepObj = this.steps.find(s => s.number === stepNumber);
        if (this.onStepSelect && stepObj) {
            this.onStepSelect(stepObj);
        }
    }

    getStep(stepNumber) {
        return this.steps.find(s => s.number === stepNumber);
    }

    toggleViewMode() {
        this.currentMode = this.currentMode === 'full' ? 'simplified' : 'full';
        document.querySelectorAll('.pipeline-step .tech-detail').forEach(el => {
            el.style.display = this.currentMode === 'simplified' ? 'none' : 'block';
        });
        return this.currentMode;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = PipelineExplainer;
}
