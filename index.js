/* ============================================
   ESTUDIO KREM — Landing Page JavaScript
   Liquid cream particle system + interactions
   ============================================ */

(function () {
  'use strict';

  // ---- Canvas setup for floating cream blobs ----
  const canvas = document.getElementById('creamCanvas');
  const ctx = canvas.getContext('2d');

  let width, height;
  let particles = [];
  let mouseX = -1000;
  let mouseY = -1000;

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  window.addEventListener('resize', resize);
  resize();

  // ---- Particle class ----
  class CreamParticle {
    constructor() {
      this.reset();
    }

    reset() {
      this.x = Math.random() * width;
      this.y = -20 - Math.random() * 100;
      this.size = Math.random() * 3 + 1;
      this.speedY = Math.random() * 0.5 + 0.2;
      this.speedX = (Math.random() - 0.5) * 0.3;
      this.opacity = Math.random() * 0.08 + 0.02;
      this.wobbleSpeed = Math.random() * 0.02 + 0.005;
      this.wobbleAmount = Math.random() * 20 + 10;
      this.phase = Math.random() * Math.PI * 2;
      this.life = 0;
    }

    update() {
      this.life++;
      this.y += this.speedY;
      this.x += Math.sin(this.life * this.wobbleSpeed + this.phase) * 0.3 + this.speedX;

      // Subtle mouse repulsion
      const dx = this.x - mouseX;
      const dy = this.y - mouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 120) {
        const force = (120 - dist) / 120;
        this.x += (dx / dist) * force * 0.5;
        this.y += (dy / dist) * force * 0.3;
      }

      // Reset when out of bounds
      if (this.y > height + 20 || this.x < -50 || this.x > width + 50) {
        this.reset();
      }
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(240, 224, 176, ${this.opacity})`;
      ctx.fill();
    }
  }

  // Create particles
  const PARTICLE_COUNT = 60;
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const p = new CreamParticle();
    p.y = Math.random() * height; // Spread initially
    particles.push(p);
  }

  // ---- Drip blobs (larger, slower, organic) ----
  class DripBlob {
    constructor() {
      this.reset();
    }

    reset() {
      this.x = Math.random() * width;
      this.y = -30 - Math.random() * 200;
      this.size = Math.random() * 8 + 4;
      this.speedY = Math.random() * 0.3 + 0.1;
      this.opacity = Math.random() * 0.04 + 0.01;
      this.stretch = 1;
      this.stretchTarget = 1 + Math.random() * 0.5;
    }

    update() {
      this.y += this.speedY;
      this.stretch += (this.stretchTarget - this.stretch) * 0.01;

      // Accelerate slightly as it falls
      this.speedY += 0.001;

      if (this.y > height + 50) {
        this.reset();
      }
    }

    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.scale(1, this.stretch);
      ctx.beginPath();
      ctx.arc(0, 0, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(240, 224, 176, ${this.opacity})`;
      ctx.fill();
      ctx.restore();
    }
  }

  const BLOB_COUNT = 12;
  const blobs = [];
  for (let i = 0; i < BLOB_COUNT; i++) {
    const b = new DripBlob();
    b.y = Math.random() * height;
    blobs.push(b);
  }

  // ---- Animation loop ----
  function animate() {
    ctx.clearRect(0, 0, width, height);

    // Update and draw blobs
    for (const blob of blobs) {
      blob.update();
      blob.draw();
    }

    // Update and draw particles
    for (const p of particles) {
      p.update();
      p.draw();
    }

    requestAnimationFrame(animate);
  }

  animate();

  // ---- Mouse tracking ----
  document.addEventListener('mousemove', function (e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  document.addEventListener('mouseleave', function () {
    mouseX = -1000;
    mouseY = -1000;
  });

  // ---- Touch support ----
  document.addEventListener('touchmove', function (e) {
    if (e.touches.length > 0) {
      mouseX = e.touches[0].clientX;
      mouseY = e.touches[0].clientY;
    }
  });

  document.addEventListener('touchend', function () {
    mouseX = -1000;
    mouseY = -1000;
  });

  // ---- Logo pulse on hover ----
  const logo = document.getElementById('kremLogo');
  if (logo) {
    logo.addEventListener('mouseenter', function () {
      this.style.transition = 'transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)';
      this.style.transform = 'scale(1.15)';
    });
    logo.addEventListener('mouseleave', function () {
      this.style.transition = 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)';
      this.style.transform = 'scale(1)';
    });
  }

  // ---- Performance: reduce particles on low-power devices ----
  if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) {
    // Remove half the particles
    particles = particles.slice(0, Math.floor(particles.length / 2));
  }

})();
