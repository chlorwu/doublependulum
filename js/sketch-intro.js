/**
 * SKETCH 1: Single Pendulum (Section 1)
 */
const sketch1 = (p) => {
    let pend;
    let isPlaying = true;
    let scaleFactor = 110; // Pixels per meter

    // UI Elements
    let el_t1, el_t2, el_m1, el_m2, el_l1, el_l2, el_g;
    let val_t1, val_t2, val_m1, val_m2, val_l1, val_l2, val_g;
    let btnPlay, btnReset;

    p.setup = function() {
        // Height updated to 520 to match UI panel exactly
        let canvas = p.createCanvas(p.windowWidth > 1100 ? 550 : p.windowWidth - 60, 520);
        canvas.parent('s1-canvas');

        // Bind DOM elements
        el_t1 = document.getElementById('s1-t1'); val_t1 = document.getElementById('s1-val-t1');
        el_t2 = document.getElementById('s1-t2'); val_t2 = document.getElementById('s1-val-t2');
        el_m1 = document.getElementById('s1-m1'); val_m1 = document.getElementById('s1-val-m1');
        el_m2 = document.getElementById('s1-m2'); val_m2 = document.getElementById('s1-val-m2');
        el_l1 = document.getElementById('s1-l1'); val_l1 = document.getElementById('s1-val-l1');
        el_l2 = document.getElementById('s1-l2'); val_l2 = document.getElementById('s1-val-l2');
        el_g  = document.getElementById('s1-g');  val_g  = document.getElementById('s1-val-g');

        btnPlay = document.getElementById('s1-btn-play');
        btnReset = document.getElementById('s1-btn-reset');

        // Initial setup
        resetPendulum();

        // Listeners
        let inputs = [el_t1, el_t2, el_m1, el_m2, el_l1, el_l2, el_g];
        inputs.forEach(input => {
            input.addEventListener('input', () => {
                updateLabels();
                if(!isPlaying && (input === el_t1 || input === el_t2)) {
                    // Update immediate visual if paused
                    pend.state[0] = p.radians(parseFloat(el_t1.value));
                    pend.state[2] = p.radians(parseFloat(el_t2.value));
                    pend.state[1] = 0; pend.state[3] = 0;
                    pend.clearHistory();
                } else if (input !== el_t1 && input !== el_t2) {
                    // Update physical params live
                    pend.m1 = parseFloat(el_m1.value);
                    pend.m2 = parseFloat(el_m2.value);
                    pend.l1 = parseFloat(el_l1.value);
                    pend.l2 = parseFloat(el_l2.value);
                }
            });
        });

        btnPlay.addEventListener('click', () => {
            isPlaying = !isPlaying;
            btnPlay.innerText = isPlaying ? "Pause" : "Play";
            btnPlay.className = isPlaying ? "active" : "";
        });

        btnReset.addEventListener('click', () => {
            resetPendulum();
        });
    };

    function resetPendulum() {
        let t1 = p.radians(parseFloat(el_t1.value));
        let t2 = p.radians(parseFloat(el_t2.value));
        let m1 = parseFloat(el_m1.value);
        let m2 = parseFloat(el_m2.value);
        let l1 = parseFloat(el_l1.value);
        let l2 = parseFloat(el_l2.value);
        
        pend = new Pendulum(t1, t2, m1, m2, l1, l2);
        updateLabels();
    }

    function updateLabels() {
        val_t1.innerText = el_t1.value + "°";
        val_t2.innerText = el_t2.value + "°";
        val_m1.innerText = el_m1.value + " kg";
        val_m2.innerText = el_m2.value + " kg";
        val_l1.innerText = el_l1.value + " m";
        val_l2.innerText = el_l2.value + " m";
        val_g.innerText = el_g.value + " m/s²";
    }

    p.draw = function() {
        p.background('#1e293b'); // Match new darker screen
        p.translate(p.width / 2, p.height / 3);

        let g = parseFloat(el_g.value);
        let substeps = 8; // Steps per frame (approx 60fps -> 0.016s simulated)

        if(isPlaying) {
            pend.update(substeps, g);
        }

        let coords = pend.getCoordinates(scaleFactor);

        if(isPlaying) {
            pend.recordHistory(coords.x2, coords.y2);
        }

        // Draw trail
        p.noFill();
        p.strokeWeight(2);
        p.beginShape();
        for(let i=0; i<pend.history.length; i++) {
            let alpha = p.map(i, 0, pend.history.length, 0, 255);
            p.stroke(255, 255, 255, alpha);
            p.vertex(pend.history[i].x, pend.history[i].y);
        }
        p.endShape();

        // Draw Pendulum
        p.stroke(255);
        p.strokeWeight(3);
        p.line(0, 0, coords.x1, coords.y1);
        p.line(coords.x1, coords.y1, coords.x2, coords.y2);

        // Draw pivot
        p.fill(255);
        p.noStroke();
        p.circle(0, 0, 8);

        // Draw masses
        p.fill('#0f172a');
        p.stroke(255);
        p.strokeWeight(2);
        let r1 = p.map(pend.m1, 0.1, 5, 10, 30);
        let r2 = p.map(pend.m2, 0.1, 5, 10, 30);
        p.circle(coords.x1, coords.y1, r1);
        p.circle(coords.x2, coords.y2, r2);
    };

    p.windowResized = function() {
        let newWidth = document.getElementById('s1-canvas').clientWidth;
        p.resizeCanvas(newWidth, 520);
    };
};

new p5(sketch1);