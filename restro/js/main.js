/**
 * S.S Restro - Main JavaScript
 * 3D Interactive Café Website
 * Uses Three.js for 3D rendering, GSAP for animations
 */

(function() {
    'use strict';

    // =====================================================
    // Global Variables
    // =====================================================
    let scene, camera, renderer, clock;
    let coffeeCup, neonSign, aromaParticles;
    let navItems = [];
    let isLoaded = false;
    
    // Cart state
    let cart = [];
    let orderStatus = 'received';
    
    // Menu data
    const menuData = {
        coffee: [
            { id: 1, name: 'Espresso Supreme', description: 'Rich, bold espresso with notes of chocolate', price: 150, icon: '☕' },
            { id: 2, name: 'Caramel Latte', description: 'Smooth latte with caramel drizzle', price: 220, icon: '🥛' },
            { id: 3, name: 'Cold Brew Classic', description: 'Steeped for 20 hours, served cold', price: 180, icon: '🧊' },
            { id: 4, name: 'Mocha Magic', description: 'Espresso with chocolate and steamed milk', price: 250, icon: '🍫' },
            { id: 5, name: 'Cappuccino Dream', description: 'Perfect balance of espresso and foam', price: 190, icon: '☕' },
            { id: 6, name: 'Hazelnut Coffee', description: 'Espresso with hazelnut flavor', price: 210, icon: '🌰' }
        ],
        tea: [
            { id: 7, name: 'Masala Chai', description: 'Traditional spiced Indian tea', price: 80, icon: '🍵' },
            { id: 8, name: 'Green Tea Zen', description: 'Organic green tea with mint', price: 100, icon: '🍃' },
            { id: 9, name: 'Earl Grey', description: 'Classic black tea with bergamot', price: 120, icon: '👑' },
            { id: 10, name: 'Kahwa', description: 'Kashmiri saffron tea', price: 150, icon: '🌸' }
        ],
        pastries: [
            { id: 11, name: 'Croissant', description: 'Buttery French pastry', price: 120, icon: '🥐' },
            { id: 12, name: 'Blueberry Muffin', description: 'Fresh baked with blueberries', price: 100, icon: '🧁' },
            { id: 13, name: 'Cinnamon Roll', description: 'Warm cinnamon with cream cheese', price: 130, icon: '🌀' },
            { id: 14, name: 'Almond Danish', description: 'Flaky pastry with almonds', price: 140, icon: '杏仁' }
        ],
        desserts: [
            { id: 15, name: 'Tiramisu', description: 'Classic Italian coffee dessert', price: 250, icon: '🍰' },
            { id: 16, name: 'Cheesecake', description: 'Creamy New York style', price: 220, icon: '🧀' },
            { id: 17, name: 'Chocolate Lava', description: 'Molten chocolate cake', price: 280, icon: '🌋' },
            { id: 18, name: 'Gelato Bowl', description: 'Italian ice cream selection', price: 200, icon: '🍦' }
        ]
    };

    // =====================================================
    // Initialization
    // =====================================================
    document.addEventListener('DOMContentLoaded', init);

    function init() {
        // Initialize Three.js
        initThreeJS();
        
        // Initialize UI
        initUI();
        
        // Initialize GSAP
        initGSAP();
        
        // Load menu
        loadMenu('coffee');
        
        // Setup event listeners
        setupEventListeners();
        
        // Start animation loop
        animate();
        
        // Hide loading screen
        setTimeout(hideLoadingScreen, 2500);
    }

    // =====================================================
    // Three.js Setup
    // =====================================================
    function initThreeJS() {
        const canvas = document.getElementById('webgl-canvas');
        
        // Scene
        scene = new THREE.Scene();
        scene.fog = new THREE.Fog(0x0a0a0a, 10, 50);
        
        // Camera
        camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.z = 5;
        camera.position.y = 1;
        
        // Renderer
        renderer = new THREE.WebGLRenderer({ 
            canvas: canvas, 
            alpha: true,
            antialias: true 
        });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        
        // Clock
        clock = new THREE.Clock();
        
        // Lighting
        setupLighting();
        
        // Create 3D elements
        createCoffeeCup();
        createNeonSign();
        createAromaParticles();
        createFloor();
        
        // Handle resize
        window.addEventListener('resize', onWindowResize);
    }

    function setupLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
        scene.add(ambientLight);
        
        // Main spotlight
        const spotlight = new THREE.SpotLight(0xff6b35, 2);
        spotlight.position.set(5, 10, 5);
        spotlight.angle = Math.PI / 4;
        spotlight.penumbra = 0.5;
        spotlight.castShadow = true;
        scene.add(spotlight);
        
        // Neon glow lights
        const neonLight1 = new THREE.PointLight(0xff6b35, 1, 10);
        neonLight1.position.set(-3, 2, 0);
        scene.add(neonLight1);
        
        const neonLight2 = new THREE.PointLight(0xffd700, 1, 10);
        neonLight2.position.set(3, 2, 0);
        scene.add(neonLight2);
        
        // Fill light
        const fillLight = new THREE.PointLight(0xc4a77d, 0.5, 20);
        fillLight.position.set(0, 5, 5);
        scene.add(fillLight);
    }

    function createCoffeeCup() {
        coffeeCup = new THREE.Group();
        
        // Cup body
        const cupGeometry = new THREE.CylinderGeometry(0.8, 0.6, 1.2, 32);
        const cupMaterial = new THREE.MeshStandardMaterial({
            color: 0xf5e6d3,
            metalness: 0.3,
            roughness: 0.4,
            emissive: 0x2c1810,
            emissiveIntensity: 0.1
        });
        const cup = new THREE.Mesh(cupGeometry, cupMaterial);
        cup.castShadow = true;
        coffeeCup.add(cup);
        
        // Cup handle
        const handleGeometry = new THREE.TorusGeometry(0.3, 0.08, 16, 32, Math.PI);
        const handle = new THREE.Mesh(handleGeometry, cupMaterial);
        handle.position.set(0.9, 0, 0);
        handle.rotation.z = Math.PI / 2;
        coffeeCup.add(handle);
        
        // Coffee surface
        const coffeeGeometry = new THREE.CircleGeometry(0.75, 32);
        const coffeeMaterial = new THREE.MeshStandardMaterial({
            color: 0x2c1810,
            metalness: 0.5,
            roughness: 0.2,
            emissive: 0x2c1810,
            emissiveIntensity: 0.2
        });
        const coffee = new THREE.Mesh(coffeeGeometry, coffeeMaterial);
        coffee.rotation.x = -Math.PI / 2;
        coffee.position.y = 0.5;
        coffeeCup.add(coffee);
        
        // Steam particles (Three.js particles)
        const steamGeometry = new THREE.BufferGeometry();
        const steamCount = 100;
        const steamPositions = new Float32Array(steamCount * 3);
        const steamVelocities = [];
        
        for (let i = 0; i < steamCount; i++) {
            steamPositions[i * 3] = (Math.random() - 0.5) * 0.8;
            steamPositions[i * 3 + 1] = Math.random() * 2 + 0.5;
            steamPositions[i * 3 + 2] = (Math.random() - 0.5) * 0.8;
            steamVelocities.push({
                x: (Math.random() - 0.5) * 0.01,
                y: Math.random() * 0.02 + 0.01,
                z: (Math.random() - 0.5) * 0.01
            });
        }
        
        steamGeometry.setAttribute('position', new THREE.BufferAttribute(steamPositions, 3));
        
        const steamMaterial = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 0.1,
            transparent: true,
            opacity: 0.4,
            blending: THREE.AdditiveBlending
        });
        
        const steam = new THREE.Points(steamGeometry, steamMaterial);
        steam.userData.velocities = steamVelocities;
        coffeeCup.add(steam);
        coffeeCup.userData.steam = steam;
        
        coffeeCup.position.set(0, -1, 0);
        scene.add(coffeeCup);
    }

    function createNeonSign() {
        neonSign = new THREE.Group();
        
        // Create text geometry using simple boxes
        const textMaterial = new THREE.MeshStandardMaterial({
            color: 0xff6b35,
            emissive: 0xff6b35,
            emissiveIntensity: 2,
            metalness: 0.5,
            roughness: 0.2
        });
        
        // S.S letters
        const letterS1 = createLetterS(textMaterial);
        letterS1.position.x = -1.5;
        neonSign.add(letterS1);
        
        const letterS2 = createLetterS(textMaterial);
        letterS2.position.x = 0;
        neonSign.add(letterS2);
        
        // Restro
        const restroLetters = createRestroText(textMaterial);
        restroLetters.position.y = -0.8;
        neonSign.add(restroLetters);
        
        neonSign.position.set(0, 2.5, -2);
        scene.add(neonSign);
        
        // Glow effect (outer glow)
        const glowGeometry = new THREE.PlaneGeometry(6, 3);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0xff6b35,
            transparent: true,
            opacity: 0.1,
            blending: THREE.AdditiveBlending
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        glow.position.z = -0.1;
        neonSign.add(glow);
    }

    function createLetterS(material) {
        const group = new THREE.Group();
        
        // Simplified S shape using boxes
        const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.1, 0.1), material);
        topBar.position.y = 0.3;
        group.add(topBar);
        
        const midBar = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.1), material);
        midBar.position.y = 0;
        group.add(midBar);
        
        const bottomBar = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.1, 0.1), material);
        bottomBar.position.y = -0.3;
        group.add(bottomBar);
        
        const leftTop = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.4, 0.1), material);
        leftTop.position.set(-0.25, 0.15, 0);
        group.add(leftTop);
        
        const rightTop = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.3, 0.1), material);
        rightTop.position.set(0.25, 0.2, 0);
        group.add(rightTop);
        
        const leftBottom = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.3, 0.1), material);
        leftBottom.position.set(-0.25, -0.2, 0);
        group.add(leftBottom);
        
        const rightBottom = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.4, 0.1), material);
        rightBottom.position.set(0.25, -0.15, 0);
        group.add(rightBottom);
        
        return group;
    }

    function createRestroText(material) {
        const group = new THREE.Group();
        const letters = ['R', 'E', 'S', 'T', 'R', 'O'];
        const spacing = 0.5;
        const startX = -(letters.length - 1) * spacing / 2;
        
        letters.forEach((letter, i) => {
            const letterGroup = createLetter(letter, material);
            letterGroup.position.x = startX + i * spacing;
            group.add(letterGroup);
        });
        
        return group;
    }

    function createLetter(letter, material) {
        const group = new THREE.Group();
        const size = 0.3;
        
        switch(letter) {
            case 'R':
                const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, size * 2, 0.08), material);
                r1.position.x = -size / 3;
                group.add(r1);
                const r2 = new THREE.Mesh(new THREE.BoxGeometry(size, 0.08, 0.08), material);
                r2.position.set(0, size / 2, 0);
                group.add(r2);
                const r3 = new THREE.Mesh(new THREE.BoxGeometry(size, 0.08, 0.08), material);
                r3.position.set(0, 0, 0);
                group.add(r3);
                const r4 = new THREE.Mesh(new THREE.BoxGeometry(0.08, size, 0.08), material);
                r4.position.set(size / 3, -size / 2, 0);
                group.add(r4);
                const r5 = new THREE.Mesh(new THREE.BoxGeometry(size * 0.8, 0.08, 0.08), material);
                r5.position.set(size / 4, size / 4, 0);
                r5.rotation.z = -0.5;
                group.add(r5);
                break;
            case 'E':
                const e1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, size * 2, 0.08), material);
                e1.position.x = -size / 3;
                group.add(e1);
                const e2 = new THREE.Mesh(new THREE.BoxGeometry(size, 0.08, 0.08), material);
                e2.position.y = size / 2;
                group.add(e2);
                const e3 = new THREE.Mesh(new THREE.BoxGeometry(size * 0.8, 0.08, 0.08), material);
                group.add(e3);
                const e4 = new THREE.Mesh(new THREE.BoxGeometry(size, 0.08, 0.08), material);
                e4.position.y = -size / 2;
                group.add(e4);
                break;
            case 'S':
                const s = createLetterS(material);
                group.add(s);
                break;
            case 'T':
                const t1 = new THREE.Mesh(new THREE.BoxGeometry(size, 0.08, 0.08), material);
                t1.position.y = size / 2;
                group.add(t1);
                const t2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, size, 0.08), material);
                group.add(t2);
                break;
            case 'O':
                const o1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, size * 2, 0.08), material);
                o1.position.x = -size / 3;
                group.add(o1);
                const o2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, size * 2, 0.08), material);
                o2.position.x = size / 3;
                group.add(o2);
                const o3 = new THREE.Mesh(new THREE.BoxGeometry(size, 0.08, 0.08), material);
                o3.position.y = size / 2;
                group.add(o3);
                const o4 = new THREE.Mesh(new THREE.BoxGeometry(size, 0.08, 0.08), material);
                o4.position.y = -size / 2;
                group.add(o4);
                break;
        }
        
        return group;
    }

    function createAromaParticles() {
        const particleCount = 200;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const velocities = [];
        
        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 10;
            positions[i * 3 + 1] = Math.random() * 8 - 2;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
            velocities.push({
                x: (Math.random() - 0.5) * 0.005,
                y: Math.random() * 0.01 + 0.005,
                z: (Math.random() - 0.5) * 0.005
            });
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        
        const material = new THREE.PointsMaterial({
            color: 0xc4a77d,
            size: 0.05,
            transparent: true,
            opacity: 0.6,
            blending: THREE.AdditiveBlending
        });
        
        aromaParticles = new THREE.Points(geometry, material);
        aromaParticles.userData.velocities = velocities;
        scene.add(aromaParticles);
    }

    function createFloor() {
        // Reflective floor
        const floorGeometry = new THREE.PlaneGeometry(50, 50);
        const floorMaterial = new THREE.MeshStandardMaterial({
            color: 0x0a0a0a,
            metalness: 0.9,
            roughness: 0.1,
            transparent: true,
            opacity: 0.8
        });
        const floor = new THREE.Mesh(floorGeometry, floorMaterial);
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = -2;
        floor.receiveShadow = true;
        scene.add(floor);
        
        // Grid lines
        const gridHelper = new THREE.GridHelper(50, 50, 0x2c1810, 0x1a0f0a);
        gridHelper.position.y = -1.99;
        scene.add(gridHelper);
    }

    function onWindowResize() {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }

    function animate() {
        requestAnimationFrame(animate);
        
        const delta = clock.getDelta();
        const elapsed = clock.getElapsedTime();
        
        // Animate coffee cup
        if (coffeeCup) {
            coffeeCup.rotation.y = Math.sin(elapsed * 0.5) * 0.2;
            coffeeCup.position.y = -1 + Math.sin(elapsed * 2) * 0.05;
            
            // Animate steam
            if (coffeeCup.userData.steam) {
                const positions = coffeeCup.userData.steam.geometry.attributes.position.array;
                const velocities = coffeeCup.userData.steam.userData.velocities;
                
                for (let i = 0; i < velocities.length; i++) {
                    positions[i * 3] += velocities[i].x;
                    positions[i * 3 + 1] += velocities[i].y;
                    positions[i * 3 + 2] += velocities[i].z;
                    
                    // Reset particle when it goes too high
                    if (positions[i * 3 + 1] > 3) {
                        positions[i * 3] = (Math.random() - 0.5) * 0.8;
                        positions[i * 3 + 1] = 0.5;
                        positions[i * 3 + 2] = (Math.random() - 0.5) * 0.8;
                    }
                }
                coffeeCup.userData.steam.geometry.attributes.position.needsUpdate = true;
            }
        }
        
        // Animate neon sign
        if (neonSign) {
            neonSign.children.forEach((child, i) => {
                if (child.material && child.material.emissiveIntensity !== undefined) {
                    child.material.emissiveIntensity = 1.5 + Math.sin(elapsed * 2 + i * 0.5) * 0.5;
                }
            });
        }
        
        // Animate aroma particles
        if (aromaParticles) {
            const positions = aromaParticles.geometry.attributes.position.array;
            const velocities = aromaParticles.userData.velocities;
            
            for (let i = 0; i < velocities.length; i++) {
                positions[i * 3] += velocities[i].x + Math.sin(elapsed + i) * 0.002;
                positions[i * 3 + 1] += velocities[i].y;
                positions[i * 3 + 2] += velocities[i].z + Math.cos(elapsed + i) * 0.002;
                
                // Reset particle when it goes too high
                if (positions[i * 3 + 1] > 6) {
                    positions[i * 3] = (Math.random() - 0.5) * 10;
                    positions[i * 3 + 1] = -2;
                    positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
                }
            }
            aromaParticles.geometry.attributes.position.needsUpdate = true;
        }
        
        // Camera subtle movement
        camera.position.x = Math.sin(elapsed * 0.2) * 0.5;
        camera.position.y = 1 + Math.sin(elapsed * 0.3) * 0.2;
        camera.lookAt(0, 0, 0);
        
        renderer.render(scene, camera);
    }

    // =====================================================
    // UI Initialization
    // =====================================================
    function initUI() {
        // Mobile menu toggle
        const menuToggle = document.getElementById('menu-toggle');
        const mobileNav = document.getElementById('mobile-nav');
        const mobileNavClose = document.getElementById('mobile-nav-close');
        const mobileNavOverlay = document.createElement('div');
        mobileNavOverlay.className = 'mobile-nav-overlay';
        document.body.appendChild(mobileNavOverlay);
        
        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('active');
            mobileNav.classList.toggle('active');
            mobileNavOverlay.classList.toggle('active');
            document.body.style.overflow = mobileNav.classList.contains('active') ? 'hidden' : '';
        });
        
        mobileNavClose.addEventListener('click', () => {
            menuToggle.classList.remove('active');
            mobileNav.classList.remove('active');
            mobileNavOverlay.classList.remove('active');
            document.body.style.overflow = '';
        });
        
        mobileNavOverlay.addEventListener('click', () => {
            menuToggle.classList.remove('active');
            mobileNav.classList.remove('active');
            mobileNavOverlay.classList.remove('active');
            document.body.style.overflow = '';
        });
        
        // Cart sidebar
        const cartBtn = document.getElementById('cart-btn');
        const cartSidebar = document.getElementById('cart-sidebar');
        const cartClose = document.getElementById('cart-close');
        const overlay = document.createElement('div');
        overlay.className = 'overlay';
        document.body.appendChild(overlay);
        
        cartBtn.addEventListener('click', () => {
            cartSidebar.classList.add('active');
            overlay.classList.add('active');
        });
        
        const closeCart = () => {
            cartSidebar.classList.remove('active');
            overlay.classList.remove('active');
        };
        
        cartClose.addEventListener('click', closeCart);
        overlay.addEventListener('click', closeCart);
        
        // Chat widget
        const chatToggle = document.getElementById('chat-toggle');
        const chatWindow = document.getElementById('chat-window');
        const chatClose = document.getElementById('chat-close');
        
        chatToggle.addEventListener('click', () => {
            chatWindow.classList.toggle('active');
        });
        
        chatClose.addEventListener('click', () => {
            chatWindow.classList.remove('active');
        });
        
        // Chat form
        const chatForm = document.getElementById('chat-form');
        chatForm.addEventListener('submit', handleChatSubmit);
        
        // Order tracking
        const orderBtn = document.getElementById('place-order-btn');
        const orderTracking = document.getElementById('order-tracking');
        const orderClose = document.getElementById('order-close');
        
        orderBtn.addEventListener('click', () => {
            orderTracking.classList.add('active');
            overlay.classList.add('active');
            startOrderTracking();
        });
        
        orderClose.addEventListener('click', () => {
            orderTracking.classList.remove('active');
            overlay.classList.remove('active');
        });

        // Checkout button handler
        const checkoutBtn = document.getElementById('checkout-btn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', handleCheckout);
        }
        
        // Place order button handler
        const placeOrderBtn = document.getElementById('place-order-btn');
        if (placeOrderBtn) {
            placeOrderBtn.addEventListener('click', handlePlaceOrder);
        }
        
        // Navigation scroll effect
        const nav = document.getElementById('main-nav');
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                nav.classList.add('scrolled');
            } else {
                nav.classList.remove('scrolled');
            }
        });
        
        // Set minimum date for reservation
        const dateInput = document.getElementById('res-date');
        const today = new Date().toISOString().split('T')[0];
        dateInput.setAttribute('min', today);
    }

    // =====================================================
    // GSAP Animations
    // =====================================================
    function initGSAP() {
        gsap.registerPlugin(ScrollTrigger);
        
        // Hero animations
        gsap.from('.title-line', {
            opacity: 0,
            y: 30,
            duration: 1,
            delay: 0.5
        });
        
        gsap.from('.title-main', {
            opacity: 0,
            y: 50,
            duration: 1,
            delay: 0.7
        });
        
        gsap.from('.title-sub', {
            opacity: 0,
            y: 30,
            duration: 1,
            delay: 0.9
        });
        
        gsap.from('.hero-description', {
            opacity: 0,
            y: 30,
            duration: 1,
            delay: 1.1
        });
        
        gsap.from('.hero-cta', {
            opacity: 0,
            y: 30,
            duration: 1,
            delay: 1.3
        });
        
        // Section animations
        gsap.utils.toArray('section').forEach(section => {
            gsap.from(section.querySelector('.section-header'), {
                scrollTrigger: {
                    trigger: section,
                    start: 'top 80%',
                    toggleActions: 'play none none reverse'
                },
                opacity: 0,
                y: 50,
                duration: 1
            });
        });
        
        // Menu items stagger
        gsap.from('.menu-item', {
            scrollTrigger: {
                trigger: '.menu-grid',
                start: 'top 80%'
            },
            opacity: 0,
            y: 50,
            stagger: 0.1,
            duration: 0.8
        });
        
        // Stats counter animation
        gsap.utils.toArray('.stat-number').forEach(stat => {
            const target = parseInt(stat.dataset.count);
            gsap.from(stat, {
                scrollTrigger: {
                    trigger: stat,
                    start: 'top 90%'
                },
                innerHTML: 0,
                duration: 2,
                snap: { innerHTML: 1 },
                ease: 'power1.out',
                onUpdate: function() {
                    stat.innerHTML = Math.round(this.targets()[0].innerHTML);
                }
            });
        });
        
        // Navigation link hover effects
        gsap.utils.toArray('.nav-link').forEach(link => {
            link.addEventListener('mouseenter', () => {
                gsap.to(link, {
                    scale: 1.05,
                    duration: 0.3,
                    ease: 'power2.out'
                });
            });
            
            link.addEventListener('mouseleave', () => {
                gsap.to(link, {
                    scale: 1,
                    duration: 0.3,
                    ease: 'power2.out'
                });
            });
        });
        
        // Smooth scroll for navigation links
        gsap.utils.toArray('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    gsap.to(window, {
                        scrollTo: {
                            y: target,
                            offsetY: 80
                        },
                        duration: 1,
                        ease: 'power2.inOut'
                    });
                }
            });
        });
    }

    // =====================================================
    // Menu Functions
    // =====================================================
    function loadMenu(category) {
        const menuGrid = document.getElementById('menu-grid');
        const items = menuData[category] || [];
        
        menuGrid.innerHTML = items.map((item, index) => `
            <div class="menu-item fade-in" style="animation-delay: ${index * 0.1}s">
                <div class="menu-item-image">${item.icon}</div>
                <div class="menu-item-content">
                    <h3>${item.name}</h3>
                    <p>${item.description}</p>
                    <div class="menu-item-footer">
                        <span class="menu-item-price">₹${item.price}</span>
                        <button class="add-to-cart-btn" data-id="${item.id}" data-name="${item.name}" data-price="${item.price}">
                            Add to Cart
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
        
        // Add event listeners to new buttons
        menuGrid.querySelectorAll('.add-to-cart-btn').forEach(btn => {
            btn.addEventListener('click', addToCart);
        });
        
        // Update active category
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.category === category);
        });
    }

    function addToCart(e) {
        const btn = e.target;
        const id = parseInt(btn.dataset.id);
        const name = btn.dataset.name;
        const price = parseInt(btn.dataset.price);
        
        // Check if item already in cart
        const existingItem = cart.find(item => item.id === id);
        
        if (existingItem) {
            existingItem.quantity++;
        } else {
            cart.push({ id, name, price, quantity: 1 });
        }
        
        updateCartUI();
        
        // Button animation
        gsap.to(btn, {
            scale: 1.2,
            duration: 0.2,
            yoyo: true,
            repeat: 1
        });
    }

    function updateCartUI() {
        // Update cart count
        const cartCount = document.getElementById('cart-count');
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;
        
        // Update cart items
        const cartItems = document.getElementById('cart-items');
        const cartTotal = document.getElementById('cart-total-amount');
        const orderItems = document.getElementById('order-items');
        const orderTotal = document.getElementById('order-total-amount');
        
        let total = 0;
        
        cartItems.innerHTML = cart.map(item => {
            total += item.price * item.quantity;
            return `
                <div class="cart-item">
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <span>₹${item.price} x ${item.quantity}</span>
                        <div class="cart-item-actions">
                            <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                            <span class="cart-item-quantity">${item.quantity}</span>
                            <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                        </div>
                    </div>
                    <span class="cart-item-price">₹${item.price * item.quantity}</span>
                </div>
            `;
        }).join('');
        
        cartTotal.textContent = `₹${total}`;
        
        // Update order items
        orderItems.innerHTML = cart.map(item => {
            const itemTotal = item.price * item.quantity;
            total += item.price * item.quantity;
            return `
                <div class="order-item">
                    <div class="order-item-info">
                        <h4>${item.name}</h4>
                        <span>₹${item.price} x ${item.quantity}</span>
                    </div>
                    <span class="order-item-price">₹${itemTotal}</span>
                </div>
            `;
        }).join('');
        
        orderTotal.textContent = `₹${total}`;
    }

    // Global function for quantity buttons
    window.updateQuantity = function(id, change) {
        const item = cart.find(item => item.id === id);
        if (item) {
            item.quantity += change;
            if (item.quantity <= 0) {
                cart = cart.filter(i => i.id !== id);
            }
        }
        updateCartUI();
    };

    // =====================================================
    // Chat Functions
    // =====================================================
    function handleChatSubmit(e) {
        e.preventDefault();
        
        const input = document.getElementById('chat-input');
        const message = input.value.trim();
        
        if (!message) return;
        
        // Add user message
        addChatMessage(message, 'user');
        input.value = '';
        
        // Simulate bot response
        setTimeout(() => {
            const responses = [
                "Thank you for your message! Our team will get back to you shortly.",
                "Great question! Our café is open from 8 AM to 11 PM daily.",
                "We'd love to help you with your reservation!",
                "Our signature dishes are definitely worth trying!",
                "Feel free to visit us for an amazing 3D café experience!"
            ];
            const randomResponse = responses[Math.floor(Math.random() * responses.length)];
            addChatMessage(randomResponse, 'bot');
        }, 1000);
    }

    function addChatMessage(message, type) {
        const messagesContainer = document.getElementById('chat-messages');
        const messageDiv = document.createElement('div');
        messageDiv.className = `chat-message ${type}`;
        messageDiv.innerHTML = `<p>${message}</p>`;
        messagesContainer.appendChild(messageDiv);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
        
        // Update badge
        if (type === 'bot') {
            const badge = document.getElementById('chat-badge');
            badge.textContent = parseInt(badge.textContent) + 1;
        }
    }

    // =====================================================
    // Order Tracking
    // =====================================================
    function startOrderTracking() {
        orderStatus = 'received';
        updateOrderStatus();
        
        // Simulate order progress
        setTimeout(() => {
            orderStatus = 'preparing';
            updateOrderStatus();
        }, 3000);
        
        setTimeout(() => {
            orderStatus = 'ready';
            updateOrderStatus();
        }, 6000);
        
        setTimeout(() => {
            orderStatus = 'delivered';
            updateOrderStatus();
        }, 9000);
    }

    function updateOrderStatus() {
        const steps = document.querySelectorAll('.status-step');
        const statusOrder = ['received', 'preparing', 'ready', 'delivered'];
        
        steps.forEach(step => {
            const stepStatus = step.dataset.status;
            const statusIndex = statusOrder.indexOf(orderStatus);
            const stepIndex = statusOrder.indexOf(stepStatus);
            
            step.classList.toggle('active', stepIndex <= statusIndex);
        });
    }

    // =====================================================
    // Reservation Form
    // =====================================================
    function setupEventListeners() {
        // Category buttons
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                loadMenu(btn.dataset.category);
            });
        });
        
        // Reservation form
        const reservationForm = document.getElementById('reservation-form');
        reservationForm.addEventListener('submit', handleReservation);
        
        // Mobile nav links
        document.querySelectorAll('.mobile-nav-link').forEach(link => {
            link.addEventListener('click', () => {
                document.getElementById('menu-toggle').classList.remove('active');
                document.getElementById('mobile-nav').classList.remove('active');
                document.querySelector('.mobile-nav-overlay').classList.remove('active');
                document.body.style.overflow = '';
            });
        });
    }

    function handleReservation(e) {
        e.preventDefault();
        
        const form = e.target;
        const formData = new FormData(form);
        
        const reservation = {
            name: formData.get('name'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            date: formData.get('date'),
            time: formData.get('time'),
            guests: formData.get('guests'),
            special: formData.get('special')
        };
        
        // Simulate API call
        const statusDiv = document.getElementById('reservation-status');
        statusDiv.className = 'reservation-status';
        statusDiv.style.display = 'block';
        statusDiv.textContent = 'Processing your reservation...';
        
        setTimeout(() => {
            // Simulate success
            statusDiv.className = 'reservation-status success';
            statusDiv.textContent = `Thank you, ${reservation.name}! Your table for ${reservation.guests} guests on ${reservation.date} at ${reservation.time} has been confirmed. We'll send a confirmation email to ${reservation.email}.`;
            
            // Reset form
            form.reset();
            
            // Send to server (simulated)
            console.log('Reservation submitted:', reservation);
        }, 1500);
    }

    // =====================================================
    // Loading Screen
    // =====================================================
    function hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        loadingScreen.classList.add('hidden');
        isLoaded = true;
        
        // Enable canvas interaction
        document.getElementById('webgl-canvas').classList.add('active');
    }

    // =====================================================
    // WebSocket Connection (for real-time updates)
    // =====================================================
    function initWebSocket() {
        // This will be initialized if server is running
        if (typeof WebSocket !== 'undefined') {
            try {
                const ws = new WebSocket('ws://localhost:3000');
                
                ws.onopen = () => {
                    console.log('WebSocket connected');
                };
                
                ws.onmessage = (event) => {
                    const data = JSON.parse(event.data);
                    handleWebSocketMessage(data);
                };
                
                ws.onerror = (error) => {
                    console.log('WebSocket error (server may not be running)');
                };
                
                return ws;
            } catch (e) {
                console.log('WebSocket not available');
            }
        }
        return null;
    }

    function handleWebSocketMessage(data) {
        switch(data.type) {
            case 'menu_update':
                // Reload menu if updated
                loadMenu(data.category);
                break;
            case 'order_notification':
                // Show notification
                showNotification(data.message);
                break;
            case 'chat_message':
                addChatMessage(data.message, 'bot');
                break;
        }
    }

    function showNotification(message) {
        // Simple notification
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('S.S Restro', { body: message });
        }
    }

    // Initialize WebSocket (will work when server is running)
    let ws = null;
    setTimeout(() => {
        ws = initWebSocket();
    }, 3000);

    // =====================================================
    // Checkout & Order Functions
    // =====================================================
    function handleCheckout() {
        if (cart.length === 0) {
            alert('Your cart is empty! Please add items to your cart first.');
            return;
        }
        
        // Open order tracking
        const orderTracking = document.getElementById('order-tracking');
        const overlay = document.querySelector('.overlay');
        
        if (orderTracking) {
            orderTracking.classList.add('active');
        }
        if (overlay) {
            overlay.classList.add('active');
        }
        
        // Start order tracking
        startOrderTracking();
        
        // Send order to server (simulated)
        const order = {
            customerName: 'Guest Customer',
            customerPhone: '',
            customerEmail: '',
            items: cart,
            orderType: 'dine-in',
            status: 'received'
        };
        
        console.log('Order placed:', order);
        
        // Show success message
        alert('Order placed successfully! You will receive an email confirmation shortly.');
    }
    
    function handlePlaceOrder() {
        if (cart.length === 0) {
            alert('Your cart is empty! Please add items to your cart first.');
            return;
        }
        
        // Send order to server
        const order = {
            customerName: 'Guest Customer',
            customerPhone: '',
            customerEmail: '',
            items: cart,
            orderType: 'dine-in',
            status: 'received'
        };
        
        // Show order tracking
        const orderTracking = document.getElementById('order-tracking');
        const overlay = document.querySelector('.overlay');
        
        if (orderTracking) {
            orderTracking.classList.add('active');
        }
        if (overlay) {
            overlay.classList.add('active');
        }
        
        // Start order tracking animation
        startOrderTracking();
        
        console.log('Order placed:', order);
        
        // Clear cart after order
        cart = [];
        updateCartUI();
    }

})();
