class WebAnimation {
    constructor() {
        this.canvas = document.getElementById('web-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.connections = [];
        this.mouse = { x: 0, y: 0, radius: 150 };
        this.init();
        this.animate();
        this.setupEventListeners();
    }

    init() {
        this.resize();
        this.createParticles();
        this.createConnections();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    createParticles() {
        const particleCount = Math.floor((this.canvas.width * this.canvas.height) / 15000);
        
        for (let i = 0; i < particleCount; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                radius: Math.random() * 2 + 1,
                color: `hsl(${Math.random() * 60 + 120}, 70%, 50%)`,
                originalRadius: Math.random() * 2 + 1,
                pulsePhase: Math.random() * Math.PI * 2,
                pulseSpeed: Math.random() * 0.02 + 0.01
            });
        }
    }

    createConnections() {
        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const dx = this.particles[i].x - this.particles[j].x;
                const dy = this.particles[i].y - this.particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 120) {
                    this.connections.push({
                        from: i,
                        to: j,
                        strength: 1 - (distance / 120)
                    });
                }
            }
        }
    }

    updateParticles() {
        this.particles.forEach((particle, index) => {
            // Update position
            particle.x += particle.vx;
            particle.y += particle.vy;

            // Bounce off walls
            if (particle.x < particle.radius || particle.x > this.canvas.width - particle.radius) {
                particle.vx *= -1;
            }
            if (particle.y < particle.radius || particle.y > this.canvas.height - particle.radius) {
                particle.vy *= -1;
            }

            // Keep particles within bounds
            particle.x = Math.max(particle.radius, Math.min(this.canvas.width - particle.radius, particle.x));
            particle.y = Math.max(particle.radius, Math.min(this.canvas.height - particle.radius, particle.y));

            // Pulse effect
            particle.pulsePhase += particle.pulseSpeed;
            particle.radius = particle.originalRadius + Math.sin(particle.pulsePhase) * 0.5;

            // Mouse interaction
            const dx = this.mouse.x - particle.x;
            const dy = this.mouse.y - particle.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < this.mouse.radius) {
                const force = (1 - distance / this.mouse.radius) * 0.1;
                particle.vx += (dx / distance) * force;
                particle.vy += (dy / distance) * force;
                
                // Increase particle size when near mouse
                particle.radius = particle.originalRadius + Math.sin(particle.pulsePhase) * 0.5 + force * 3;
            }

            // Apply friction
            particle.vx *= 0.99;
            particle.vy *= 0.99;

            // Limit velocity
            const maxSpeed = 2;
            const speed = Math.sqrt(particle.vx * particle.vx + particle.vy * particle.vy);
            if (speed > maxSpeed) {
                particle.vx = (particle.vx / speed) * maxSpeed;
                particle.vy = (particle.vy / speed) * maxSpeed;
            }
        });

        // Update connections
        this.connections = [];
        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const dx = this.particles[i].x - this.particles[j].x;
                const dy = this.particles[i].y - this.particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 120) {
                    this.connections.push({
                        from: i,
                        to: j,
                        strength: 1 - (distance / 120)
                    });
                }
            }
        }
    }

    drawParticles() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw connections
        this.connections.forEach(connection => {
            const from = this.particles[connection.from];
            const to = this.particles[connection.to];
            
            this.ctx.beginPath();
            this.ctx.moveTo(from.x, from.y);
            this.ctx.lineTo(to.x, to.y);
            this.ctx.strokeStyle = `rgba(0, 255, 136, ${connection.strength * 0.3})`;
            this.ctx.lineWidth = connection.strength * 1.5;
            this.ctx.stroke();
        });

        // Draw particles
        this.particles.forEach(particle => {
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = particle.color;
            this.ctx.fill();

            // Add glow effect
            this.ctx.shadowBlur = 10;
            this.ctx.shadowColor = particle.color;
            this.ctx.fill();
            this.ctx.shadowBlur = 0;
        });

        // Draw mouse influence area
        this.ctx.beginPath();
        this.ctx.arc(this.mouse.x, this.mouse.y, this.mouse.radius, 0, Math.PI * 2);
        this.ctx.strokeStyle = 'rgba(0, 255, 136, 0.1)';
        this.ctx.lineWidth = 1;
        this.ctx.stroke();
    }

    animate() {
        this.updateParticles();
        this.drawParticles();
        requestAnimationFrame(() => this.animate());
    }

    setupEventListeners() {
        window.addEventListener('resize', () => {
            this.resize();
            this.particles = [];
            this.connections = [];
            this.createParticles();
            this.createConnections();
        });

        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });

        window.addEventListener('touchmove', (e) => {
            if (e.touches.length > 0) {
                this.mouse.x = e.touches[0].clientX;
                this.mouse.y = e.touches[0].clientY;
            }
        });

        // Add click effect
        window.addEventListener('click', (e) => {
            this.createExplosion(e.clientX, e.clientY);
        });
    }

    createExplosion(x, y) {
        const explosionParticles = 20;
        for (let i = 0; i < explosionParticles; i++) {
            const angle = (Math.PI * 2 * i) / explosionParticles;
            const speed = Math.random() * 3 + 2;
            
            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                radius: Math.random() * 3 + 2,
                color: `hsl(${Math.random() * 60 + 120}, 70%, 50%)`,
                originalRadius: Math.random() * 3 + 2,
                pulsePhase: Math.random() * Math.PI * 2,
                pulseSpeed: Math.random() * 0.02 + 0.01,
                lifetime: 100
            });
        }

        // Remove explosion particles after lifetime
        setTimeout(() => {
            this.particles = this.particles.filter(p => !p.lifetime || p.lifetime > 0);
        }, 3000);
    }
}

// Initialize the animation when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new WebAnimation();
});
