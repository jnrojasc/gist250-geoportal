/**
 * GIST 250 Geoportal - 8-Step Plain-Language Workflow & Geographical Product Explorer
 * Aligned 1-to-1 with the 7-slide Modelo v3.1 presentation & scicomm-translator rules
 */

class PipelineExplainer {
    constructor(onStepSelect) {
        this.onStepSelect = onStepSelect;
        this.currentMode = 'full';
        this.activeStep = 6;
        this.steps = [
            {
                number: 1,
                title: '1. Clip & Screen in Cloud',
                tool: 'Google Earth Engine · Zero Giant Downloads',
                whatWeAdd: 'Cuts tiny 2.2 km² beach strips in the cloud — yielding 49 clear dates (~7/month)',
                geoProductTitle: 'Oceanside 2.20 km² Cloud-Clipped Study Strip & Cloud Screening Zone',
                geoProductExplanation: 'Maps our 3.9 km Oceanside test strip across 53 shore-normal beach profiles (wide open sand in the north, narrow rock wall in the south), clipped in Google Earth Engine without downloading 300-MB full satellite scenes.',
                technical: 'Screens 56 PlanetScope items (26 clear orbital strips / 24 dates), 40 Sentinel-2 passes (25 clear dates), and 26 Landsat 8/9 passes (10 clear dates) = 49 unique cloud-free dates at zero extra commercial quota.'
            },
            {
                number: 2,
                title: '2. Lock to City Streets',
                tool: '15 cm Street Alignment · PlanetScope → Sentinel-2',
                whatWeAdd: 'Locks all 26 CubeSat passes onto fixed streets (~1.8 m camera wobble removed)',
                geoProductTitle: 'Street-Locked Alignment Vectors (dx, dy) on Coastal Roads & Buildings',
                geoProductExplanation: 'Displays alignment vectors anchored on fixed streets, rooftops, and harbor jetties so 1–4 m orbital camera wobble between shoebox-sized CubeSats never looks like false beach erosion.',
                technical: '3-stage masked correlation locks PlanetScope (3 m) to Sentinel-2 reference streets down to 0.05 pixels (15 cm); 26/26 clear strips passed correlation (r = 0.941) and structural-similarity checks.'
            },
            {
                number: 3,
                title: '3. Separate Sand, Rock & Roofs',
                tool: 'Camera-Matched ML · 96% City & Rock Accuracy',
                whatWeAdd: 'Stops bright city rooftops and dark boulders from fooling the water detector',
                geoProductTitle: 'Active ±50 m Beach Search Corridor & Historical USGS Baseline',
                geoProductExplanation: 'Maps the ±50 m beach corridor where our models separate dry sand, dark rock walls, white surf foam, and open water — ignoring inland rooftops and offshore waves.',
                technical: 'Pairs a 5-fold day-separated neural network on 3-m CubeSats (0.935 Macro-F1; 96.0% city/rock accuracy) with verified 20-feature CoastSat infrared models on Sentinel-2 (85.6% yield) and Landsat (80.6% yield).'
            },
            {
                number: 4,
                title: '4. Trace the Water’s Edge',
                tool: '3-m Car-Lane Pixels vs. 10–30 m Public Pixels',
                whatWeAdd: 'Traces 49 clear dates of smooth waterlines across all three satellite fleets',
                geoProductTitle: 'Raw Satellite Waterlines at Each Photo’s Real Water Height',
                geoProductExplanation: 'Shows the exact land–water boundary traced automatically on PlanetScope (3 m, car-lane width), Sentinel-2 (10 m), and sharpened Landsat 8/9 (15 m) at the moment each satellite flew overhead.',
                technical: 'Uses green-vs-near-infrared contrast on 3-m SuperDove (cutting direct error 28% vs. older indices) alongside short-wave infrared contours on nested 10 m, 15 m, and 30 m public grids.'
            },
            {
                number: 5,
                title: '5. Keep Mid-Tide Photos',
                tool: 'Near Mean Sea Level (±0.50 m) · Zero Slope Math',
                whatWeAdd: 'Gives ~1 clean shoreline per week and skips low-tide sandbar guesswork',
                geoProductTitle: 'Why Old Slope Math Failed at Low Tide (Apr 2: 8.95 m Direct vs. 36.42 m Slope Guess)',
                geoProductExplanation: 'Shows on our April 2 low-tide pass why straight-line beach-slope formulas overshoot flat underwater sandbars by +27.5 m — while keeping mid-tide photos gives 27 clean dates (~1/week) with zero slope math.',
                technical: 'Filtering passes within ±0.50 m of Mean Sea Level (+0.774 m) keeps 27 multi-sensor dates (3.9/month) and cuts PlanetScope tide noise by 45% (14.6 → 8.1 m), saving extreme-tide sandbar physics for the Capstone.'
            },
            {
                number: 6,
                title: '6. Check vs. 3D GPS Walks',
                tool: 'Monthly 3D Scripps GPS · Tested at Real Water Height',
                whatWeAdd: 'Proves 3.9 m mid-tide (~1 car length) & 6.1 m overall accuracy on 3-m imagery',
                geoProductTitle: 'Direct Multi-Sensor Check Against 3D Scripps GPS Beach Profiles',
                geoProductExplanation: 'Compares PlanetScope (3 m), Sentinel-2 (10 m), and Landsat 8/9 (15 m) waterlines directly against 3D Scripps GPS beach walks at the exact water height during each photo — locked away until final scoring.',
                technical: 'Checked blind across 6 GPS surveys (13,204 1-m elevation bins, zero slope projection): PlanetScope 3 m hits 3.92 m RMSE near mid-tide (3.40 m ≤66 h; 6.07 m all ≤72 h), beating Sentinel-2 (10.90 m) and Landsat (15.10 m).'
            },
            {
                number: 7,
                title: '7. Track El Niño Beach Loss',
                tool: '3 Satellites Passing the Baton · Weekly Coverage',
                whatWeAdd: 'Catches ~30 m of winter storm sand loss weeks before monthly GPS walks',
                geoProductTitle: '2023–24 El Niño Beach Swing Across All 53 Oceanside Profiles',
                geoProductExplanation: 'Colors each beach profile by how much the shoreline swung during the 2023–24 El Niño storm season. Click any profile (e.g., T#15 / CA_S018_T001) to see all three satellites tracking beach loss together.',
                technical: 'PlanetScope (Jan 1) and Sentinel-2 (Jan 8, 23) captured ~30 m of sand loss weeks before the Jan 25 GPS walk, handed off coverage through cloudy February, and matched the Mar 8 GPS walk within 0.1 m (55.4 vs. 55.3 m).'
            },
            {
                number: 8,
                title: '8. Hotspots & Capstone Bridge',
                tool: 'Narrow Rock-Wall Pinch-Points → Capstone Sand Physics',
                whatWeAdd: 'Flags <12 m narrow beaches today and sets up Capstone sand-volume modeling',
                geoProductTitle: 'Narrow Southern Rock-Wall Pinch-Points & Capstone Next Horizon',
                geoProductExplanation: 'Highlights southern profiles where dry sand narrows below 12 m in front of granite boulders (requiring 3-m CubeSat pixels), and marks the handoff from GIST 250 waterline placement to Capstone sandbar physics.',
                technical: 'GIST 250 solved automated multi-sensor waterline placement and mid-tide tracking; our upcoming Capstone adds curved sandbar models to convert skipped extreme-tide passes into sand-volume budgets (m³/m).'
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
                <div class="pipeline-step ${isActive}" data-step="${step.number}" id="pipeline-step-${step.number}" tabindex="0" role="button" aria-pressed="${step.number === this.activeStep}">
                    <div class="step-header-row">
                        <h4>${step.title}</h4>
                        <span class="step-map-badge">🗺️ Show on Map</span>
                    </div>
                    <div class="step-tool-line">
                        <span class="tool-tag">${step.tool}</span>
                        <span class="improve-tag">✨ ${step.whatWeAdd}</span>
                    </div>
                    <div class="geo-product-box">
                        <strong>Map Layer:</strong> ${step.geoProductTitle}
                        <p>${step.geoProductExplanation}</p>
                    </div>
                    <div class="tech-detail" style="display: ${this.currentMode === 'simplified' ? 'none' : 'block'};">
                        <strong>How We Checked It:</strong> ${step.technical}
                    </div>
                </div>
            `;
        });

        container.innerHTML = html;

        container.querySelectorAll('.pipeline-step').forEach(card => {
            const activate = () => {
                const stepNum = parseInt(card.getAttribute('data-step'), 10);
                this.setActiveStep(stepNum);
            };
            card.addEventListener('click', activate);
            card.addEventListener('keydown', e => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    activate();
                }
            });
        });
    }

    setActiveStep(stepNumber) {
        this.activeStep = stepNumber;
        document.querySelectorAll('.pipeline-step').forEach(el => {
            const n = parseInt(el.getAttribute('data-step'), 10);
            const active = n === stepNumber;
            el.classList.toggle('active-step', active);
            el.setAttribute('aria-pressed', String(active));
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
