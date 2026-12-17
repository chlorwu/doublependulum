/**
 * PHYSICS ENGINE - Fourth-Order Runge-Kutta (RK4) Integration
 * Standard non-linear equations of motion for a planar double pendulum.
 */
const PHYSICS = {
    g: 9.81,
    dt: 0.002, // Fixed small physics timestep for high accuracy
    
    // Calculate angular accelerations
    getDerivatives: function(state, m1, m2, l1, l2, g) {
        // state = [theta1, omega1, theta2, omega2]
        let t1 = state[0], w1 = state[1], t2 = state[2], w2 = state[3];
        let delta = t1 - t2;

        let den1 = l1 * (2*m1 + m2 - m2 * Math.cos(2*t1 - 2*t2));
        let num1 = -g * (2*m1 + m2) * Math.sin(t1) 
                   - m2 * g * Math.sin(t1 - 2*t2) 
                   - 2 * Math.sin(delta) * m2 * (w2*w2*l2 + w1*w1*l1*Math.cos(delta));
        let a1 = num1 / den1;

        let den2 = l2 * (2*m1 + m2 - m2 * Math.cos(2*t1 - 2*t2));
        let num2 = 2 * Math.sin(delta) * (w1*w1*l1*(m1+m2) + g*(m1+m2)*Math.cos(t1) + w2*w2*l2*m2*Math.cos(delta));
        let a2 = num2 / den2;

        return [w1, a1, w2, a2];
    },

    rk4Step: function(state, m1, m2, l1, l2, g) {
        let k1 = this.getDerivatives(state, m1, m2, l1, l2, g);
        
        let s2 = state.map((v, i) => v + 0.5 * this.dt * k1[i]);
        let k2 = this.getDerivatives(s2, m1, m2, l1, l2, g);
        
        let s3 = state.map((v, i) => v + 0.5 * this.dt * k2[i]);
        let k3 = this.getDerivatives(s3, m1, m2, l1, l2, g);
        
        let s4 = state.map((v, i) => v + this.dt * k3[i]);
        let k4 = this.getDerivatives(s4, m1, m2, l1, l2, g);

        return state.map((v, i) => v + (this.dt / 6.0) * (k1[i] + 2*k2[i] + 2*k3[i] + k4[i]));
    },

    // Wrap angle to [-PI, PI] for accurate difference calculation
    wrapAngle: function(a) {
        let TWO_PI = Math.PI * 2;
        let r = a % TWO_PI;
        if (r > Math.PI) r -= TWO_PI;
        if (r < -Math.PI) r += TWO_PI;
        return r;
    },

    wrapDiff: function(a, b) {
        return this.wrapAngle(a - b);
    }
};

class Pendulum {
    constructor(t1, t2, m1, m2, l1, l2) {
        this.state = [t1, 0, t2, 0]; // [theta1, omega1, theta2, omega2]
        this.m1 = m1; this.m2 = m2;
        this.l1 = l1; this.l2 = l2;
        this.history = [];
        this.maxHistory = 150;
    }

    update(steps, g) {
        for(let i=0; i<steps; i++) {
            this.state = PHYSICS.rk4Step(this.state, this.m1, this.m2, this.l1, this.l2, g);
        }
    }

    getCoordinates(scale) {
        let x1 = this.l1 * Math.sin(this.state[0]) * scale;
        let y1 = this.l1 * Math.cos(this.state[0]) * scale;
        let x2 = x1 + this.l2 * Math.sin(this.state[2]) * scale;
        let y2 = y1 + this.l2 * Math.cos(this.state[2]) * scale;
        return {x1, y1, x2, y2};
    }

    recordHistory(x2, y2) {
        this.history.push({x: x2, y: y2});
        if(this.history.length > this.maxHistory) {
            this.history.shift();
        }
    }

    clearHistory() {
        this.history = [];
    }
}