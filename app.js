
(function () {
    'use strict';
    const $ = id => document.getElementById(id);
    const dpr = () => window.devicePixelRatio || 1;
    const redraws = [];
    function setup(c, ratio) {
        const w = Math.max(160, c.clientWidth || c.parentElement.clientWidth), h = Math.round(w * ratio), d = dpr();
        c.width = Math.round(w * d); c.height = Math.round(h * d); c.style.height = h + 'px';
        const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0);
        return { x, w, h };
    }
    const MUTED = '#9aa3b8', LINE = '#2a2f3e';
    function label(x, t, px, py, col) { const fs = (x.canvas.clientWidth || 0) >= 480 ? 14 : 12; x.fillStyle = col || MUTED; x.font = fs + 'px system-ui,sans-serif'; x.fillText(t, px, py) }

    /* ---- Rows 1 & 2: aligned vs. blocked light ---- */
    function align(cv, sl, out) {
        function draw() {
            const { x, w, h } = setup(cv, .66), off = +sl.value;
            const P = w / 6.4, pw = P * .6, x0 = P * .4, o = off * P;
            const sy = h * .14, sH = h * .13, cy = h * .7, cH = h * .13;
            x.fillStyle = '#0b0b0e'; x.fillRect(0, 0, w, h);
            x.fillStyle = '#05060a'; x.fillRect(0, sy, w, sH);
            x.strokeStyle = LINE; x.strokeRect(.5, sy + .5, w - 1, sH - 1);
            for (let j = 0; j < 6; j++) { x.fillStyle = '#f3f5ff'; x.fillRect(x0 + j * P, sy + 3, pw, sH - 6) }
            let tot = 0;
            for (let k = 0; k < 6; k++) {
                const a1 = x0 + k * P + o, b1 = a1 + pw; let ov = 0;
                for (let j = 0; j < 6; j++) {
                    const a0 = x0 + j * P, b0 = a0 + pw, l = Math.max(a0, a1), r = Math.min(b0, b1);
                    if (r > l) { ov += r - l; x.fillStyle = 'rgba(255,226,140,.5)'; x.beginPath(); x.moveTo(l, sy + sH); x.lineTo(r, sy + sH); x.lineTo(r, cy); x.lineTo(l, cy); x.fill() }
                }
                tot += ov;
                x.fillStyle = 'rgba(255,255,255,' + (.08 + .9 * ov / pw) + ')'; x.fillRect(a1, cy, pw, cH);
                x.strokeStyle = '#3b82f6'; x.lineWidth = 1.5; x.strokeRect(a1, cy, pw, cH);
            }
            label(x, 'Screen pixels (dark gaps between them)', 8, sy - 8);
            label(x, 'Camera sensor cells', 8, cy + cH + 18);
            const pct = Math.round(100 * tot / (6 * pw));
            out.textContent = 'Light reaching the sensor: ' + pct + '%' + (pct > 85 ? ' (bright band)' : pct < 20 ? ' (dark band)' : '');
        }
        sl.addEventListener('input', draw); redraws.push(draw); draw();
    }
    align($('c1'), $('s1'), $('o1')); align($('c2'), $('s2'), $('o2'));

    /* ---- Two rulers: step-size drift ---- */
    (function () {
        const cv = $('c5'), ss = $('s5'), st = $('s5t'), out = $('o5'), pl = $('play5'), v5 = $('v5'), t5 = $('t5'), N = 20;
        let timer = null;
        const shade = v => 'hsl(217,' + Math.round(50 + 40 * v) + '%,' + Math.round(16 + 64 * v) + '%)';
        const fmt = n => n.toFixed(1).replace(/\.0$/, '');
        function draw() {
            const { x, w, h } = setup(cv, .62), s = +ss.value, k = +st.value;
            const mmMax = 10 * N * 1.1 + 10, px = (w - 24) / mmMax, X = m => 12 + m * px;
            const lineA = h * .17, lineB = h * .5, sT = h * .76, sB = h * .9;
            x.fillStyle = '#0b0b0e'; x.fillRect(0, 0, w, h);
            label(x, 'Ruler A: a tick every 10.0 mm', 12, h * .07);
            // connectors between matching ticks
            for (let i = 0; i <= N; i++) {
                x.strokeStyle = i === k ? '#3b82f6' : 'rgba(255,255,255,.13)'; x.lineWidth = i === k ? 2.5 : 1;
                x.beginPath(); x.moveTo(X(10 * i), lineA); x.lineTo(X(10 * s * i), lineB); x.stroke();
            }
            x.lineWidth = 1; x.strokeStyle = '#8a93a8';
            [lineA, lineB].forEach((y, r) => {
                x.beginPath(); x.moveTo(12, y); x.lineTo(w - 12, y); x.stroke();
                for (let i = 0; i <= N; i++) {
                    const xm = X(r ? 10 * s * i : 10 * i), up = r ? 1 : -1, len = i % 5 ? 7 : 12;
                    x.beginPath(); x.moveTo(xm, y); x.lineTo(xm, y - up * len); x.stroke();
                    if (i % 5 === 0) label(x, fmt(r ? 10 * s * i : 10 * i), xm - 8, r ? y + 24 : y + len + 5);
                }
            });
            const a = 10 * k, b = 10 * s * k, d = b - a;
            if (Math.abs(d) > 0.01) { x.strokeStyle = '#f59e0b'; x.lineWidth = 4; x.beginPath(); x.moveTo(X(a), lineB + 9); x.lineTo(X(b), lineB + 9); x.stroke(); x.lineWidth = 1 }
            label(x, 'Ruler B: a tick every ' + (10 * s).toFixed(2) + ' mm', 12, lineB + h * .14);
            label(x, 'How closely each tick on B lines up with its mark on A', 12, sT - 8);
            const cw = (w - 24) / (N + 1);
            for (let i = 0; i <= N; i++) {
                x.fillStyle = shade(.5 + .5 * Math.cos(2 * Math.PI * s * i)); x.fillRect(12 + i * cw, sT, cw - 2, sB - sT);
                if (i === k) { x.strokeStyle = '#3b82f6'; x.lineWidth = 2; x.strokeRect(12 + i * cw - 1, sT - 1, cw, sB - sT + 2); x.lineWidth = 1 }
            }
            { const t = 'dark = halfway between'; label(x, 'light = lined up', 12, sB + 17); label(x, t, w - 12 - x.measureText(t).width, sB + 17) }
            const frac = ((d / 10) % 1 + 1) % 1, state = frac < .125 || frac > .875 ? 'almost lined up with a mark on A' : (frac > .375 && frac < .625 ? 'about halfway between two marks on A' : 'partway between');
            v5.textContent = (10 * s).toFixed(2) + ' mm (' + s.toFixed(3).replace(/0$/, '') + '×)';
            t5.textContent = k;
            out.innerHTML = 'Tick ' + k + ': Ruler A at ' + a.toFixed(1) + ' mm, Ruler B at ' + b.toFixed(1) + ' mm. Off by ' + d.toFixed(1) + ' mm, ' + Math.round(frac * 100) + '% of the way to the next mark on A (' + state + ').';
        }
        function stop() { clearInterval(timer); timer = null; pl.textContent = 'Play' }
        pl.addEventListener('click', () => {
            if (timer) { stop(); return }
            pl.textContent = 'Pause'; if (+st.value >= N) st.value = 0; draw();
            timer = setInterval(() => { if (+st.value >= N) { stop(); return } st.value = +st.value + 1; draw() }, 450);
        });
        st.addEventListener('input', () => { stop(); draw() }); ss.addEventListener('input', draw);
        redraws.push(draw); draw();
    })();

    /* ---- Row 3: aliasing ---- */
    (function () {
        const cv = $('c3'), sl = $('s3'), out = $('o3');
        const gray = v => { const g = Math.round(18 + v * 225); return 'rgb(' + g + ',' + g + ',' + (g + 8) + ')' };
        function draw() {
            const { x, w, h } = setup(cv, .7), s = w / 48, r = +sl.value, p = s * r;
            x.fillStyle = '#0b0b0e'; x.fillRect(0, 0, w, h);
            const t0 = h * .1, t1 = h * .24, m0 = h * .38, m1 = h * .52, b0 = h * .64, b1 = h * .92;
            for (let i = 0; i < w; i++) { x.fillStyle = gray(.5 + .5 * Math.cos(2 * Math.PI * i / p)); x.fillRect(i, t0, 1, t1 - t0) }
            x.strokeStyle = '#3b82f6'; x.lineWidth = 1.5; x.beginPath();
            for (let i = 0; i < 48; i++) {
                const v = .5 + .5 * Math.cos(2 * Math.PI * i / r), px = i * s;
                x.fillStyle = gray(v); x.fillRect(px, m0, s - 1, m1 - m0);
                const py = b1 - v * (b1 - b0); i ? x.lineTo(px + s / 2, py) : x.moveTo(px + s / 2, py);
            }
            x.stroke();
            label(x, 'Real screen: fine, even stripes', 6, t0 - 5);
            label(x, 'Sensor readings: one square per pixel', 6, m0 - 5);
            label(x, 'Result: a slow wave, not on the screen', 6, b0 - 6);
            const f = Math.abs(1 / r - 1);
            out.textContent = f < .006 ? 'Grid matches the sensor: no wave, just a brightness shift' : 'Apparent wave: one cycle every ' + (1 / f).toFixed(1) + ' sensor pixels, from a grid repeating every ' + r.toFixed(2);
        }
        sl.addEventListener('input', draw); redraws.push(draw); draw();
    })();

    /* ---- Row 4: RGB sub-pixels out of phase ---- */
    (function () {
        const cv = $('c4'), sl = $('s4'), cols = ['#ff3030', '#30ff60', '#3060ff'];
        function draw() {
            const { x, w, h } = setup(cv, .66), P = w / 8, Ps = P * 1.18, sh = +sl.value * Ps;
            x.fillStyle = '#0b0b0e'; x.fillRect(0, 0, w, h);
            const sy = h * .12, sH = h * .16, oy = h * .4, oH = h * .2, cy = h * .74, cH = h * .16;
            for (let k = -1; k < 11; k++)for (let c = 0; c < 3; c++) {
                x.fillStyle = cols[c]; x.fillRect(k * P + c * P / 3, sy, P / 3 - 1.5, sH);
                x.globalAlpha = .9; x.fillRect(k * Ps + c * Ps / 3 + sh, cy, Ps / 3 - 1.5, cH); x.globalAlpha = 1;
            }
            const N = Math.ceil(w), pr = [new Float32Array(N), new Float32Array(N), new Float32Array(N)];
            for (let i = 0; i < N; i++) {
                const c1 = Math.floor(((i % P) / P) * 3), u = (((i - sh) / Ps) % 1 + 1) % 1, c2 = Math.floor(u * 3);
                if (c1 === c2) pr[c1][i] = 1;
            }
            const win = Math.max(4, Math.round(P * .9));
            for (let i = 0; i < N; i++) {
                const rgb = [0, 0, 0];
                for (let c = 0; c < 3; c++) { let a = 0; for (let j = i - (win >> 1); j < i + (win >> 1); j++)if (j >= 0 && j < N) a += pr[c][j]; rgb[c] = Math.min(255, Math.round(a / win * 3 * 255)) }
                x.fillStyle = 'rgb(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ')'; x.fillRect(i, oy, 1, oH);
            }
            label(x, 'Screen sub-pixels (R, G, B)', 6, sy - 5);
            label(x, 'What the camera records', 6, oy - 5);
            label(x, 'Sensor color filters, slightly different pitch', 6, cy + cH + 16);
        }
        sl.addEventListener('input', draw); redraws.push(draw); draw();
    })();

    /* ---- Live simulator (from moire-explainer-v2) ---- */
    (function () {
        const canvas = document.getElementById("moireCanvas");
        const ctx = canvas.getContext("2d");
        const wrapper = document.getElementById("canvasWrapper");

        const angleSlider = document.getElementById("angleSlider");
        const scaleSlider = document.getElementById("scaleSlider");
        const pitchSlider = document.getElementById("pitchSlider");
        const rgbToggle = document.getElementById("rgbToggle");
        const blurToggle = document.getElementById("blurToggle");

        const angleVal = document.getElementById("angleVal");
        const scaleVal = document.getElementById("scaleVal");
        const pitchVal = document.getElementById("pitchVal");

        const state = {
            angle: 3.5,
            scale: 1.04,
            pitch: 8,
            rgbMode: false,
            antiAlias: false,
            offsetX: 28,
            offsetY: -18,
            isDragging: false,
            lastMouseX: 0,
            lastMouseY: 0
        };

        function getBounds(width, height) {
            // Fixed screen grid dimensions centered inside the stage
            const screenW = Math.min(340, width * 0.58);
            const screenH = Math.min(300, height * 0.62);

            // Camera sensor grid dimensions (slightly smaller so overhang is easy to inspect)
            const camW = screenW * 0.86;
            const camH = screenH * 0.86;

            // Allow camera grid to move outside the screen grid, but clamp within close range
            const maxOffsetX = screenW * 0.62;
            const maxOffsetY = screenH * 0.56;

            return { screenW, screenH, camW, camH, maxOffsetX, maxOffsetY };
        }

        function clampOffsets() {
            const { maxOffsetX, maxOffsetY } = getBounds(wrapper.clientWidth, wrapper.clientHeight);
            state.offsetX = Math.max(-maxOffsetX, Math.min(maxOffsetX, state.offsetX));
            state.offsetY = Math.max(-maxOffsetY, Math.min(maxOffsetY, state.offsetY));
        }

        function resizeCanvas() {
            const rect = wrapper.getBoundingClientRect();
            const dpr = window.devicePixelRatio || 1;
            canvas.width = rect.width * dpr;
            canvas.height = rect.height * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            clampOffsets();
            render();
        }

        function drawBoundedGrid(boxW, boxH, pitch, isCameraLayer) {
            const startX = -boxW / 2;
            const startY = -boxH / 2;
            const lineThickness = Math.max(1.5, pitch * 0.32);

            ctx.save();
            ctx.beginPath();
            ctx.rect(startX, startY, boxW, boxH);
            ctx.clip();

            if (state.rgbMode) {
                const subWidth = pitch / 3;
                const colors = isCameraLayer
                    ? ["rgba(255, 60, 60, 0.55)", "rgba(60, 255, 60, 0.55)", "rgba(60, 120, 255, 0.55)"]
                    : ["rgba(255, 50, 50, 0.92)", "rgba(50, 255, 50, 0.92)", "rgba(50, 110, 255, 0.92)"];

                for (let x = startX; x < boxW / 2; x += pitch) {
                    for (let i = 0; i < 3; i++) {
                        ctx.fillStyle = colors[i];
                        ctx.fillRect(x + i * subWidth, startY, subWidth * 0.78, boxH);
                    }
                }

                ctx.fillStyle = isCameraLayer ? "rgba(0, 0, 0, 0.55)" : "rgba(0, 0, 0, 0.85)";
                for (let y = startY; y < boxH / 2; y += pitch) {
                    ctx.fillRect(startX, y, boxW, lineThickness * 0.7);
                }
            } else {
                if (isCameraLayer) {
                    // Subtle tinted sensor backing so the camera grid remains visible even outside the screen
                    ctx.fillStyle = "rgba(59, 130, 246, 0.08)";
                    ctx.fillRect(startX, startY, boxW, boxH);
                    ctx.fillStyle = "rgba(10, 12, 18, 0.82)";
                } else {
                    ctx.fillStyle = "#161b28";
                    ctx.fillRect(startX, startY, boxW, boxH);
                    ctx.fillStyle = "#e2e8f0";
                }

                for (let x = startX; x < boxW / 2; x += pitch) {
                    ctx.fillRect(x, startY, lineThickness, boxH);
                }

                for (let y = startY; y < boxH / 2; y += pitch) {
                    ctx.fillRect(startX, y, boxW, lineThickness);
                }
            }

            ctx.restore();

            // Draw crisp border around each grid so their boundaries are unmistakable
            ctx.save();
            if (isCameraLayer) {
                ctx.strokeStyle = "#60a5fa";
                ctx.lineWidth = 2;
                ctx.setLineDash([6, 4]);
                ctx.strokeRect(startX, startY, boxW, boxH);
            } else {
                ctx.strokeStyle = "#64748b";
                ctx.lineWidth = 2;
                ctx.strokeRect(startX - 1, startY - 1, boxW + 2, boxH + 2);
            }
            ctx.restore();
        }

        function render() {
            const width = wrapper.clientWidth;
            const height = wrapper.clientHeight;
            const { screenW, screenH, camW, camH, maxOffsetX, maxOffsetY } = getBounds(width, height);

            ctx.clearRect(0, 0, width, height);

            // Stage backdrop
            ctx.fillStyle = "#050507";
            ctx.fillRect(0, 0, width, height);

            // Subtle range guide showing the outer movement boundary for the camera sensor
            ctx.save();
            ctx.translate(width / 2, height / 2);
            const rangeW = maxOffsetX * 2 + camW;
            const rangeH = maxOffsetY * 2 + camH;
            ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
            ctx.lineWidth = 1;
            ctx.setLineDash([4, 6]);
            ctx.strokeRect(-rangeW / 2, -rangeH / 2, rangeW, rangeH);
            ctx.restore();

            // 1. Draw Bottom Layer (Fixed Monitor / Mobile Screen Grid)
            ctx.save();
            ctx.translate(width / 2, height / 2);
            if (state.antiAlias) {
                ctx.filter = "blur(2.2px)";
            }
            drawBoundedGrid(screenW, screenH, state.pitch, false);
            ctx.restore();

            // 2. Draw Top Layer (Movable Camera Sensor Grid)
            ctx.save();
            ctx.translate(width / 2 + state.offsetX, height / 2 + state.offsetY);
            ctx.rotate((state.angle * Math.PI) / 180);
            ctx.scale(state.scale, state.scale);
            if (state.rgbMode) {
                ctx.globalCompositeOperation = "screen";
            }
            drawBoundedGrid(camW, camH, state.pitch, true);
            ctx.restore();
        }

        function syncUI() {
            angleSlider.value = state.angle;
            scaleSlider.value = state.scale;
            pitchSlider.value = state.pitch;
            rgbToggle.checked = state.rgbMode;
            blurToggle.checked = state.antiAlias;

            angleVal.textContent = `${Number(state.angle).toFixed(1)}°`;
            scaleVal.textContent = `${Number(state.scale).toFixed(2)}x`;
            pitchVal.textContent = `${state.pitch} px`;

            clampOffsets();
            render();
        }

        angleSlider.addEventListener("input", (e) => {
            state.angle = parseFloat(e.target.value);
            syncUI();
        });

        scaleSlider.addEventListener("input", (e) => {
            state.scale = parseFloat(e.target.value);
            syncUI();
        });

        pitchSlider.addEventListener("input", (e) => {
            state.pitch = parseInt(e.target.value, 10);
            syncUI();
        });

        rgbToggle.addEventListener("change", (e) => {
            state.rgbMode = e.target.checked;
            syncUI();
        });

        blurToggle.addEventListener("change", (e) => {
            state.antiAlias = e.target.checked;
            syncUI();
        });

        document.getElementById("presetWaves").addEventListener("click", () => {
            state.angle = 2.0;
            state.scale = 1.02;
            state.pitch = 7;
            state.rgbMode = false;
            state.antiAlias = false;
            state.offsetX = 0;
            state.offsetY = 0;
            syncUI();
        });

        document.getElementById("presetRainbow").addEventListener("click", () => {
            state.angle = 2.8;
            state.scale = 1.05;
            state.pitch = 9;
            state.rgbMode = true;
            state.antiAlias = false;
            state.offsetX = 18;
            state.offsetY = -12;
            syncUI();
        });

        document.getElementById("presetEdge").addEventListener("click", () => {
            const { maxOffsetX } = getBounds(wrapper.clientWidth, wrapper.clientHeight);
            state.angle = 3.2;
            state.scale = 1.04;
            state.pitch = 8;
            state.offsetX = maxOffsetX * 0.85;
            state.offsetY = 0;
            syncUI();
        });

        document.getElementById("presetAligned").addEventListener("click", () => {
            state.angle = 0;
            state.scale = 1.0;
            state.offsetX = 0;
            state.offsetY = 0;
            syncUI();
        });

        document.getElementById("resetBtn").addEventListener("click", () => {
            state.angle = 3.5;
            state.scale = 1.04;
            state.pitch = 8;
            state.rgbMode = false;
            state.antiAlias = false;
            state.offsetX = 28;
            state.offsetY = -18;
            syncUI();
        });

        function startDrag(x, y) {
            state.isDragging = true;
            state.lastMouseX = x;
            state.lastMouseY = y;
        }

        function moveDrag(x, y) {
            if (!state.isDragging) return;
            state.offsetX += x - state.lastMouseX;
            state.offsetY += y - state.lastMouseY;
            state.lastMouseX = x;
            state.lastMouseY = y;
            clampOffsets();
            render();
        }

        function endDrag() {
            state.isDragging = false;
        }

        wrapper.addEventListener("mousedown", (e) => startDrag(e.clientX, e.clientY));
        window.addEventListener("mousemove", (e) => moveDrag(e.clientX, e.clientY));
        window.addEventListener("mouseup", endDrag);

        wrapper.addEventListener("touchstart", (e) => {
            if (e.touches.length === 1) {
                startDrag(e.touches[0].clientX, e.touches[0].clientY);
            }
        }, { passive: true });

        window.addEventListener("touchmove", (e) => {
            if (state.isDragging && e.touches.length === 1) {
                moveDrag(e.touches[0].clientX, e.touches[0].clientY);
            }
        }, { passive: true });

        window.addEventListener("touchend", endDrag);

        window.addEventListener("resize", resizeCanvas);
        resizeCanvas();
        syncUI();
    })();

    let rt;
    window.addEventListener('resize', () => { cancelAnimationFrame(rt); rt = requestAnimationFrame(() => redraws.forEach(f => f())) });
})();