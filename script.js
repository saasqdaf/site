/* ================= DATA ================= */
const toolsData = [
    { id: 1, title: "Tor Browser", cat: "privacy", desc: "The standard for anonymous browsing. Bypass censorship and trackers.", url: "https://www.torproject.org/" },
    { id: 2, title: "ProtonMail", cat: "privacy", desc: "Secure email service based in Switzerland with zero-access encryption.", url: "https://protonmail.com/" },
    { id: 3, title: "Bitwarden", cat: "security", desc: "Open-source password manager. Secure, free, and transparent.", url: "https://bitwarden.com/" },
    { id: 4, title: "Have I Been Pwned", cat: "security", desc: "Check if your data has been leaked in major breaches.", url: "https://haveibeenpwned.com/" },
    { id: 5, title: "The Intercept", cat: "news", desc: "Fearless, independent journalism.", url: "https://theintercept.com/" },
    { id: 6, title: "EFF", cat: "news", desc: "Electronic Frontier Foundation - defending civil liberties online.", url: "https://www.eff.org/" },
    { id: 7, title: "Tails OS", cat: "os", desc: "Portable OS that leaves no trace on the computer.", url: "https://tails.boum.org/" },
    { id: 8, title: "Qubes OS", cat: "os", desc: "A reasonably secure operating system using virtualization.", url: "https://www.qubes-os.org/" },
    { id: 9, title: "Signal", cat: "privacy", desc: "The gold standard for encrypted communications.", url: "https://signal.org/" },
    { id: 10, title: "Mullvad VPN", cat: "privacy", desc: "VPN with no logs, no email required, and wireguard support.", url: "https://mullvad.net/" }
];

/* ================= UI LOGIC ================= */
const grid = document.getElementById('tool-grid');
const btns = document.querySelectorAll('.filter-btn');

function render(category) {
    grid.innerHTML = '';
    const filtered = category === 'all' 
        ? toolsData 
        : toolsData.filter(t => t.cat === category);

    filtered.forEach(tool => {
        const el = document.createElement('div');
        el.className = 'card fade-in';
        el.innerHTML = `
            <div>
                <span class="card-category">[${tool.cat}]</span>
                <h2>${tool.title}</h2>
                <p>${tool.desc}</p>
            </div>
            <a href="${tool.url}" target="_blank" class="card-link">ACCESS_LINK</a>
        `;
        grid.appendChild(el);
    });
}

render('all');

btns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        btns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        render(e.target.dataset.filter);
    });
});


/* ================= THEME SWITCHER ================= */
const themeBtn = document.getElementById('theme-btn');
const themeIcon = themeBtn.querySelector('i');
const body = document.body;

// Define themes with specific RGB colors for canvas
const themes = [
    { id: 'monolith', name: 'Monolith', icon: 'fa-moon', rgb: '0, 0, 0' },      // Black lines
    { id: 'nightfall', name: 'Nightfall', icon: 'fa-sun', rgb: '224, 224, 224' }, // White lines
    { id: 'terminal', name: 'Terminal', icon: 'fa-terminal', rgb: '0, 255, 65' }, // Green lines
    { id: 'cyber', name: 'Cyber', icon: 'fa-bolt', rgb: '255, 0, 85' }          // Pink lines
];

let currentThemeIndex = 0;

// Function to apply theme
function setTheme(index) {
    const theme = themes[index];
    
    // Update the data-theme attribute on body
    // Note: If index is 0 (monolith), we remove the attribute to use :root defaults
    if (theme.id === 'monolith') {
        body.removeAttribute('data-theme');
    } else {
        body.setAttribute('data-theme', theme.id);
    }
    
    // Update the icon
    themeIcon.className = `fas ${theme.icon}`;
    
    // Update the global canvas variable
    lineColorRGB = theme.rgb;
    
    // Save the preference
    currentThemeIndex = index;
    localStorage.setItem('selectedTheme', index);
}

// Handle button click
themeBtn.addEventListener('click', () => {
    // Cycle to next theme
    let nextIndex = (currentThemeIndex + 1) % themes.length;
    setTheme(nextIndex);
});

// Load saved theme on startup
const savedTheme = localStorage.getItem('selectedTheme');
if (savedTheme !== null) {
    setTheme(parseInt(savedTheme));
}
// If no saved theme, defaults to index 0 (Monolith)


/* ================= CANVAS NETWORK ANIMATION ================= */
const canvas = document.getElementById('connectionCanvas');
const ctx = canvas.getContext('2d');

let width, height;
let particles = [];
let lineColorRGB = '0, 0, 0'; // Default black

const particleCount = 70;
const connectionDistance = 150;
const mouseDistance = 200;

// Handle canvas resize
function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

// Mouse tracking
let mouse = { x: null, y: null };
window.addEventListener('mousemove', (e) => {
    mouse.x = e.x;
    mouse.y = e.y;
});
window.addEventListener('mouseout', () => {
    mouse.x = null;
    mouse.y = null;
});

// Particle Class
class Particle {
    constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 1; // Velocity X
        this.vy = (Math.random() - 0.5) * 1; // Velocity Y
        this.size = Math.random() * 3 + 1;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;

        // Bounce off edges
        if (this.x < 0 || this.x > width) this.vx *= -1;
        if (this.y < 0 || this.y > height) this.vy *= -1;

        // Mouse interaction - gentle pull
        if (mouse.x != null) {
            let dx = mouse.x - this.x;
            let dy = mouse.y - this.y;
            let distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < mouseDistance) {
                const forceDirectionX = dx / distance;
                const forceDirectionY = dy / distance;
                const force = (mouseDistance - distance) / mouseDistance;
                const directionX = forceDirectionX * force * 0.5;
                const directionY = forceDirectionY * force * 0.5;
                
                this.x += directionX;
                this.y += directionY;
            }
        }
    }

    draw() {
        // Determine color based on current theme RGB
        ctx.fillStyle = `rgb(${lineColorRGB})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

// Initialize particles
function initParticles() {
    particles = [];
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
}

// Draw lines between particles
function connect() {
    for (let a = 0; a < particles.length; a++) {
        for (let b = a; b < particles.length; b++) {
            let dx = particles[a].x - particles[b].x;
            let dy = particles[a].y - particles[b].y;
            let distance = dx * dx + dy * dy;
            
            // Connect particles
            if (distance < connectionDistance * connectionDistance) {
                let opacity = 1 - distance / (connectionDistance * connectionDistance);
                ctx.strokeStyle = `rgba(${lineColorRGB}, ${opacity})`;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(particles[a].x, particles[a].y);
                ctx.lineTo(particles[b].x, particles[b].y);
                ctx.stroke();
            }
        }
        
        // Connect to mouse
        if (mouse.x != null) {
            let dx = particles[a].x - mouse.x;
            let dy = particles[a].y - mouse.y;
            let distance = dx * dx + dy * dy;
            
            if (distance < mouseDistance * mouseDistance) {
                let opacity = 1 - distance / (mouseDistance * mouseDistance);
                ctx.strokeStyle = `rgba(${lineColorRGB}, ${opacity * 0.5})`;
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(particles[a].x, particles[a].y);
                ctx.lineTo(mouse.x, mouse.y);
                ctx.stroke();
            }
        }
    }
}

// Animation Loop
function animate() {
    ctx.clearRect(0, 0, width, height);
    
    for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();
    }
    connect();
    requestAnimationFrame(animate);
}

// Start
initParticles();
animate();