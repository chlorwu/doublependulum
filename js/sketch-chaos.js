/**
 * SKETCH 2: Chaos Lab (Section 2) & Chart.js Integration
 */

// Global state for chart synchronization
let chart;
let simTime = 0;
let divData = [];
let timeData = [];

// Initialize Chart.js
function initChart() {
    const ctx = document.getElementById('divergenceChart').getContext('2d');
    chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: timeData,
            datasets: [{
                label: 'Angular Divergence (Degrees)',
                data: divData,
                borderColor: '#ffffff',
                borderWidth: 2,
                pointRadius: 0,
                tension: 0.1,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            scales: {
                x: {
                    title: { display: true, text: 'Time (s)', color: '#94a3b8' },
                    ticks: { color: '#94a3b8', maxTicksLimit: 10 },
                    grid: { color: 'rgba(255,255,255,0.1)' }
                },
                y: {
                    title: { display: true, text: 'Difference (°)', color: '#94a3b8' },
                    ticks: { color: '#94a3b8' },
                    grid: { color: 'rgba(255,255,255,0.1)' },
                    min: 0
                }
            },
            plugins: {
                legend: { display: false }
            }
        }
    });
}
initChart();

const sketch2 = (p) => {
    let pendA, pendB;
    let isPlaying = true;
    let scaleFactor = 130;
    let speedMulti = 1;
    let showTrails = true;

    // Fixed physical parameters for the chaos lab
    const M1 = 1.0, M2 = 1.0, L1 = 1.0, L2 = 1.0, G = 9.81;

    // UI Elements
    let el_t1a, el_t2a, el_d1, el_d2;
    let val_t1a, val_t2a, val_d1, val_d2;
    let btnApply, btnPlay, btnStep, btnReset, btnClearTrails;
    let checkTrails;
    let valDivDOM;

    p.setup = function() {
        let canvas = p.createCanvas(document.getElementById('s2-canvas').clientWidth, 600);
        canvas.parent('s2-canvas');

        // Bind DOM elements
        el_t1a = document.getElementById('s2-t1a'); val_t1a = document.getElementById('s2-val-t1a');
        el_t2a = document.getElementById('s2-t2a'); val_t2a = document.getElementById('s2-val-t2a');
        el_d1  = document.getElementById('s2-diff1'); val_d1  = document.getElementById('s2-val-diff1');
        el_d2  = document.getElementById('s2-diff2'); val_d2  = document.getElementById('s2-val-diff2');
        valDivDOM = document.getElementById('val-divergence');

        btnApply = document.getElementById('s2-btn-apply');
        btnPlay = document.getElementById('s2-btn-play');
        btnStep = document.getElementById('s2-btn-step');
        btnReset = document.getElementById('s2-btn-reset');
        btnClearTrails = document.getElementById('s2-btn-cleartrails');
        checkTrails = document.getElementById('s2-check-trails');

        // Listeners for live value updates on sliders
        [el_t1a, el_t2a].forEach(el => el.addEventListener('input', updateLabels));
        [el_d1, el_d2].forEach(el => el.addEventListener('input', () => {
            val_d1.innerText = parseFloat(el_d1.value).toFixed(2) + "°";
            val_d2.innerText = parseFloat(el_d2.value).toFixed(2) + "°";
        }));

        btnApply.addEventListener('click', applyAndRestart);
        btnReset.addEventListener('click', applyAndRestart);

        btnPlay.addEventListener('click', () => {
            isPlaying = !isPlaying;
            btnPlay.innerText = isPlaying ? "Pause" : "Play";
            btnPlay.className = isPlaying ? "active" : "";
        });

        btnStep.addEventListener('click', () => {
            if(isPlaying) {
                isPlaying = false;
                btnPlay.innerText = "Play";
                btnPlay.className = "";
            }
            stepSimulation();
        });

        btnClearTrails.addEventListener('click', () => {
            pendA.clearHistory();
            pendB.clearHistory();
        });

        checkTrails.addEventListener('change', (e) => {
            showTrails = e.target.checked;
        });

        // Speed controls
        document.querySelectorAll('#speed-controls button').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('#speed-controls button').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                speedMulti = parseFloat(e.target.dataset.speed);
            });
        });

        applyAndRestart();
    };

    function updateLabels() {
        val_t1a.innerText = el_t1a.value + "°";
        val_t2a.innerText = el_t2a.value + "°";
    }

    function applyAndRestart() {
        let t1 = p.radians(parseFloat(el_t1a.value));
        let t2 = p.radians(parseFloat(el_t2a.value));
        
        let d1 = p.radians(parseFloat(el_d1.value));
        let d2 = p.radians(parseFloat(el_d2.value));

        pendA = new Pendulum(t1, t2, M1, M2, L1, L2);
        pendB = new Pendulum(t1 + d1, t2 + d2, M1, M2, L1, L2);

        simTime = 0;
        timeData.length = 0;
        divData.length = 0;
        chart.update();
        valDivDOM.innerText = "0.00°";

        isPlaying = true;
        btnPlay.innerText = "Pause";
        btnPlay.className = "active";
    }

    function calculateDivergence() {
        let dt1 = PHYSICS.wrapDiff(pendA.state[0], pendB.state[0]);
        let dt2 = PHYSICS.wrapDiff(pendA.state[2], pendB.state[2]);
        let diffRad = Math.sqrt(dt1*dt1 + dt2*dt2);
        return p.degrees(diffRad);
    }

    function stepSimulation() {
        let substeps = Math.floor(8 * speedMulti);
        if(substeps < 1) substeps = 1;
        
        pendA.update(substeps, G);
        pendB.update(substeps, G);
        
        simTime += substeps * PHYSICS.dt;

        if(p.frameCount % 5 === 0) {
            let div = calculateDivergence();
            valDivDOM.innerText = div.toFixed(2) + "°";
            
            timeData.push(simTime.toFixed(1));
            divData.push(div);
            
            if(timeData.length > 300) {
                timeData.shift();
                divData.shift();
            }
            chart.update('none');
        }
    }

    function drawPendulum(pend, colorStr, accentRGB, renderBob) {
        let coords = pend.getCoordinates(scaleFactor);
        
        if(isPlaying) pend.recordHistory(coords.x2, coords.y2);

        if(showTrails) {
            p.noFill();
            p.strokeWeight(2);
            p.beginShape();
            for(let i=0; i<pend.history.length; i++) {
                let alpha = p.map(i, 0, pend.history.length, 0, 255);
                p.stroke(accentRGB[0], accentRGB[1], accentRGB[2], alpha);
                p.vertex(pend.history[i].x, pend.history[i].y);
            }
            p.endShape();
        }

        // Rods
        p.stroke(colorStr);
        p.strokeWeight(3);
        p.line(0, 0, coords.x1, coords.y1);
        p.line(coords.x1, coords.y1, coords.x2, coords.y2);

        // Bobs
        if(renderBob) {
            p.fill('#1e293b');
            p.stroke(colorStr);
            p.strokeWeight(2);
            p.circle(coords.x1, coords.y1, 12);
            p.circle(coords.x2, coords.y2, 12);
        }
    }

    p.draw = function() {
        p.background('#1e293b');
        p.translate(p.width / 2, p.height / 3);

        if(isPlaying) {
            stepSimulation();
        }

        // Draw Pivot
        p.fill(255);
        p.noStroke();
        p.circle(0, 0, 8);

        // Render System B (Orange) then System A (Blue) on top
        drawPendulum(pendB, 'rgba(255, 115, 0, 0.8)', [255, 115, 0], true);
        drawPendulum(pendA, 'rgba(0, 240, 255, 0.8)', [0, 240, 255], true);
    };

    p.windowResized = function() {
        let newWidth = document.getElementById('s2-canvas').clientWidth;
        p.resizeCanvas(newWidth, 600);
    };
};

new p5(sketch2);