// ========================================
// Premium Website - JavaScript
// © 2026 Nikolaidis Andrei
// ========================================

(function() {
    'use strict';

    // ========================================
    // Configuration
    // ========================================
    const CONFIG = {
        particles: {
            desktop: 50,
            mobile: 15,
            speed: 0.3,
            minSize: 1,
            maxSize: 3
        },
        fps: {
            desktop: 60,
            mobile: 30
        },
        counter: {
            duration: {
                desktop: 1500,
                mobile: 800
            },
            steps: {
                desktop: 50,
                mobile: 20
            }
        }
    };

    // ========================================
    // Utility Functions
    // ========================================
    const Utils = {
        isMobile: function() {
            return /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || window.innerWidth <= 768;
        },
        
        isTouch: function() {
            return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
        },
        
        debounce: function(func, wait) {
            let timeout;
            return function(...args) {
                clearTimeout(timeout);
                timeout = setTimeout(() => func.apply(this, args), wait);
            };
        },
        
        throttle: function(func, limit) {
            let inThrottle;
            return function(...args) {
                if (!inThrottle) {
                    func.apply(this, args);
                    inThrottle = true;
                    setTimeout(() => inThrottle = false, limit);
                }
            };
        }
    };

    // ========================================
    // Particle System
    // ========================================
    class ParticleSystem {
        constructor(canvasId) {
            this.canvas = document.getElementById(canvasId);
            if (!this.canvas) return;
            
            this.ctx = this.canvas.getContext('2d');
            this.particles = [];
            this.animationId = null;
            this.lastTime = 0;
            this.isMobile = Utils.isMobile();
            this.fps = this.isMobile ? CONFIG.fps.mobile : CONFIG.fps.desktop;
            this.frameInterval = 1000 / this.fps;
            this.isRunning = false;
            
            this.init();
        }
        
        init() {
            this.setCanvasSize();
            this.createParticles();
            this.bindEvents();
            this.checkBatteryAndStart();
        }
        
        setCanvasSize() {
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
        }
        
        createParticles() {
            const count = this.isMobile ? CONFIG.particles.mobile : CONFIG.particles.desktop;
            this.particles = [];
            
            for (let i = 0; i < count; i++) {
                this.particles.push(new Particle(this.canvas.width, this.canvas.height));
            }
        }
        
        bindEvents() {
            window.addEventListener('resize', Utils.debounce(() => {
                this.setCanvasSize();
            }, 250), { passive: true });
            
            // Pause when tab is not visible
            document.addEventListener('visibilitychange', () => {
                if (document.hidden) {
                    this.stop();
                } else {
                    this.start();
                }
            });
        }
        
        checkBatteryAndStart() {
            if (!this.isMobile || !navigator.getBattery) {
                this.start();
                return;
            }
            
            navigator.getBattery().then(battery => {
                if (battery.level > 0.2) {
                    this.start();
                }
                
                battery.addEventListener('levelchange', () => {
                    if (battery.level <= 0.2) {
                        this.stop();
                    } else if (!this.isRunning) {
                        this.start();
                    }
                });
            }).catch(() => this.start());
        }
        
        start() {
            if (this.isRunning) return;
            this.isRunning = true;
            this.animate(0);
        }
        
        stop() {
            this.isRunning = false;
            if (this.animationId) {
                cancelAnimationFrame(this.animationId);
                this.animationId = null;
            }
        }
        
        animate(currentTime) {
            if (!this.isRunning) return;
            
            this.animationId = requestAnimationFrame((time) => this.animate(time));
            
            const deltaTime = currentTime - this.lastTime;
            if (deltaTime < this.frameInterval) return;
            
            this.lastTime = currentTime - (deltaTime % this.frameInterval);
            
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            
            this.particles.forEach(particle => {
                particle.update(this.canvas.width, this.canvas.height);
                particle.draw(this.ctx);
            });
        }
    }

    // ========================================
    // Particle Class
    // ========================================
    class Particle {
        constructor(canvasWidth, canvasHeight) {
            this.reset(canvasWidth, canvasHeight);
        }
        
        reset(canvasWidth, canvasHeight) {
            this.x = Math.random() * canvasWidth;
            this.y = Math.random() * canvasHeight;
            this.size = Math.random() * (CONFIG.particles.maxSize - CONFIG.particles.minSize) + CONFIG.particles.minSize;
            this.speedX = (Math.random() - 0.5) * CONFIG.particles.speed;
            this.speedY = (Math.random() - 0.5) * CONFIG.particles.speed;
            this.opacity = Math.random() * 0.4 + 0.1;
            this.pulseSpeed = Math.random() * 0.02 + 0.01;
            this.pulseDirection = 1;
        }
        
        update(canvasWidth, canvasHeight) {
            this.x += this.speedX;
            this.y += this.speedY;
            
            // Pulse effect
            this.opacity += this.pulseSpeed * this.pulseDirection;
            if (this.opacity >= 0.5) this.pulseDirection = -1;
            if (this.opacity <= 0.1) this.pulseDirection = 1;
            
            // Wrap around edges
            if (this.x > canvasWidth) this.x = 0;
            if (this.x < 0) this.x = canvasWidth;
            if (this.y > canvasHeight) this.y = 0;
            if (this.y < 0) this.y = canvasHeight;
        }
        
        draw(ctx) {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(212, 175, 55, ${this.opacity})`;
            ctx.fill();
            
            // Add glow effect
            ctx.shadowBlur = 10;
            ctx.shadowColor = 'rgba(212, 175, 55, 0.5)';
            ctx.fill();
            ctx.shadowBlur = 0;
        }
    }

    // ========================================
    // Scroll Animations
    // ========================================
    class ScrollAnimations {
        constructor() {
            this.isMobile = Utils.isMobile();
            this.init();
        }
        
        init() {
            this.setupCardObserver();
            this.setupPriceCounter();
            this.setupParallax();
        }
        
        setupCardObserver() {
            const cards = document.querySelectorAll('.card');
            
            if (this.isMobile) {
                // Show immediately on mobile
                cards.forEach(card => card.classList.add('visible'));
                return;
            }
            
            const observer = new IntersectionObserver((entries) => {
                entries.forEach((entry, index) => {
                    if (entry.isIntersecting) {
                        setTimeout(() => {
                            entry.target.classList.add('visible');
                        }, index * 100);
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.1, rootMargin: '50px' });
            
            cards.forEach(card => observer.observe(card));
        }
        
        setupPriceCounter() {
            const amounts = document.querySelectorAll('.amount');
            const duration = this.isMobile ? CONFIG.counter.duration.mobile : CONFIG.counter.duration.desktop;
            const steps = this.isMobile ? CONFIG.counter.steps.mobile : CONFIG.counter.steps.desktop;
            
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting && !entry.target.dataset.animated) {
                        entry.target.dataset.animated = 'true';
                        this.animateCounter(entry.target, duration, steps);
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.5 });
            
            amounts.forEach(el => observer.observe(el));
        }
        
        animateCounter(element, duration, steps) {
            const target = parseInt(element.textContent);
            const increment = target / steps;
            let current = 0;
            let step = 0;
            
            const timer = setInterval(() => {
                step++;
                current = Math.min(Math.floor(increment * step), target);
                element.textContent = current;
                
                if (step >= steps) {
                    element.textContent = target;
                    clearInterval(timer);
                }
            }, duration / steps);
        }
        
        setupParallax() {
            if (this.isMobile) return;
            
            const header = document.querySelector('.header-section');
            if (!header) return;
            
            window.addEventListener('scroll', Utils.throttle(() => {
                const scrolled = window.pageYOffset;
                header.style.transform = `translateY(${scrolled * 0.3}px)`;
                header.style.opacity = 1 - (scrolled * 0.002);
            }, 16), { passive: true });
        }
    }

    // ========================================
    // Interactive Effects
    // ========================================
    class InteractiveEffects {
        constructor() {
            this.init();
        }
        
        init() {
            this.setupTouchDevice();
            this.setupButtonEffects();
            this.setupCardHover();
            this.setupMagneticButtons();
        }
        
        setupTouchDevice() {
            if (Utils.isTouch()) {
                document.body.classList.add('touch-device');
            }
        }
        
        setupButtonEffects() {
            const buttons = document.querySelectorAll('.btn');
            
            buttons.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    this.createRipple(e, btn);
                });
            });
        }
        
        createRipple(event, button) {
            const ripple = document.createElement('span');
            ripple.classList.add('ripple');
            
            const rect = button.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = event.clientX - rect.left - size / 2;
            const y = event.clientY - rect.top - size / 2;
            
            ripple.style.cssText = `
                width: ${size}px;
                height: ${size}px;
                left: ${x}px;
                top: ${y}px;
            `;
            
            button.appendChild(ripple);
            
            setTimeout(() => ripple.remove(), 600);
        }
        
        setupCardHover() {
            if (Utils.isTouch()) return;
            
            const cards = document.querySelectorAll('.card');
            
            cards.forEach(card => {
                card.addEventListener('mousemove', (e) => {
                    const rect = card.getBoundingClientRect();
                    const x = e.clientX - rect.left;
                    const y = e.clientY - rect.top;
                    
                    const centerX = rect.width / 2;
                    const centerY = rect.height / 2;
                    
                    const rotateX = (y - centerY) / 20;
                    const rotateY = (centerX - x) / 20;
                    
                    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
                });
                
                card.addEventListener('mouseleave', () => {
                    card.style.transform = '';
                });
            });
        }
        
        setupMagneticButtons() {
            if (Utils.isTouch()) return;
            
            const buttons = document.querySelectorAll('.btn');
            
            buttons.forEach(btn => {
                btn.addEventListener('mousemove', (e) => {
                    const rect = btn.getBoundingClientRect();
                    const x = e.clientX - rect.left - rect.width / 2;
                    const y = e.clientY - rect.top - rect.height / 2;
                    
                    btn.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
                });
                
                btn.addEventListener('mouseleave', () => {
                    btn.style.transform = '';
                });
            });
        }
    }

    // ========================================
    // Smooth Scroll
    // ========================================
    class SmoothScroll {
        constructor() {
            this.init();
        }
        
        init() {
            document.querySelectorAll('a[href^="#"]').forEach(anchor => {
                anchor.addEventListener('click', (e) => {
                    e.preventDefault();
                    const target = document.querySelector(anchor.getAttribute('href'));
                    if (target) {
                        target.scrollIntoView({
                            behavior: 'smooth',
                            block: 'start'
                        });
                    }
                });
            });
        }
    }

    // ========================================
    // Loading Animation
    // ========================================
    class LoadingAnimation {
        constructor() {
            this.init();
        }
        
        init() {
            window.addEventListener('load', () => {
                document.body.classList.add('loaded');
                
                // Animate header elements
                const headerElements = document.querySelectorAll('.header-section > *');
                headerElements.forEach((el, index) => {
                    el.style.animationDelay = `${index * 0.1}s`;
                    el.classList.add('fade-in');
                });
            });
        }
    }

    // ========================================
    // Initialize Everything
    // ========================================
    function init() {
        // Wait for DOM
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initModules);
        } else {
            initModules();
        }
    }
    
    function initModules() {
        new ParticleSystem('particles');
        new ScrollAnimations();
        new InteractiveEffects();
        new SmoothScroll();
        new LoadingAnimation();
        
        console.log('%c✨ Premium Website Loaded', 'color: #d4af37; font-size: 16px; font-weight: bold;');
        console.log('%c© 2026 Nikolaidis Andrei', 'color: #888; font-size: 12px;');
    }
    
    // Start
    init();
    
})();
