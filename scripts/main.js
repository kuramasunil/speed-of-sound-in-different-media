        const materials = {
            air: {
                name: "🌬️ Air",
                speed: 343,
                color: '#4FC3F7',
                spacing: 40,
                jitter: 0.8,
                size: 5,
                pattern: 'random',
                waveMult: 0.05,
                emoji: '🌬️',
                B: 0.000142,
                P: 101.325,
                V: 22.4,
                info: "Sound travels slowest in air (343 m/s). Bulk modulus: 0.000142 GPa at standard conditions."
            },
            water: {
                name: "🌊 Water",
                speed: 1482,
                color: '#4DD0E1',
                spacing: 28,
                jitter: 0.4,
                size: 6,
                pattern: 'hexagonal',
                waveMult: 0.08,
                emoji: '🌊',
                B: 2.15,
                P: 101.325,
                V: 18.0,
                info: "Sound travels 4x faster in water (1482 m/s). Bulk modulus: ~2.15 GPa at 20°C."
            },
            steel: {
                name: "🔩 Steel",
                speed: 5940,
                color: '#78909C',
                spacing: 15,
                jitter: 0.05,
                size: 4,
                pattern: 'grid',
                waveMult: 0.2,
                emoji: '🔩',
                B: 160,
                P: 101.325,
                V: 7.1,
                info: "Sound travels fastest in steel (5940 m/s). Bulk modulus: ~160 GPa for typical steel alloys."
            }
        };

        const state = {
            running: false,
            startTime: 0,
            elapsedTime: 0,
            amp: { c1: 25, c2: 25 },
            freq: { c1: 1, c2: 1 },
            molecules: { c1: [], c2: [] }
        };

        const elements = {
            startBtn: document.getElementById('startBtn'),
            stopBtn: document.getElementById('stopBtn'),
            selects: {
                c1: document.getElementById('medium1'),
                c2: document.getElementById('medium2')
            },
            canvases: {
                c1: document.getElementById('combo1'),
                c2: document.getElementById('combo2')
            },
            infoIcons: {
                i1: document.getElementById('info1'),
                i2: document.getElementById('info2')
            },
            tooltips: {
                t1: document.getElementById('tooltip1'),
                t2: document.getElementById('tooltip2')
            },
            monitors: {
                m1: document.getElementById('mediumDisplay1'),
                m2: document.getElementById('mediumDisplay2'),
                b1: document.getElementById('bValue1'),
                b2: document.getElementById('bValue2'),
                p1: document.getElementById('pValue1'),
                p2: document.getElementById('pValue2'),
                v1: document.getElementById('vValue1'),
                v2: document.getElementById('vValue2'),
                resetBtn: document.getElementById('resetBtn')
            }
        };

        function init() {
            setupEventListeners();
            initCanvases();
            animate();
            elements.selects.c1.value = 'air';
            elements.selects.c2.value = 'water';
            updateMedium('c1', 'air');
            updateMedium('c2', 'water');
        }

        function setupEventListeners() {
            elements.startBtn.addEventListener('click', startSimulation);
            elements.stopBtn.addEventListener('click', stopSimulation);
            elements.monitors.resetBtn.addEventListener('click', resetSimulation);
            elements.selects.c1.addEventListener('change', (e) => {
                updateMedium('c1', e.target.value);
                updateTooltip('c1', e.target.value);
            });
            elements.selects.c2.addEventListener('change', (e) => {
                updateMedium('c2', e.target.value);
                updateTooltip('c2', e.target.value);
            });
            updateTooltip('c1', 'air');
            updateTooltip('c2', 'water');
        }

        function updateTooltip(canvasId, medium) {
            const tooltip = canvasId === 'c1' ? elements.tooltips.t1 : elements.tooltips.t2;
            if (medium && materials[medium]) {
                tooltip.textContent = materials[medium].info;
            }
        }

        function initCanvases() {
            elements.canvases.c1.width = elements.canvases.c1.offsetWidth;
            elements.canvases.c1.height = elements.canvases.c1.offsetHeight;
            elements.canvases.c2.width = elements.canvases.c2.offsetWidth;
            elements.canvases.c2.height = elements.canvases.c2.offsetHeight;
        }

        function startSimulation() {
            const m1 = elements.selects.c1.value;
            const m2 = elements.selects.c2.value;
            if (!m1 || !m2) {
                alert("Please select two materials to compare!");
                return;
            }
            if (!state.running) {
                state.running = true;
                state.startTime = Date.now();
                state.elapsedTime = 0;
            }
        }

        function stopSimulation() {
            state.running = false;
        }

        function resetSimulation() {
            stopSimulation();
            state.elapsedTime = 0;
            const ctx1 = elements.canvases.c1.getContext('2d');
            const ctx2 = elements.canvases.c2.getContext('2d');
            ctx1.clearRect(0, 0, elements.canvases.c1.width, elements.canvases.c1.height);
            ctx2.clearRect(0, 0, elements.canvases.c2.width, elements.canvases.c2.height);
            const m1 = materials[elements.selects.c1.value];
            const m2 = materials[elements.selects.c2.value];
            renderPanel('c1', m1);
            renderPanel('c2', m2);
        }

        function updateMedium(canvasId, medium) {
            if (!medium) return;
            const mat = materials[medium];
            state.molecules[canvasId] = [];
            createMolecules(canvasId, mat);
            if (state.running) {
                state.startTime = Date.now();
                state.elapsedTime = 0;
            }
            renderPanel(canvasId, mat);
            updateMonitor(canvasId, medium);
        }

        function updateMonitor(canvasId, medium) {
            if (!medium) return;
            const mat = materials[medium];
            const prefix = canvasId === 'c1' ? '1' : '2';
            elements.monitors[`m${prefix}`].textContent = `${mat.name}`;
            elements.monitors[`b${prefix}`].textContent = mat.B.toFixed(mat.B < 1 ? 6 : 3);
            elements.monitors[`p${prefix}`].textContent = mat.P.toFixed(3);
            elements.monitors[`v${prefix}`].textContent = mat.V.toFixed(mat.V < 10 ? 2 : 1);
            document.getElementById(`currentEmoji${prefix}`).textContent = mat.emoji;
        }

        function createMolecules(canvasId, mat) {
            const molecules = [];
            const canvas = elements.canvases[canvasId];
            const cols = Math.ceil(canvas.width / mat.spacing) + 1;
            const rows = Math.ceil(canvas.height / mat.spacing) + 1;
            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    let x, y;
                    if (mat.pattern === 'hexagonal') {
                        x = c * mat.spacing + (r % 2 === 0 ? 0 : mat.spacing / 2);
                        y = r * mat.spacing * 0.866;
                        if (x < -mat.size) x += canvas.width + mat.size * 2;
                        if (y < -mat.size) y += canvas.height + mat.size * 2;
                    } else {
                        x = c * mat.spacing;
                        y = r * mat.spacing;
                        if (mat.pattern === 'random') {
                            x += (Math.random() * mat.spacing / 2 - mat.spacing / 4);
                            y += (Math.random() * mat.spacing / 2 - mat.spacing / 4);
                        }
                    }
                    molecules.push({
                        x, y,
                        baseX: x, baseY: y,
                        size: mat.size
                    });
                }
            }
            state.molecules[canvasId] = molecules;
        }

        function updateMolecules(canvasId, jitter) {
            const time = Date.now() / 500;
            state.molecules[canvasId].forEach(mol => {
                mol.x = mol.baseX + Math.sin(time + mol.baseX / 50) * 8 * jitter;
                mol.y = mol.baseY + Math.cos(time * 1.3 + mol.baseY / 60) * 8 * jitter;
            });
        }

        function renderPanel(canvasId, mat) {
            const canvas = elements.canvases[canvasId];
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = 'black';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            updateMolecules(canvasId, mat.jitter);
            ctx.fillStyle = mat.color;
            state.molecules[canvasId].forEach(mol => {
                ctx.beginPath();
                ctx.arc(mol.x, mol.y, mol.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.arc(mol.x - mol.size / 3, mol.y - mol.size / 3, mol.size / 3, 0, Math.PI * 2);
                ctx.fillStyle = mat === materials.steel ? 'rgba(255,255,255,0.8)' : 'rgba(255, 255, 255, 0.8)';
                ctx.fill();
            });
            if (state.running) {
                drawWave(ctx, canvasId, mat);
            }
        }

        function drawWave(ctx, canvasId, mat) {
            const amp = state.amp[canvasId];
            const freq = mat.waveMult ? state.freq[canvasId] * mat.waveMult : state.freq[canvasId];
            const t = state.elapsedTime * 5;
            const wavelength = mat.speed / (freq * 120);
            const points = [];
            const segments = Math.floor(ctx.canvas.width / 2);
            for (let i = 0; i <= segments; i++) {
                const x = (i / segments) * ctx.canvas.width;
                const phase = (2 * Math.PI * x) / wavelength;
                const y = ctx.canvas.height / 2 + amp * Math.sin(phase - (2 * Math.PI * freq * t));
                points.push({ x, y });
            }
            const gradient = ctx.createLinearGradient(0, 0, ctx.canvas.width, 0);
            gradient.addColorStop(0, mat.color);
            gradient.addColorStop(1, lightenColor(mat.color, 20));
            ctx.beginPath();
            ctx.moveTo(points[0].x, points[0].y);
            for (let i = 1; i < points.length - 1; i++) {
                const xc = (points[i].x + points[i + 1].x) / 2;
                const yc = (points[i].y + points[i + 1].y) / 2;
                ctx.quadraticCurveTo(points[i].x, points[i].y, xc, yc);
            }
            ctx.lineTo(points[points.length - 1].x, points[points.length - 1].y);
            ctx.strokeStyle = gradient;
            ctx.lineWidth = 4;
            ctx.lineJoin = 'round';
            ctx.lineCap = 'round';
            ctx.stroke();
            ctx.shadowColor = mat.color;
            ctx.shadowBlur = 10;
            ctx.stroke();
            ctx.shadowBlur = 0;
            ctx.beginPath();
            for (let i = 0; i < points.length; i++) {
                const phase = (2 * Math.PI * points[i].x / wavelength) - (2 * Math.PI * freq * t);
                if (Math.abs((phase + Math.PI / 2) % (2 * Math.PI)) < 0.2) {
                    ctx.moveTo(points[i].x, points[i].y);
                    ctx.arc(points[i].x, points[i].y, 3, 0, Math.PI * 2);
                }
            }
            ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            ctx.fill();
            if (mat === materials.steel) {
                ctx.beginPath();
                for (let i = 0; i < points.length; i += 3) {
                    const phase = (2 * Math.PI * points[i].x / wavelength) - (2 * Math.PI * freq * t);
                    const sparkle = Math.sin(phase * 5 + t * 10);
                    if (sparkle > 0.8) {
                        ctx.moveTo(points[i].x, points[i].y);
                        ctx.arc(points[i].x, points[i].y, 2 + sparkle * 2, 0, Math.PI * 2);
                    }
                }
                ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
                ctx.fill();
            }
        }

        function lightenColor(color, percent) {
            const num = parseInt(color.replace('#', ''), 16);
            const amt = Math.round(2.55 * percent);
            const R = (num >> 16) + amt;
            const G = (num >> 8 & 0x00FF) + amt;
            const B = (num & 0x0000FF) + amt;
            return `#${(
                0x1000000 +
                (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
                (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
                (B < 255 ? (B < 1 ? 0 : B) : 255)
            ).toString(16).slice(1)}`;
        }

        function animate() {
            if (state.running) {
                state.elapsedTime = (Date.now() - state.startTime) / 1000;
                const m1 = materials[elements.selects.c1.value];
                const m2 = materials[elements.selects.c2.value];
                if (m1) renderPanel('c1', m1);
                if (m2) renderPanel('c2', m2);
            }
            requestAnimationFrame(animate);
        }

        window.addEventListener('load', init);
