// Endless Bike Racing 3D - game.js
// Powered by Babylon.js

// Game States
const STATE_MENU = 0;
const STATE_PLAY = 1;
const STATE_GAMEOVER = 2;

let gameState = STATE_MENU;
let score = 0;
let highScore = parseInt(localStorage.getItem("bike_racing_high_score") || "0", 10);
let baseSpeed = 40.0; // units per second (will be converted to per frame)
let currentSpeed = baseSpeed;
let maxSpeed = 100.0;
let steerSpeed = 15.0; // units per second
let laneWidth = 4.0;
let currentLane = 1; // 0 = Left, 1 = Middle, 2 = Right
let targetX = 0.0;
let inputMap = { steerLeft: false, steerRight: false };

// Babylon variables
let canvas, engine, scene, camera;
let playerBike, bikeCollider, mainLight, ambientLight, headlightBeam;
let particleSystem;
let roadManager, obstacleManager;
let uiTexture, mainMenuUI, hudUI, gameOverUI;
let activeThemeKey = "neon_cyberpunk";
let targetEnvIndex = 0;
let zoneTextTimer = 0;

// Theme Configuration (Cosmetic overlay for Bike paint & trails)
const THEMES = {
    "neon_cyberpunk": {
        name: "Neon Cyberpunk",
        tex: "cyberpunk",
        particleColor1: new BABYLON.Color4(0, 1, 1, 1),
        particleColor2: new BABYLON.Color4(1, 0, 1, 1),
        particleColorDead: new BABYLON.Color4(0, 0, 0, 0),
        emissiveColor: new BABYLON.Color3(0, 0.9, 1),
        bikePaint: new BABYLON.Color3(0.1, 0.1, 0.15),
        particleSize: 0.2,
        particleRate: 150
    },
    "street_racer": {
        name: "Street Racer",
        tex: "graffiti",
        particleColor1: new BABYLON.Color4(0, 0.5, 1, 1),
        particleColor2: new BABYLON.Color4(0.8, 0, 0.8, 1),
        particleColorDead: new BABYLON.Color4(0, 0, 0, 0),
        emissiveColor: new BABYLON.Color3(0, 0.5, 1),
        bikePaint: new BABYLON.Color3(0.05, 0.05, 0.05),
        particleSize: 0.15,
        particleRate: 100
    },
    "fire_lava": {
        name: "Fire/Lava",
        tex: "lava",
        particleColor1: new BABYLON.Color4(1, 0.5, 0, 1),
        particleColor2: new BABYLON.Color4(1, 0, 0, 1),
        particleColorDead: new BABYLON.Color4(0.1, 0.1, 0.1, 0),
        emissiveColor: new BABYLON.Color3(1, 0.3, 0),
        bikePaint: new BABYLON.Color3(0.2, 0.05, 0.02),
        particleSize: 0.3,
        particleRate: 250
    },
    "ice_frost": {
        name: "Ice/Frost",
        tex: "frost",
        particleColor1: new BABYLON.Color4(0.7, 0.9, 1, 1),
        particleColor2: new BABYLON.Color4(1, 1, 1, 0.8),
        particleColorDead: new BABYLON.Color4(0.5, 0.8, 1, 0),
        emissiveColor: new BABYLON.Color3(0.5, 0.8, 1),
        bikePaint: new BABYLON.Color3(0.8, 0.9, 0.95),
        particleSize: 0.25,
        particleRate: 120
    },
    "electric": {
        name: "Electric",
        tex: "electric",
        particleColor1: new BABYLON.Color4(1, 1, 0, 1),
        particleColor2: new BABYLON.Color4(0, 0.8, 1, 1),
        particleColorDead: new BABYLON.Color4(0, 0, 0, 0),
        emissiveColor: new BABYLON.Color3(1, 1, 0),
        bikePaint: new BABYLON.Color3(0.05, 0.1, 0.2),
        particleSize: 0.18,
        particleRate: 200
    },
    "dragon": {
        name: "Dragon",
        tex: "dragon",
        particleColor1: new BABYLON.Color4(1, 0.2, 0, 1),
        particleColor2: new BABYLON.Color4(1, 0.8, 0, 1),
        particleColorDead: new BABYLON.Color4(0, 0, 0, 0),
        emissiveColor: new BABYLON.Color3(1, 0.2, 0),
        bikePaint: new BABYLON.Color3(0.35, 0.05, 0.05),
        particleSize: 0.22,
        particleRate: 160
    },
    "mech_tech": {
        name: "Mech Tech",
        tex: "mech",
        particleColor1: new BABYLON.Color4(1, 0.5, 0, 0.8),
        particleColor2: new BABYLON.Color4(0.5, 0.5, 0.5, 0.5),
        particleColorDead: new BABYLON.Color4(0, 0, 0, 0),
        emissiveColor: new BABYLON.Color3(1, 0.4, 0),
        bikePaint: new BABYLON.Color3(0.4, 0.42, 0.45),
        particleSize: 0.2,
        particleRate: 180
    },
    "racing_pro": {
        name: "Racing Pro",
        tex: "stripes",
        particleColor1: new BABYLON.Color4(0.8, 0.8, 0.8, 0.8),
        particleColor2: new BABYLON.Color4(0.5, 0.5, 0.5, 0.3),
        particleColorDead: new BABYLON.Color4(0, 0, 0, 0),
        emissiveColor: new BABYLON.Color3(0.8, 0.1, 0.1),
        bikePaint: new BABYLON.Color3(0.95, 0.95, 0.95),
        particleSize: 0.15,
        particleRate: 60
    },
    "space": {
        name: "Space",
        tex: "space",
        particleColor1: new BABYLON.Color4(0.6, 0.2, 1, 1),
        particleColor2: new BABYLON.Color4(0.1, 0.8, 1, 1),
        particleColorDead: new BABYLON.Color4(0, 0, 0, 0),
        emissiveColor: new BABYLON.Color3(0.6, 0.2, 1),
        bikePaint: new BABYLON.Color3(0.05, 0.02, 0.1),
        particleSize: 0.25,
        particleRate: 150
    },
    "toxic": {
        name: "Toxic",
        tex: "toxic",
        particleColor1: new BABYLON.Color4(0.5, 1, 0, 1),
        particleColor2: new BABYLON.Color4(0, 0.5, 0, 0.6),
        particleColorDead: new BABYLON.Color4(0, 0, 0, 0),
        emissiveColor: new BABYLON.Color3(0.5, 1, 0),
        bikePaint: new BABYLON.Color3(0.1, 0.15, 0.1),
        particleSize: 0.3,
        particleRate: 140
    },
    "angelic": {
        name: "Angelic",
        tex: "angelic",
        particleColor1: new BABYLON.Color4(1, 0.95, 0.8, 1),
        particleColor2: new BABYLON.Color4(1, 1, 1, 0.4),
        particleColorDead: new BABYLON.Color4(1, 1, 1, 0),
        emissiveColor: new BABYLON.Color3(1, 0.85, 0.5),
        bikePaint: new BABYLON.Color3(1.0, 0.98, 0.95),
        particleSize: 0.24,
        particleRate: 110
    },
    "dark_shadow": {
        name: "Dark Shadow",
        tex: "shadow",
        particleColor1: new BABYLON.Color4(0.1, 0.1, 0.1, 0.8),
        particleColor2: new BABYLON.Color4(0.3, 0.3, 0.3, 0.4),
        particleColorDead: new BABYLON.Color4(0, 0, 0, 0),
        emissiveColor: new BABYLON.Color3(0.2, 0.2, 0.2),
        bikePaint: new BABYLON.Color3(0.02, 0.02, 0.02),
        particleSize: 0.35,
        particleRate: 220
    }
};

// Level Progression Environments Config
const ENVIRONMENTS = [
    {
        name: "City Highways",
        startDistance: 0,
        skyColor: new BABYLON.Color3(0.04, 0.04, 0.08),
        fogColor: new BABYLON.Color3(0.04, 0.04, 0.08),
        fogDensity: 0.010,
        lightColor: new BABYLON.Color3(0.6, 0.7, 0.85),
        ambientColor: new BABYLON.Color3(0.12, 0.12, 0.2),
        lightDir: new BABYLON.Vector3(-0.5, -1.0, -0.5),
        lightIntensity: 0.7,
        roadColor: new BABYLON.Color3(0.1, 0.1, 0.12),
        barrierColor: new BABYLON.Color3(0.25, 0.25, 0.3)
    },
    {
        name: "Sunny Farmland",
        startDistance: 300,
        skyColor: new BABYLON.Color3(0.45, 0.65, 0.9),
        fogColor: new BABYLON.Color3(0.6, 0.75, 0.95),
        fogDensity: 0.004,
        lightColor: new BABYLON.Color3(1.0, 0.95, 0.88),
        ambientColor: new BABYLON.Color3(0.25, 0.28, 0.32),
        lightDir: new BABYLON.Vector3(-0.8, -1.8, -0.8),
        lightIntensity: 1.2,
        roadColor: new BABYLON.Color3(0.13, 0.11, 0.09),
        barrierColor: new BABYLON.Color3(0.3, 0.2, 0.12)
    },
    {
        name: "Mountain Tunnel",
        startDistance: 600,
        skyColor: new BABYLON.Color3(0.005, 0.005, 0.005),
        fogColor: new BABYLON.Color3(0.005, 0.005, 0.005),
        fogDensity: 0.018,
        lightColor: new BABYLON.Color3(0.2, 0.2, 0.22),
        ambientColor: new BABYLON.Color3(0.05, 0.05, 0.05),
        lightDir: new BABYLON.Vector3(0, -1.0, 0),
        lightIntensity: 0.15,
        roadColor: new BABYLON.Color3(0.07, 0.07, 0.07),
        barrierColor: new BABYLON.Color3(0.14, 0.14, 0.14)
    },
    {
        name: "Lake Bridge",
        startDistance: 900,
        skyColor: new BABYLON.Color3(0.3, 0.48, 0.62),
        fogColor: new BABYLON.Color3(0.45, 0.62, 0.72),
        fogDensity: 0.008,
        lightColor: new BABYLON.Color3(0.9, 0.95, 1.0),
        ambientColor: new BABYLON.Color3(0.18, 0.22, 0.32),
        lightDir: new BABYLON.Vector3(0.8, -1.2, 0.6),
        lightIntensity: 1.1,
        roadColor: new BABYLON.Color3(0.11, 0.11, 0.13),
        barrierColor: new BABYLON.Color3(0.2, 0.28, 0.28)
    },
    {
        name: "Evergreen Forest",
        startDistance: 1200,
        skyColor: new BABYLON.Color3(0.12, 0.22, 0.16),
        fogColor: new BABYLON.Color3(0.18, 0.32, 0.22),
        fogDensity: 0.014,
        lightColor: new BABYLON.Color3(0.75, 0.88, 0.72),
        ambientColor: new BABYLON.Color3(0.06, 0.14, 0.08),
        lightDir: new BABYLON.Vector3(-0.7, -1.5, -0.7),
        lightIntensity: 0.95,
        roadColor: new BABYLON.Color3(0.08, 0.09, 0.08),
        barrierColor: new BABYLON.Color3(0.12, 0.18, 0.12)
    },
    {
        name: "Dry Badlands",
        startDistance: 1500,
        skyColor: new BABYLON.Color3(0.36, 0.31, 0.26),
        fogColor: new BABYLON.Color3(0.44, 0.39, 0.33),
        fogDensity: 0.011,
        lightColor: new BABYLON.Color3(0.95, 0.84, 0.72),
        ambientColor: new BABYLON.Color3(0.18, 0.14, 0.11),
        lightDir: new BABYLON.Vector3(-0.5, -2.0, 0.8),
        lightIntensity: 1.0,
        roadColor: new BABYLON.Color3(0.16, 0.13, 0.1),
        barrierColor: new BABYLON.Color3(0.24, 0.19, 0.16)
    },
    {
        name: "Sahara Desert",
        startDistance: 1800,
        skyColor: new BABYLON.Color3(0.68, 0.56, 0.38),
        fogColor: new BABYLON.Color3(0.76, 0.66, 0.48),
        fogDensity: 0.006,
        lightColor: new BABYLON.Color3(1.15, 0.98, 0.72),
        ambientColor: new BABYLON.Color3(0.28, 0.21, 0.14),
        lightDir: new BABYLON.Vector3(-1.0, -1.0, -0.4),
        lightIntensity: 1.35,
        roadColor: new BABYLON.Color3(0.18, 0.15, 0.11),
        barrierColor: new BABYLON.Color3(0.32, 0.26, 0.18)
    },
    {
        name: "Volcanic Abyss",
        startDistance: 2100,
        skyColor: new BABYLON.Color3(0.07, 0.02, 0.01),
        fogColor: new BABYLON.Color3(0.11, 0.03, 0.02),
        fogDensity: 0.025,
        lightColor: new BABYLON.Color3(1.0, 0.32, 0.08),
        ambientColor: new BABYLON.Color3(0.08, 0.03, 0.01),
        lightDir: new BABYLON.Vector3(0.3, -1.0, 0.6),
        lightIntensity: 0.85,
        roadColor: new BABYLON.Color3(0.05, 0.05, 0.05),
        barrierColor: new BABYLON.Color3(0.14, 0.08, 0.08)
    }
];

function getEnvIndexForZ(z) {
    for (let i = ENVIRONMENTS.length - 1; i >= 0; i--) {
        if (z >= ENVIRONMENTS[i].startDistance) {
            return i;
        }
    }
    return 0;
}

// Procedural Dynamic Textures Generator
function createProceduralTexture(type, scene) {
    const size = 512;
    const dynamicTexture = new BABYLON.DynamicTexture("proceduralTex_" + type, size, scene, true);
    const ctx = dynamicTexture.getContext();
    ctx.clearRect(0, 0, size, size);
    
    if (type === "cyberpunk") {
        ctx.fillStyle = "#121214";
        ctx.fillRect(0, 0, size, size);
        ctx.lineWidth = 4;
        ctx.strokeStyle = "#00f0ff";
        for (let i = 0; i < 12; i++) {
            ctx.beginPath();
            let x = Math.random() * size;
            ctx.moveTo(x, 0);
            ctx.lineTo(x, 150);
            ctx.lineTo(x + (Math.random() > 0.5 ? 80 : -80), 250);
            ctx.lineTo(x + (Math.random() > 0.5 ? 80 : -80), size);
            ctx.stroke();
        }
        ctx.strokeStyle = "#ff007f";
        for (let i = 0; i < 12; i++) {
            ctx.beginPath();
            let x = Math.random() * size;
            ctx.moveTo(x, size);
            ctx.lineTo(x, size - 150);
            ctx.lineTo(x + (Math.random() > 0.5 ? 80 : -80), size - 250);
            ctx.lineTo(x + (Math.random() > 0.5 ? 80 : -80), 0);
            ctx.stroke();
        }
    } else if (type === "graffiti") {
        ctx.fillStyle = "#1c1c1e";
        ctx.fillRect(0, 0, size, size);
        for (let i = 0; i < 120; i++) {
            ctx.fillStyle = i % 3 === 0 ? "#ff00ff" : (i % 3 === 1 ? "#00ffff" : "#ffff00");
            ctx.beginPath();
            ctx.arc(Math.random() * size, Math.random() * size, Math.random() * 25 + 3, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.font = "bold 95px Impact, sans-serif";
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#000000";
        ctx.lineWidth = 8;
        ctx.strokeText("MOTO", 120, 180);
        ctx.fillText("MOTO", 120, 180);
        ctx.strokeText("STREET", 80, 340);
        ctx.fillText("STREET", 80, 340);
    } else if (type === "lava") {
        ctx.fillStyle = "#1e0100";
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = "#ff3b00";
        for (let i = 0; i < 35; i++) {
            ctx.beginPath();
            ctx.arc(Math.random() * size, Math.random() * size, Math.random() * 70 + 25, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.fillStyle = "#ffcc00";
        for (let i = 0; i < 25; i++) {
            ctx.beginPath();
            ctx.arc(Math.random() * size, Math.random() * size, Math.random() * 35 + 10, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.strokeStyle = "#080100";
        ctx.lineWidth = 12;
        for (let i = 0; i < 25; i++) {
            ctx.beginPath();
            ctx.moveTo(Math.random() * size, Math.random() * size);
            for (let j = 0; j < 4; j++) {
                ctx.lineTo(Math.random() * size, Math.random() * size);
            }
            ctx.stroke();
        }
    } else if (type === "frost") {
        ctx.fillStyle = "#a8d3e6";
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = "#d8f8ff";
        for (let i = 0; i < 40; i++) {
            ctx.fillRect(Math.random() * size, Math.random() * size, Math.random() * 70 + 20, Math.random() * 70 + 20);
        }
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 4;
        for (let i = 0; i < 30; i++) {
            let cx = Math.random() * size;
            let cy = Math.random() * size;
            let len = Math.random() * 45 + 15;
            for (let j = 0; j < 8; j++) {
                let angle = (j * Math.PI) / 4;
                ctx.beginPath();
                ctx.moveTo(cx, cy);
                ctx.lineTo(cx + Math.cos(angle) * len, cy + Math.sin(angle) * len);
                ctx.stroke();
            }
        }
    } else if (type === "electric") {
        ctx.fillStyle = "#010114";
        ctx.fillRect(0, 0, size, size);
        ctx.strokeStyle = "#00ffff";
        ctx.lineWidth = 3;
        for (let i = 0; i < 18; i++) {
            ctx.beginPath();
            let x = Math.random() * size;
            ctx.moveTo(x, 0);
            for (let y = 30; y <= size; y += 30) {
                x += (Math.random() - 0.5) * 90;
                ctx.lineTo(x, y);
            }
            ctx.stroke();
        }
        ctx.strokeStyle = "#ffff00";
        for (let i = 0; i < 12; i++) {
            ctx.beginPath();
            let x = Math.random() * size;
            ctx.moveTo(x, 0);
            for (let y = 40; y <= size; y += 40) {
                x += (Math.random() - 0.5) * 70;
                ctx.lineTo(x, y);
            }
            ctx.stroke();
        }
    } else if (type === "dragon") {
        ctx.fillStyle = "#4a0101";
        ctx.fillRect(0, 0, size, size);
        const rows = 24;
        const cols = 24;
        const w = size / cols;
        const h = size / rows;
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                let x = c * w + (r % 2 === 0 ? w / 2 : 0);
                let y = r * h;
                ctx.beginPath();
                ctx.arc(x, y, w * 0.75, 0, Math.PI, false);
                ctx.fillStyle = r % 2 === 0 ? "#610202" : "#800404";
                ctx.fill();
                ctx.strokeStyle = "#e6c310";
                ctx.lineWidth = 1;
                ctx.stroke();
            }
        }
    } else if (type === "mech") {
        ctx.fillStyle = "#4c5156";
        ctx.fillRect(0, 0, size, size);
        ctx.strokeStyle = "#1b1d1f";
        ctx.lineWidth = 6;
        for (let i = 0; i <= size; i += 64) {
            ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, size); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(size, i); ctx.stroke();
        }
        ctx.fillStyle = "#cfd2d6";
        for (let x = 32; x < size; x += 64) {
            for (let y = 32; y < size; y += 64) {
                ctx.beginPath(); ctx.arc(x - 20, y - 20, 4, 0, Math.PI * 2); ctx.fill();
                ctx.beginPath(); ctx.arc(x + 20, y - 20, 4, 0, Math.PI * 2); ctx.fill();
            }
        }
    } else if (type === "stripes") {
        ctx.fillStyle = "#e9edf0";
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = "#c9302c";
        ctx.fillRect(0, 100, size, 65);
        ctx.fillStyle = "#31b0d5";
        ctx.fillRect(0, 340, size, 65);
    } else if (type === "space") {
        ctx.fillStyle = "#090116";
        ctx.fillRect(0, 0, size, size);
        const grad = ctx.createRadialGradient(size/2, size/2, 50, size/2, size/2, size/2);
        grad.addColorStop(0, "rgba(220, 80, 220, 0.45)");
        grad.addColorStop(0.5, "rgba(50, 0, 150, 0.25)");
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = "#ffffff";
        for (let i = 0; i < 180; i++) {
            ctx.fillRect(Math.random() * size, Math.random() * size, Math.random() * 3 + 1, Math.random() * 3 + 1);
        }
    } else if (type === "toxic") {
        ctx.fillStyle = "#222224";
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = "#39ff14";
        ctx.font = "bold 180px Arial";
        ctx.fillText("☣", 160, 320);
        ctx.strokeStyle = "#39ff14";
        ctx.lineWidth = 15;
        for (let i = -size; i < size * 2; i += 90) {
            ctx.beginPath();
            ctx.moveTo(i, 0);
            ctx.lineTo(i + size, size);
            ctx.stroke();
        }
    } else if (type === "angelic") {
        ctx.fillStyle = "#f8fdf2";
        ctx.fillRect(0, 0, size, size);
        ctx.strokeStyle = "#d4b34b";
        ctx.lineWidth = 10;
        ctx.strokeRect(30, 30, size - 60, size - 60);
        ctx.lineWidth = 4;
        ctx.strokeRect(50, 50, size - 100, size - 100);
        ctx.beginPath();
        ctx.arc(size/2, size/2, 110, 0, Math.PI * 2);
        ctx.stroke();
    } else if (type === "shadow") {
        ctx.fillStyle = "#121212";
        ctx.fillRect(0, 0, size, size);
        ctx.fillStyle = "#202020";
        for (let i = 0; i < size; i += 32) {
            for (let j = 0; j < size; j += 32) {
                if ((i + j) % 64 === 0) {
                    ctx.fillRect(i, j, 16, 16);
                }
            }
        }
    }
    
    dynamicTexture.update();
    return dynamicTexture;
}

// Particle Texture Helper (soft glow circle)
const createParticleTexture = (scene) => {
    const size = 64;
    const dynamicTexture = new BABYLON.DynamicTexture("particleTex", size, scene, false);
    const ctx = dynamicTexture.getContext();
    ctx.clearRect(0, 0, size, size);
    
    const grad = ctx.createRadialGradient(size/2, size/2, 0, size/2, size/2, size/2);
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.3, "rgba(255, 255, 255, 0.8)");
    grad.addColorStop(0.6, "rgba(255, 255, 255, 0.2)");
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");
    
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    dynamicTexture.update();
    return dynamicTexture;
};

// Road Manager Class (Dynamic level environment spawner)
class RoadManager {
    constructor(scene) {
        this.scene = scene;
        this.segmentLength = 80;
        this.numSegments = 6;
        this.segments = [];
        this.rotatingDecorations = [];
        
        this.initializeMaterials();
        this.initialize();
    }
    
    initializeMaterials() {
        // Base materials reused to prevent resource leakages
        this.asphaltMat = new BABYLON.StandardMaterial("asphaltMat", this.scene);
        this.asphaltMat.diffuseColor = new BABYLON.Color3(0.08, 0.08, 0.1);
        this.asphaltMat.specularColor = new BABYLON.Color3(0.1, 0.1, 0.1);
        this.asphaltMat.maxSimultaneousLights = 8;
        
        this.concreteMat = new BABYLON.StandardMaterial("concreteMat", this.scene);
        this.concreteMat.diffuseColor = new BABYLON.Color3(0.32, 0.32, 0.35);
        this.concreteMat.specularColor = new BABYLON.Color3(0.15, 0.15, 0.15);
        this.concreteMat.maxSimultaneousLights = 8;
        
        this.windowGlowMat = new BABYLON.StandardMaterial("windowGlowMat", this.scene);
        this.windowGlowMat.emissiveColor = new BABYLON.Color3(0.9, 0.85, 0.4);
        this.windowGlowMat.disableLighting = true;
        
        this.woodMat = new BABYLON.StandardMaterial("woodMat", this.scene);
        this.woodMat.diffuseColor = new BABYLON.Color3(0.3, 0.18, 0.1);
        this.woodMat.specularColor = new BABYLON.Color3(0.02, 0.02, 0.02);
        this.woodMat.maxSimultaneousLights = 8;
        
        this.leavesMat = new BABYLON.StandardMaterial("leavesMat", this.scene);
        this.leavesMat.diffuseColor = new BABYLON.Color3(0.12, 0.38, 0.15);
        this.leavesMat.specularColor = new BABYLON.Color3(0.02, 0.02, 0.02);
        this.leavesMat.maxSimultaneousLights = 8;
        
        this.sandMat = new BABYLON.StandardMaterial("sandMat", this.scene);
        this.sandMat.diffuseColor = new BABYLON.Color3(0.72, 0.62, 0.45);
        this.sandMat.specularColor = new BABYLON.Color3(0.02, 0.02, 0.02);
        this.sandMat.maxSimultaneousLights = 8;
        
        this.waterMat = new BABYLON.StandardMaterial("waterMat", this.scene);
        this.waterMat.diffuseColor = new BABYLON.Color3(0.1, 0.35, 0.55);
        this.waterMat.specularColor = new BABYLON.Color3(0.9, 0.9, 0.9);
        this.waterMat.specularPower = 64;
        this.waterMat.maxSimultaneousLights = 8;
        
        this.lavaMat = new BABYLON.StandardMaterial("lavaMat", this.scene);
        this.lavaMat.emissiveColor = new BABYLON.Color3(1.0, 0.28, 0.0);
        this.lavaMat.disableLighting = true;
        
        this.rockMat = new BABYLON.StandardMaterial("rockMat", this.scene);
        this.rockMat.diffuseColor = new BABYLON.Color3(0.18, 0.18, 0.2);
        this.rockMat.specularColor = new BABYLON.Color3(0.05, 0.05, 0.05);
        this.rockMat.maxSimultaneousLights = 8;
        
        // Lane line markers material
        this.lineMaterial = new BABYLON.StandardMaterial("lineMat", this.scene);
        this.lineMaterial.emissiveColor = new BABYLON.Color3(0.9, 0.9, 0.9); // Starts as standard highway white
        this.lineMaterial.disableLighting = true;
        
        // Core barrier styling
        this.barrierMaterial = new BABYLON.StandardMaterial("barrierMat", this.scene);
        this.barrierMaterial.diffuseColor = new BABYLON.Color3(0.16, 0.16, 0.18);
        this.barrierMaterial.specularColor = new BABYLON.Color3(0.2, 0.2, 0.2);
        this.barrierMaterial.maxSimultaneousLights = 8;
    }
    
    initialize() {
        for (let i = 0; i < this.numSegments; i++) {
            this.spawnSegment(i * this.segmentLength);
        }
    }
    
    spawnSegment(z) {
        const root = new BABYLON.TransformNode("road_seg_" + z, this.scene);
        root.position.z = z;
        
        // Main Road Plane
        const roadWidth = 14;
        const ground = BABYLON.MeshBuilder.CreatePlane("ground_" + z, { width: roadWidth, height: this.segmentLength }, this.scene);
        ground.rotation.x = Math.PI / 2;
        ground.material = this.asphaltMat;
        ground.parent = root;
        
        // Lane markers (Left separator X = -2, Right separator X = 2)
        const markerPositions = [-2, 2];
        markerPositions.forEach((xPos) => {
            for (let offset = -this.segmentLength / 2 + 5; offset < this.segmentLength / 2; offset += 15) {
                const stripe = BABYLON.MeshBuilder.CreatePlane("stripe_" + z + "_" + xPos + "_" + offset, { width: 0.18, height: 5 }, this.scene);
                stripe.rotation.x = Math.PI / 2;
                stripe.position.x = xPos;
                stripe.position.y = 0.01; // Avoid Z-fighting
                stripe.position.z = offset;
                stripe.material = this.lineMaterial;
                stripe.parent = root;
            }
        });
        
        // Left & Right Concrete Barriers
        const barrierHeight = 0.9;
        const barrierWidth = 0.5;
        const barrierX = roadWidth / 2 - barrierWidth / 2;
        
        const barrierL = BABYLON.MeshBuilder.CreateBox("barrierL_" + z, { width: barrierWidth, height: barrierHeight, depth: this.segmentLength }, this.scene);
        barrierL.position.x = -barrierX;
        barrierL.position.y = barrierHeight / 2;
        barrierL.material = this.barrierMaterial;
        barrierL.parent = root;
        
        const barrierR = BABYLON.MeshBuilder.CreateBox("barrierR_" + z, { width: barrierWidth, height: barrierHeight, depth: this.segmentLength }, this.scene);
        barrierR.position.x = barrierX;
        barrierR.position.y = barrierHeight / 2;
        barrierR.material = this.barrierMaterial;
        barrierR.parent = root;
        
        // Glowing LED strip along barriers (takes theme highlight color)
        const ledStripL = BABYLON.MeshBuilder.CreateBox("ledStripL_" + z, { width: 0.05, height: 0.1, depth: this.segmentLength }, this.scene);
        ledStripL.position.x = -barrierX + barrierWidth / 2 + 0.03;
        ledStripL.position.y = barrierHeight - 0.15;
        ledStripL.material = this.lineMaterial;
        ledStripL.parent = root;
        
        const ledStripR = BABYLON.MeshBuilder.CreateBox("ledStripR_" + z, { width: 0.05, height: 0.1, depth: this.segmentLength }, this.scene);
        ledStripR.position.x = barrierX - barrierWidth / 2 - 0.03;
        ledStripR.position.y = barrierHeight - 0.15;
        ledStripR.material = this.lineMaterial;
        ledStripR.parent = root;
        
        // Spawn decorations based on Z environment
        this.spawnDecorations(root, z);
        
        this.segments.push(root);
    }
    
    spawnDecorations(segmentNode, z) {
        const decorRoot = new BABYLON.TransformNode("decorations", this.scene);
        decorRoot.parent = segmentNode;
        
        const envIndex = getEnvIndexForZ(z);
        const env = ENVIRONMENTS[envIndex];
        const roadWidth = 14;
        
        if (env.name === "City Highways") {
            // Skyscrapers
            for (let side = -1; side <= 1; side += 2) {
                if (Math.random() > 0.3) {
                    const h = Math.random() * 25 + 15;
                    const w = Math.random() * 5 + 4;
                    const b = BABYLON.MeshBuilder.CreateBox("building", { width: w, height: h, depth: w }, this.scene);
                    b.position.x = side * (roadWidth / 2 + w / 2 + 3);
                    b.position.y = h / 2;
                    b.position.z = (Math.random() - 0.5) * 40;
                    b.material = this.concreteMat;
                    b.parent = decorRoot;
                    
                    // Windows arrays
                    for (let wy = 3; wy < h - 3; wy += 4) {
                        for (let wx = -w/2.5; wx <= w/2.5; wx += 2.0) {
                            const win = BABYLON.MeshBuilder.CreatePlane("window", { width: 0.35, height: 0.65 }, this.scene);
                            win.position.x = b.position.x + (side > 0 ? -w/2 - 0.01 : w/2 + 0.01);
                            win.position.y = wy;
                            win.position.z = b.position.z + wx;
                            win.rotation.y = side > 0 ? -Math.PI/2 : Math.PI/2;
                            win.material = this.windowGlowMat;
                            win.parent = decorRoot;
                        }
                    }
                }
            }
            // Street lamps
            for (let side = -1; side <= 1; side += 2) {
                const lamp = BABYLON.MeshBuilder.CreateCylinder("pole", { height: 4.5, diameter: 0.08 }, this.scene);
                lamp.position.x = side * (roadWidth / 2 - 0.5);
                lamp.position.y = 2.25;
                lamp.position.z = 0;
                lamp.material = this.concreteMat;
                lamp.parent = decorRoot;
                
                const bulb = BABYLON.MeshBuilder.CreateSphere("bulb", { diameter: 0.35 }, this.scene);
                bulb.position.x = side * (roadWidth / 2 - 0.5);
                bulb.position.y = 4.5;
                bulb.position.z = 0;
                bulb.material = this.windowGlowMat;
                bulb.parent = decorRoot;
            }
        } else if (env.name === "Sunny Farmland") {
            // Fences
            const fencePositions = [-roadWidth/2 - 0.5, roadWidth/2 + 0.5];
            fencePositions.forEach(x => {
                for (let offset = -this.segmentLength/2; offset <= this.segmentLength/2; offset += 10) {
                    const post = BABYLON.MeshBuilder.CreateCylinder("post", { height: 1.2, diameter: 0.15 }, this.scene);
                    post.position.x = x;
                    post.position.y = 0.6;
                    post.position.z = offset;
                    post.material = this.woodMat;
                    post.parent = decorRoot;
                }
                const board1 = BABYLON.MeshBuilder.CreateBox("board1", { width: 0.06, height: 0.12, depth: this.segmentLength }, this.scene);
                board1.position.x = x;
                board1.position.y = 0.9;
                board1.material = this.woodMat;
                board1.parent = decorRoot;
                
                const board2 = board1.clone("board2");
                board2.position.y = 0.4;
                board2.parent = decorRoot;
            });
            
            // Rotating Windmill
            for (let side = -1; side <= 1; side += 2) {
                if (Math.random() > 0.4) {
                    const base = BABYLON.MeshBuilder.CreateCylinder("millBase", { height: 9, diameterTop: 0.5, diameterBottom: 2 }, this.scene);
                    base.position.x = side * (roadWidth/2 + 7);
                    base.position.y = 4.5;
                    base.position.z = (Math.random() - 0.5) * 30;
                    base.material = this.woodMat;
                    base.parent = decorRoot;
                    
                    const head = BABYLON.MeshBuilder.CreateSphere("millHead", { diameter: 1.2 }, this.scene);
                    head.position.x = base.position.x;
                    head.position.y = 9;
                    head.position.z = base.position.z;
                    head.material = this.concreteMat;
                    head.parent = decorRoot;
                    
                    const blades = new BABYLON.TransformNode("blades", this.scene);
                    blades.position.x = head.position.x + (side > 0 ? -0.7 : 0.7);
                    blades.position.y = head.position.y;
                    blades.position.z = head.position.z;
                    blades.rotation.x = Math.PI / 2;
                    blades.parent = decorRoot;
                    
                    for (let r = 0; r < 4; r++) {
                        const blade = BABYLON.MeshBuilder.CreateBox("blade_" + r, { width: 0.1, height: 4.5, depth: 0.3 }, this.scene);
                        blade.rotation.y = (r * Math.PI) / 2;
                        blade.position.y = 2.25;
                        blade.material = this.concreteMat;
                        blade.parent = blades;
                    }
                    
                    this.rotatingDecorations.push({ mesh: blades, speed: (side > 0 ? 1.2 : -1.2) * (Math.random() * 0.8 + 0.6) });
                }
            }
        } else if (env.name === "Mountain Tunnel") {
            // Solid concrete walls and ceiling
            const wallL = BABYLON.MeshBuilder.CreateBox("tunnelWallL", { width: 1.2, height: 6, depth: this.segmentLength }, this.scene);
            wallL.position.x = -roadWidth/2 - 0.6;
            wallL.position.y = 3;
            wallL.material = this.concreteMat;
            wallL.parent = decorRoot;
            
            const wallR = wallL.clone("tunnelWallR");
            wallR.position.x = roadWidth/2 + 0.6;
            wallR.parent = decorRoot;
            
            const roof = BABYLON.MeshBuilder.CreateBox("tunnelRoof", { width: roadWidth + 2.4, height: 1.2, depth: this.segmentLength }, this.scene);
            roof.position.y = 6.6;
            roof.material = this.concreteMat;
            roof.parent = decorRoot;
            
            // Ceiling glowing halogen tunnel lamps
            for (let offset = -this.segmentLength/2 + 10; offset < this.segmentLength/2; offset += 20) {
                const tLight = BABYLON.MeshBuilder.CreateBox("tLight", { width: 1.8, height: 0.2, depth: 3.5 }, this.scene);
                tLight.position.y = 6;
                tLight.position.z = offset;
                tLight.material = this.windowGlowMat;
                tLight.parent = decorRoot;
                
                // Add a PointLight inside the tunnel at each lamp
                const pLight = new BABYLON.PointLight("tunnelPL_" + z + "_" + offset, new BABYLON.Vector3(0, 5.2, offset), this.scene);
                pLight.intensity = 1.4;
                pLight.range = 35.0;
                pLight.diffuse = new BABYLON.Color3(1.0, 0.9, 0.75); // warm bulb glow
                pLight.parent = decorRoot;
            }
        } else if (env.name === "Lake Bridge") {
            // Water planes
            const waterL = BABYLON.MeshBuilder.CreatePlane("waterL", { width: 80, height: this.segmentLength }, this.scene);
            waterL.rotation.x = Math.PI / 2;
            waterL.position.x = -roadWidth/2 - 40;
            waterL.position.y = -0.5;
            waterL.material = this.waterMat;
            waterL.parent = decorRoot;
            
            const waterR = waterL.clone("waterR");
            waterR.position.x = roadWidth/2 + 40;
            waterR.parent = decorRoot;
            
            // Bridge railings
            const railL = BABYLON.MeshBuilder.CreateBox("railL", { width: 0.15, height: 1.2, depth: this.segmentLength }, this.scene);
            railL.position.x = -roadWidth/2 + 0.25;
            railL.position.y = 0.6;
            railL.material = this.concreteMat;
            railL.parent = decorRoot;
            
            const railR = railL.clone("railR");
            railR.position.x = roadWidth/2 - 0.25;
            railR.parent = decorRoot;
            
            // Columns
            const colL = BABYLON.MeshBuilder.CreateCylinder("colL", { height: 20, diameter: 2.5 }, this.scene);
            colL.position.x = -roadWidth/3;
            colL.position.y = -10;
            colL.position.z = 0;
            colL.material = this.concreteMat;
            colL.parent = decorRoot;
            
            const colR = colL.clone("colR");
            colR.position.x = roadWidth/3;
            colR.parent = decorRoot;
        } else if (env.name === "Evergreen Forest") {
            // Pine Trees
            for (let side = -1; side <= 1; side += 2) {
                for (let i = 0; i < 4; i++) {
                    if (Math.random() > 0.2) {
                        const treeZ = (Math.random() - 0.5) * (this.segmentLength - 10);
                        const treeX = side * (roadWidth/2 + 2.5 + Math.random() * 7);
                        
                        const trunk = BABYLON.MeshBuilder.CreateCylinder("trunk", { height: 1.8, diameter: 0.35 }, this.scene);
                        trunk.position.x = treeX;
                        trunk.position.y = 0.9;
                        trunk.position.z = treeZ;
                        trunk.material = this.woodMat;
                        trunk.parent = decorRoot;
                        
                        const foliage = BABYLON.MeshBuilder.CreateCylinder("foliage", { height: 4.5, diameterBottom: 2.8, diameterTop: 0 }, this.scene);
                        foliage.position.x = treeX;
                        foliage.position.y = 4.0;
                        foliage.position.z = treeZ;
                        foliage.material = this.leavesMat;
                        foliage.parent = decorRoot;
                    }
                }
            }
        } else if (env.name === "Dry Badlands") {
            // Dead trees and grey rocks
            for (let side = -1; side <= 1; side += 2) {
                for (let i = 0; i < 2; i++) {
                    if (Math.random() > 0.4) {
                        const treeX = side * (roadWidth/2 + 3 + Math.random() * 6);
                        const treeZ = (Math.random() - 0.5) * 30;
                        
                        const trunk = BABYLON.MeshBuilder.CreateCylinder("deadTrunk", { height: 4.0, diameterTop: 0.1, diameterBottom: 0.45 }, this.scene);
                        trunk.position.x = treeX;
                        trunk.position.y = 2.0;
                        trunk.position.z = treeZ;
                        trunk.material = this.woodMat;
                        trunk.parent = decorRoot;
                        
                        const branch = BABYLON.MeshBuilder.CreateCylinder("branch", { height: 1.8, diameterTop: 0.05, diameterBottom: 0.15 }, this.scene);
                        branch.position.x = treeX + (side > 0 ? -0.5 : 0.5);
                        branch.position.y = 3.2;
                        branch.position.z = treeZ;
                        branch.rotation.z = side > 0 ? -Math.PI / 4 : Math.PI / 4;
                        branch.material = this.woodMat;
                        branch.parent = decorRoot;
                    }
                    if (Math.random() > 0.5) {
                        const rx = side * (roadWidth/2 + 2 + Math.random() * 4);
                        const rz = (Math.random() - 0.5) * 30;
                        const rock = BABYLON.MeshBuilder.CreateBox("rock", { width: 1.5, height: 0.8, depth: 1.8 }, this.scene);
                        rock.position.x = rx;
                        rock.position.y = 0.4;
                        rock.position.z = rz;
                        rock.material = this.rockMat;
                        rock.parent = decorRoot;
                    }
                }
            }
        } else if (env.name === "Sahara Desert") {
            // Dunes & Cacti
            for (let side = -1; side <= 1; side += 2) {
                // Cactus
                if (Math.random() > 0.4) {
                    const cX = side * (roadWidth/2 + 4 + Math.random() * 6);
                    const cZ = (Math.random() - 0.5) * 30;
                    
                    const trunk = BABYLON.MeshBuilder.CreateCylinder("cactusTrunk", { height: 3.2, diameter: 0.5 }, this.scene);
                    trunk.position.x = cX;
                    trunk.position.y = 1.6;
                    trunk.position.z = cZ;
                    trunk.material = this.leavesMat;
                    trunk.parent = decorRoot;
                    
                    const arm = BABYLON.MeshBuilder.CreateCylinder("cactusArm", { height: 1.5, diameter: 0.38 }, this.scene);
                    arm.position.x = cX + (side > 0 ? -0.6 : 0.6);
                    arm.position.y = 2.2;
                    arm.position.z = cZ;
                    arm.rotation.z = side > 0 ? -Math.PI / 2 : Math.PI / 2;
                    arm.material = this.leavesMat;
                    arm.parent = decorRoot;
                }
                // Sand humps
                if (Math.random() > 0.5) {
                    const sx = side * (roadWidth/2 + 5);
                    const sz = (Math.random() - 0.5) * 20;
                    const dune = BABYLON.MeshBuilder.CreateSphere("dune", { diameterX: 10, diameterY: 2.5, diameterZ: 15 }, this.scene);
                    dune.position.x = sx;
                    dune.position.y = 0;
                    dune.position.z = sz;
                    dune.material = this.sandMat;
                    dune.parent = decorRoot;
                }
            }
        } else if (env.name === "Volcanic Abyss") {
            // Lava fields
            const lavaL = BABYLON.MeshBuilder.CreatePlane("lavaL", { width: 50, height: this.segmentLength }, this.scene);
            lavaL.rotation.x = Math.PI / 2;
            lavaL.position.x = -roadWidth/2 - 25;
            lavaL.position.y = -0.45;
            lavaL.material = this.lavaMat;
            lavaL.parent = decorRoot;
            
            const lavaR = lavaL.clone("lavaR");
            lavaR.position.x = roadWidth/2 + 25;
            lavaR.parent = decorRoot;
            
            // Volcanic rock pillars
            for (let side = -1; side <= 1; side += 2) {
                if (Math.random() > 0.3) {
                    const rH = Math.random() * 10 + 5;
                    const rW = Math.random() * 2.5 + 2.0;
                    const pillar = BABYLON.MeshBuilder.CreateBox("obsPillar", { width: rW, height: rH, depth: rW }, this.scene);
                    pillar.position.x = side * (roadWidth/2 + rW/2 + 2.5);
                    pillar.position.y = rH / 2;
                    pillar.position.z = (Math.random() - 0.5) * 30;
                    pillar.material = this.rockMat;
                    pillar.parent = decorRoot;
                }
            }
        }
    }
    
    update(playerZ, deltaTime) {
        // Recycle segments that are behind the bike
        while (this.segments[0] && this.segments[0].position.z < playerZ - this.segmentLength) {
            const oldest = this.segments.shift();
            const lastSegment = this.segments[this.segments.length - 1];
            const nextZ = lastSegment.position.z + this.segmentLength;
            oldest.position.z = nextZ;
            
            // Dispose old segment decorations
            const oldDecor = oldest.getChildren().find(child => child.name === "decorations");
            if (oldDecor) {
                oldDecor.dispose();
            }
            
            // Spawn new decorations for the new Z level environment
            this.spawnDecorations(oldest, nextZ);
            
            this.segments.push(oldest);
        }
        
        // Spin windmills
        this.rotatingDecorations = this.rotatingDecorations.filter(decor => {
            if (decor.mesh && !decor.mesh.isDisposed()) {
                decor.mesh.rotation.y += decor.speed * deltaTime;
                return true;
            }
            return false;
        });
    }
    
    updateColors(color) {
        this.lineMaterial.emissiveColor = color;
    }
    
    dispose() {
        this.segments.forEach(seg => seg.dispose());
        this.segments = [];
        this.rotatingDecorations = [];
    }
}

// Obstacle / Traffic Class (Realistic Models)
class Obstacle {
    constructor(scene, zPos, lane, type) {
        this.scene = scene;
        this.zPos = zPos;
        this.lane = lane; // 0, 1, 2
        this.type = type; // "car", "truck", "bus"
        this.speed = Math.random() * 8.0 + 8.0; // speed moving toward bike
        
        this.xPos = (lane - 1) * laneWidth;
        this.mesh = this.buildMesh();
        this.mesh.position.x = this.xPos;
        this.mesh.position.y = 0; // buildMesh sets appropriate ground alignment
        this.mesh.position.z = zPos;
    }
    
    buildMesh() {
        const root = new BABYLON.TransformNode("obstacle_" + this.type + "_" + Date.now(), this.scene);
        
        let width = 2.2;
        let height = 1.3;
        let length = 4.8;
        
        // Shared Wheel design details
        const wheelMat = new BABYLON.StandardMaterial("obsWheelMat", this.scene);
        wheelMat.diffuseColor = new BABYLON.Color3(0.08, 0.08, 0.08);
        wheelMat.specularColor = new BABYLON.Color3(0.1, 0.1, 0.1);
        wheelMat.maxSimultaneousLights = 8;
        
        const rimMat = new BABYLON.StandardMaterial("obsRimMat", this.scene);
        rimMat.diffuseColor = new BABYLON.Color3(0.6, 0.6, 0.6);
        rimMat.specularColor = new BABYLON.Color3(0.8, 0.8, 0.8);
        rimMat.maxSimultaneousLights = 8;
        
        const glassMat = new BABYLON.StandardMaterial("obsGlassMat", this.scene);
        glassMat.diffuseColor = new BABYLON.Color3(0.1, 0.1, 0.15);
        glassMat.alpha = 1.0;
        glassMat.maxSimultaneousLights = 8;
        
        const lightMat = new BABYLON.StandardMaterial("obsLightMat", this.scene);
        lightMat.emissiveColor = new BABYLON.Color3(1, 1, 0.85);
        lightMat.disableLighting = true;
        
        const tailLightMat = new BABYLON.StandardMaterial("obsTailLightMat", this.scene);
        tailLightMat.emissiveColor = new BABYLON.Color3(0.9, 0.05, 0.05);
        tailLightMat.disableLighting = true;
        
        if (this.type === "car") {
            // Realistic Sporty Sedan
            width = 2.2;
            height = 1.3;
            length = 4.6;
            
            const carColors = [
                new BABYLON.Color3(0.7, 0.1, 0.1), // metallic red
                new BABYLON.Color3(0.1, 0.3, 0.6), // metallic blue
                new BABYLON.Color3(0.8, 0.8, 0.8), // silver
                new BABYLON.Color3(0.1, 0.1, 0.12) // charcoal black
            ];
            const bodyColor = carColors[Math.floor(Math.random() * carColors.length)];
            
            const bodyMat = new BABYLON.StandardMaterial("carBodyMat", this.scene);
            bodyMat.diffuseColor = bodyColor;
            bodyMat.specularColor = new BABYLON.Color3(0.6, 0.6, 0.6);
            bodyMat.maxSimultaneousLights = 8;
            
            // Lower chassis box
            const chassis = BABYLON.MeshBuilder.CreateBox("body", { width: width, height: height * 0.5, depth: length }, this.scene);
            chassis.position.y = height * 0.35;
            chassis.material = bodyMat;
            chassis.parent = root;
            
            // Cabin top
            const cabin = BABYLON.MeshBuilder.CreateBox("cabin", { width: width * 0.9, height: height * 0.45, depth: length * 0.55 }, this.scene);
            cabin.position.y = height * 0.75;
            cabin.position.z = -length * 0.08;
            cabin.material = bodyMat;
            cabin.parent = root;
            
            // Sloped Windshield
            const wind = BABYLON.MeshBuilder.CreateBox("windshield", { width: width * 0.88, height: height * 0.45, depth: 0.1 }, this.scene);
            wind.position.y = height * 0.75;
            wind.position.z = length * 0.22;
            wind.rotation.x = -Math.PI / 4;
            wind.material = glassMat;
            wind.parent = root;
            
            // Sloped Rear Glass
            const rearGlass = BABYLON.MeshBuilder.CreateBox("rearGlass", { width: width * 0.88, height: height * 0.45, depth: 0.1 }, this.scene);
            rearGlass.position.y = height * 0.75;
            rearGlass.position.z = -length * 0.38;
            rearGlass.rotation.x = Math.PI / 4;
            rearGlass.material = glassMat;
            rearGlass.parent = root;
            
            // Wheels
            const wheelOffsets = [
                { x: -width/2, z: -length*0.28 }, { x: width/2, z: -length*0.28 },
                { x: -width/2, z: length*0.28 }, { x: width/2, z: length*0.28 }
            ];
            wheelOffsets.forEach((pos, idx) => {
                const wheel = BABYLON.MeshBuilder.CreateCylinder("wheel_" + idx, { diameter: 0.75, height: 0.3 }, this.scene);
                wheel.rotation.z = Math.PI / 2;
                wheel.position.x = pos.x;
                wheel.position.y = 0.375;
                wheel.position.z = pos.z;
                wheel.material = wheelMat;
                wheel.parent = root;
                
                // Silver hubcap rim
                const rim = BABYLON.MeshBuilder.CreateCylinder("rim_" + idx, { diameter: 0.48, height: 0.32 }, this.scene);
                rim.rotation.z = Math.PI / 2;
                rim.position.x = pos.x;
                rim.position.y = 0.375;
                rim.position.z = pos.z;
                rim.material = rimMat;
                rim.parent = root;
            });
            
            // Headlights
            const hlL = BABYLON.MeshBuilder.CreateBox("hlL", { width: 0.25, height: 0.15, depth: 0.1 }, this.scene);
            hlL.position.x = -width / 2.7;
            hlL.position.y = height * 0.4;
            hlL.position.z = -length / 2 - 0.01;
            hlL.material = lightMat;
            hlL.parent = root;
            
            const hlR = hlL.clone("hlR");
            hlR.position.x = width / 2.7;
            hlR.parent = root;
            
            // Taillights
            const tlL = BABYLON.MeshBuilder.CreateBox("tlL", { width: 0.25, height: 0.15, depth: 0.1 }, this.scene);
            tlL.position.x = -width / 2.7;
            tlL.position.y = height * 0.4;
            tlL.position.z = length / 2 + 0.01;
            tlL.material = tailLightMat;
            tlL.parent = root;
            
            const tlR = tlL.clone("tlR");
            tlR.position.x = width / 2.7;
            tlR.parent = root;
            
        } else if (this.type === "truck") {
            // Realistic Commercial Semi-Truck
            width = 2.6;
            height = 3.3;
            length = 9.5;
            
            const cabMat = new BABYLON.StandardMaterial("cabMat", this.scene);
            cabMat.diffuseColor = new BABYLON.Color3(0.2, 0.4, 0.4); // Dark Teal Cab
            cabMat.maxSimultaneousLights = 8;
            
            const trailerMat = new BABYLON.StandardMaterial("trailerMat", this.scene);
            trailerMat.diffuseColor = new BABYLON.Color3(0.75, 0.75, 0.78); // Metallic Aluminum Trailer
            trailerMat.specularColor = new BABYLON.Color3(0.6, 0.6, 0.6);
            trailerMat.maxSimultaneousLights = 8;
            
            // Front Nose Engine bonnet
            const bonnet = BABYLON.MeshBuilder.CreateBox("body", { width: width * 0.9, height: height * 0.35, depth: length * 0.2 }, this.scene);
            bonnet.position.x = 0;
            bonnet.position.y = height * 0.22;
            bonnet.position.z = length * 0.38;
            bonnet.material = cabMat;
            bonnet.parent = root;
            
            // Cabin Box
            const cabin = BABYLON.MeshBuilder.CreateBox("cabin", { width: width * 0.9, height: height * 0.65, depth: length * 0.18 }, this.scene);
            cabin.position.y = height * 0.42;
            cabin.position.z = length * 0.22;
            cabin.material = cabMat;
            cabin.parent = root;
            
            // Front windshield
            const wind = BABYLON.MeshBuilder.CreateBox("wind", { width: width * 0.85, height: height * 0.25, depth: 0.1 }, this.scene);
            wind.position.y = height * 0.58;
            wind.position.z = length * 0.30;
            wind.rotation.x = -Math.PI / 15;
            wind.material = glassMat;
            wind.parent = root;
            
            // Large Cargo Trailer behind Cab
            const cargo = BABYLON.MeshBuilder.CreateBox("cargo", { width: width, height: height * 0.8, depth: length * 0.65 }, this.scene);
            cargo.position.y = height * 0.5;
            cargo.position.z = -length * 0.16;
            cargo.material = trailerMat;
            cargo.parent = root;
            
            // Chrome Exhaust Stack pipe
            const exhaust = BABYLON.MeshBuilder.CreateCylinder("exhaustStack", { height: height * 1.1, diameter: 0.12 }, this.scene);
            exhaust.position.x = width * 0.42;
            exhaust.position.y = height * 0.55;
            exhaust.position.z = length * 0.11;
            exhaust.material = rimMat;
            exhaust.parent = root;
            
            // Wheels (6 wheels: 2 front cab, 4 rear cargo)
            const wheelOffsets = [
                { x: -width/2, z: length*0.35, size: 0.95 }, { x: width/2, z: length*0.35, size: 0.95 },
                { x: -width/2, z: -length*0.25, size: 0.95 }, { x: width/2, z: -length*0.25, size: 0.95 },
                { x: -width/2, z: -length*0.42, size: 0.95 }, { x: width/2, z: -length*0.42, size: 0.95 }
            ];
            wheelOffsets.forEach((pos, idx) => {
                const wheel = BABYLON.MeshBuilder.CreateCylinder("wheel_" + idx, { diameter: pos.size, height: 0.35 }, this.scene);
                wheel.rotation.z = Math.PI / 2;
                wheel.position.x = pos.x;
                wheel.position.y = pos.size / 2;
                wheel.position.z = pos.z;
                wheel.material = wheelMat;
                wheel.parent = root;
                
                const rim = BABYLON.MeshBuilder.CreateCylinder("rim_" + idx, { diameter: pos.size * 0.6, height: 0.38 }, this.scene);
                rim.rotation.z = Math.PI / 2;
                rim.position.x = pos.x;
                rim.position.y = pos.size / 2;
                rim.position.z = pos.z;
                rim.material = rimMat;
                rim.parent = root;
            });
            
            // Headlights
            const hlL = BABYLON.MeshBuilder.CreateBox("hlL", { width: 0.3, height: 0.18, depth: 0.1 }, this.scene);
            hlL.position.x = -width / 2.4;
            hlL.position.y = height * 0.12;
            hlL.position.z = length / 2 - 0.01;
            hlL.material = lightMat;
            hlL.parent = root;
            
            const hlR = hlL.clone("hlR");
            hlR.position.x = width / 2.4;
            hlR.parent = root;
            
            // Taillights
            const tlL = BABYLON.MeshBuilder.CreateBox("tlL", { width: 0.3, height: 0.18, depth: 0.1 }, this.scene);
            tlL.position.x = -width / 2.4;
            tlL.position.y = height * 0.15;
            tlL.position.z = -length / 2 + 0.1;
            tlL.material = tailLightMat;
            tlL.parent = root;
            
            const tlR = tlL.clone("tlR");
            tlR.position.x = width / 2.4;
            tlR.parent = root;
            
        } else if (this.type === "bus") {
            // Realistic Long Transit Bus
            width = 2.6;
            height = 2.6;
            length = 11.5;
            
            const busMat = new BABYLON.StandardMaterial("busMat", this.scene);
            busMat.diffuseColor = new BABYLON.Color3(0.85, 0.45, 0.05); // City Transit Orange/Yellow
            busMat.specularColor = new BABYLON.Color3(0.4, 0.4, 0.4);
            busMat.maxSimultaneousLights = 8;
            
            // Main Bus body frame
            const frame = BABYLON.MeshBuilder.CreateBox("body", { width: width, height: height * 0.8, depth: length }, this.scene);
            frame.position.y = height * 0.45;
            frame.material = busMat;
            frame.parent = root;
            
            // Window Panes cutouts (long black glass strips on sides)
            const sideWindowL = BABYLON.MeshBuilder.CreateBox("sideWindowL", { width: 0.05, height: height * 0.3, depth: length * 0.9 }, this.scene);
            sideWindowL.position.x = -width/2 - 0.01;
            sideWindowL.position.y = height * 0.58;
            sideWindowL.material = glassMat;
            sideWindowL.parent = root;
            
            const sideWindowR = sideWindowL.clone("sideWindowR");
            sideWindowR.position.x = width/2 + 0.01;
            sideWindowR.parent = root;
            
            // Windshield Front
            const wind = BABYLON.MeshBuilder.CreateBox("wind", { width: width * 0.95, height: height * 0.4, depth: 0.1 }, this.scene);
            wind.position.y = height * 0.58;
            wind.position.z = -length/2 - 0.01;
            wind.material = glassMat;
            wind.parent = root;
            
            // Wheels (6 wheels)
            const wheelOffsets = [
                { x: -width/2, z: -length*0.35, size: 0.85 }, { x: width/2, z: -length*0.35, size: 0.85 },
                { x: -width/2, z: length*0.15, size: 0.85 }, { x: width/2, z: length*0.15, size: 0.85 },
                { x: -width/2, z: length*0.32, size: 0.85 }, { x: width/2, z: length*0.32, size: 0.85 }
            ];
            wheelOffsets.forEach((pos, idx) => {
                const wheel = BABYLON.MeshBuilder.CreateCylinder("wheel_" + idx, { diameter: pos.size, height: 0.35 }, this.scene);
                wheel.rotation.z = Math.PI / 2;
                wheel.position.x = pos.x;
                wheel.position.y = pos.size / 2;
                wheel.position.z = pos.z;
                wheel.material = wheelMat;
                wheel.parent = root;
                
                const rim = BABYLON.MeshBuilder.CreateCylinder("rim_" + idx, { diameter: pos.size * 0.55, height: 0.38 }, this.scene);
                rim.rotation.z = Math.PI / 2;
                rim.position.x = pos.x;
                rim.position.y = pos.size / 2;
                rim.position.z = pos.z;
                rim.material = rimMat;
                rim.parent = root;
            });
            
            // Headlights
            const hlL = BABYLON.MeshBuilder.CreateBox("hlL", { width: 0.35, height: 0.16, depth: 0.1 }, this.scene);
            hlL.position.x = -width / 2.5;
            hlL.position.y = height * 0.2;
            hlL.position.z = -length / 2 - 0.01;
            hlL.material = lightMat;
            hlL.parent = root;
            
            const hlR = hlL.clone("hlR");
            hlR.position.x = width / 2.5;
            hlR.parent = root;
            
            // Taillights
            const tlL = BABYLON.MeshBuilder.CreateBox("tlL", { width: 0.25, height: 0.16, depth: 0.1 }, this.scene);
            tlL.position.x = -width / 2.5;
            tlL.position.y = height * 0.25;
            tlL.position.z = length / 2 + 0.01;
            tlL.material = tailLightMat;
            tlL.parent = root;
            
            const tlR = tlL.clone("tlR");
            tlR.position.x = width / 2.5;
            tlR.parent = root;
        }
        
        this.width = width;
        this.height = height;
        this.length = length;
        
        // Force opaque rendering above terrain/road z-order
        root.getChildMeshes().forEach(mesh => {
            mesh.renderingGroupId = 2;
        });
        
        return root;
    }
    
    update(deltaTime, playerSpeed) {
        // Obstacles move backwards relative to the player
        const speedZ = (this.speed + playerSpeed) * deltaTime;
        this.mesh.position.z -= speedZ;
    }
    
    dispose() {
        this.mesh.dispose(false, true);
    }
}

// Obstacle Spawner Manager
class ObstacleManager {
    constructor(scene) {
        this.scene = scene;
        this.obstacles = [];
        this.spawnTimer = 0.0;
        this.spawnInterval = 2.0; // spawn every 2 seconds initially
        this.lastSpawnLane = -1;
    }
    
    update(deltaTime, playerZ, playerSpeed) {
        // Update existing obstacles
        for (let i = this.obstacles.length - 1; i >= 0; i--) {
            const obs = this.obstacles[i];
            obs.update(deltaTime, playerSpeed);
            
            // Dispose obstacles that went behind player
            if (obs.mesh.position.z < playerZ - 20) {
                obs.dispose();
                this.obstacles.splice(i, 1);
            }
        }
        
        if (gameState !== STATE_PLAY) return;
        
        // Decrease spawn interval gradually to increase difficulty
        const progress = Math.min(score / 2000.0, 1.0);
        this.spawnInterval = 2.2 - progress * 1.3; // ranges from 2.2s down to 0.9s
        
        // Spawn Obstacles
        this.spawnTimer += deltaTime;
        if (this.spawnTimer >= this.spawnInterval) {
            this.spawnTimer = 0;
            this.spawnObstacle(playerZ);
        }
    }
    
    spawnObstacle(playerZ) {
        let lane = Math.floor(Math.random() * 3);
        if (lane === this.lastSpawnLane) {
            lane = (lane + 1) % 3;
        }
        this.lastSpawnLane = lane;
        
        // Determine vehicle type
        const typeRand = Math.random();
        let type = "car";
        if (typeRand > 0.8) {
            type = "bus";
        } else if (typeRand > 0.5) {
            type = "truck";
        }
        
        const spawnDist = 180.0 + Math.random() * 40.0;
        const spawnZ = playerZ + spawnDist;
        
        const obs = new Obstacle(this.scene, spawnZ, lane, type);
        this.obstacles.push(obs);
    }
    
    checkCollisions(playerCollider) {
        playerCollider.computeWorldMatrix(true);
        for (let i = 0; i < this.obstacles.length; i++) {
            const obs = this.obstacles[i];
            
            obs.mesh.computeWorldMatrix(true);
            const distZ = Math.abs(obs.mesh.position.z - playerCollider.position.z);
            if (distZ < (obs.length / 2 + 2.0)) {
                const childMeshes = obs.mesh.getChildMeshes();
                for (let j = 0; j < childMeshes.length; j++) {
                    const child = childMeshes[j];
                    child.computeWorldMatrix(true);
                    if (playerCollider.intersectsMesh(child, false)) {
                        return true;
                    }
                }
            }
        }
        return false;
    }
    
    disposeAll() {
        this.obstacles.forEach(obs => obs.dispose());
        this.obstacles = [];
    }
}

// Player Bike Mesh Assembling (Realistic Sports Bike Model)
function createPlayerBike(scene) {
    const root = new BABYLON.TransformNode("playerBikeRoot", scene);
    
    // Core Paint Material (styled dynamically by themes)
    const paintMat = new BABYLON.StandardMaterial("bikePaintMat", scene);
    paintMat.specularColor = new BABYLON.Color3(0.8, 0.8, 0.8);
    paintMat.specularPower = 32;
    paintMat.maxSimultaneousLights = 8;
    
    // Dark chassis frame material
    const frameMat = new BABYLON.StandardMaterial("bikeFrameMat", scene);
    frameMat.diffuseColor = new BABYLON.Color3(0.1, 0.1, 0.12);
    frameMat.specularColor = new BABYLON.Color3(0.2, 0.2, 0.2);
    frameMat.maxSimultaneousLights = 8;
    
    // Chrome/Steel components
    const chromeMat = new BABYLON.StandardMaterial("bikeChromeMat", scene);
    chromeMat.diffuseColor = new BABYLON.Color3(0.6, 0.65, 0.7);
    chromeMat.specularColor = new BABYLON.Color3(0.95, 0.95, 1.0);
    chromeMat.specularPower = 64;
    chromeMat.maxSimultaneousLights = 8;
    
    // Windshield material (dark opaque smoke acrylic)
    const windshieldMat = new BABYLON.StandardMaterial("bikeWindshieldMat", scene);
    windshieldMat.diffuseColor = new BABYLON.Color3(0.08, 0.08, 0.1);
    windshieldMat.alpha = 1.0;
    windshieldMat.maxSimultaneousLights = 8;
    windshieldMat.transparencyMode = BABYLON.Material.MATERIAL_ALPHABLEND;
    
    // Glowing parts
    const glowMat = new BABYLON.StandardMaterial("bikeGlowMat", scene);
    glowMat.disableLighting = true;
    
    // Main realistic aerodynamic fairing (Chassis)
    const fairing = BABYLON.MeshBuilder.CreateBox("chassis", { width: 0.52, height: 0.65, depth: 1.5 }, scene);
    fairing.position.y = 0.65;
    fairing.material = paintMat;
    fairing.parent = root;
    
    // Tank cover (sloped box on top)
    const tank = BABYLON.MeshBuilder.CreateBox("tank", { width: 0.48, height: 0.25, depth: 0.6 }, scene);
    tank.position.y = 1.0;
    tank.position.z = 0.15;
    tank.material = paintMat;
    tank.parent = root;
    
    // Subframe tail seat support
    const tailFrame = BABYLON.MeshBuilder.CreateBox("tailFrame", { width: 0.35, height: 0.2, depth: 0.75 }, scene);
    tailFrame.position.y = 0.85;
    tailFrame.position.z = -0.55;
    tailFrame.rotation.x = -Math.PI / 15;
    tailFrame.material = paintMat;
    tailFrame.parent = root;
    
    // Sloped leather seats (Driver + Passenger)
    const seatMat = new BABYLON.StandardMaterial("bikeSeatMat", scene);
    seatMat.diffuseColor = new BABYLON.Color3(0.12, 0.12, 0.12);
    seatMat.specularColor = new BABYLON.Color3(0.05, 0.05, 0.05);
    seatMat.maxSimultaneousLights = 8;
    
    const seatDriver = BABYLON.MeshBuilder.CreateBox("seatD", { width: 0.34, height: 0.08, depth: 0.45 }, scene);
    seatDriver.position.y = 0.96;
    seatDriver.position.z = -0.22;
    seatDriver.rotation.x = -Math.PI / 18;
    seatDriver.material = seatMat;
    seatDriver.parent = root;
    
    const seatPillion = BABYLON.MeshBuilder.CreateBox("seatP", { width: 0.28, height: 0.08, depth: 0.3 }, scene);
    seatPillion.position.y = 1.04;
    seatPillion.position.z = -0.62;
    seatPillion.rotation.x = -Math.PI / 12;
    seatPillion.material = seatMat;
    seatPillion.parent = root;
    
    // Front suspension Fork dampers (Slanted chrome cylinders)
    const forkL = BABYLON.MeshBuilder.CreateCylinder("forkL", { height: 1.15, diameter: 0.085 }, scene);
    forkL.position.x = -0.22;
    forkL.position.y = 0.6;
    forkL.position.z = 0.65;
    forkL.rotation.x = -Math.PI / 9; // slanted fork
    forkL.material = chromeMat;
    forkL.parent = root;
    
    const forkR = forkL.clone("forkR");
    forkR.position.x = 0.22;
    forkR.parent = root;
    
    // Handlebars console
    const handlebars = BABYLON.MeshBuilder.CreateCylinder("handlebars", { height: 0.85, diameter: 0.06 }, scene);
    handlebars.rotation.z = Math.PI / 2;
    handlebars.position.y = 0.98;
    handlebars.position.z = 0.46;
    handlebars.material = frameMat;
    handlebars.parent = root;
    
    const gripMat = new BABYLON.StandardMaterial("gripMat", scene);
    gripMat.diffuseColor = new BABYLON.Color3(0.05, 0.05, 0.05);
    gripMat.maxSimultaneousLights = 8;
    const gripL = BABYLON.MeshBuilder.CreateCylinder("gripL", { height: 0.16, diameter: 0.085 }, scene);
    gripL.rotation.z = Math.PI / 2;
    gripL.position.x = -0.38;
    gripL.position.y = 0.98;
    gripL.position.z = 0.46;
    gripL.material = gripMat;
    gripL.parent = root;
    
    const gripR = gripL.clone("gripR");
    gripR.position.x = 0.38;
    gripR.parent = root;
    
    // Detailed multi-cylinder Engine block
    const engineBlock = BABYLON.MeshBuilder.CreateBox("engineBlock", { width: 0.45, height: 0.42, depth: 0.6 }, scene);
    engineBlock.position.y = 0.32;
    engineBlock.position.z = 0.0;
    engineBlock.material = frameMat;
    engineBlock.parent = root;
    
    // Finned detail plates on the side
    const finsL = BABYLON.MeshBuilder.CreateBox("finsL", { width: 0.03, height: 0.3, depth: 0.52 }, scene);
    finsL.position.x = -0.23;
    finsL.position.y = 0.32;
    finsL.material = chromeMat;
    finsL.parent = root;
    
    const finsR = finsL.clone("finsR");
    finsR.position.x = 0.23;
    finsR.parent = root;
    
    // Front & Rear Rubber Tyres
    const tyreMat = new BABYLON.StandardMaterial("bikeTyreMat", scene);
    tyreMat.diffuseColor = new BABYLON.Color3(0.08, 0.08, 0.08);
    tyreMat.specularColor = new BABYLON.Color3(0.1, 0.1, 0.1);
    tyreMat.maxSimultaneousLights = 8;
    
    const wheelF = BABYLON.MeshBuilder.CreateCylinder("wheelF", { diameter: 0.95, height: 0.24 }, scene);
    wheelF.rotation.z = Math.PI / 2;
    wheelF.position.y = 0.475;
    wheelF.position.z = 0.85;
    wheelF.material = tyreMat;
    wheelF.parent = root;
    
    const wheelR = BABYLON.MeshBuilder.CreateCylinder("wheelR", { diameter: 0.95, height: 0.32 }, scene);
    wheelR.rotation.z = Math.PI / 2;
    wheelR.position.y = 0.475;
    wheelR.position.z = -0.85;
    wheelR.material = tyreMat;
    wheelR.parent = root;
    
    // Spokes / Rims (Chrome spokes inside wheel center)
    const rimF = BABYLON.MeshBuilder.CreateCylinder("rimF", { diameter: 0.62, height: 0.26 }, scene);
    rimF.rotation.z = Math.PI / 2;
    rimF.position.y = 0.475;
    rimF.position.z = 0.85;
    rimF.material = chromeMat;
    rimF.parent = root;
    
    const rimR = BABYLON.MeshBuilder.CreateCylinder("rimR", { diameter: 0.62, height: 0.34 }, scene);
    rimR.rotation.z = Math.PI / 2;
    rimR.position.y = 0.475;
    rimR.position.z = -0.85;
    rimR.material = chromeMat;
    rimR.parent = root;
    
    // Windshield frame & screen
    const screen = BABYLON.MeshBuilder.CreateBox("windshield", { width: 0.36, height: 0.32, depth: 0.04 }, scene);
    screen.position.y = 1.05;
    screen.position.z = 0.38;
    screen.rotation.x = -Math.PI / 5;
    screen.material = windshieldMat;
    screen.parent = root;
    
    // Twin metallic sports exhausts pipes (low rear right)
    const exhaustL = BABYLON.MeshBuilder.CreateCylinder("exhaustL", { height: 0.7, diameter: 0.16 }, scene);
    exhaustL.rotation.x = Math.PI / 2.3;
    exhaustL.position.x = 0.24;
    exhaustL.position.y = 0.32;
    exhaustL.position.z = -0.82;
    exhaustL.material = chromeMat;
    exhaustL.parent = root;
    
    const exhaustR = exhaustL.clone("exhaustR");
    exhaustR.position.x = 0.24;
    exhaustR.position.y = 0.44; // Stacked slightly higher
    exhaustR.position.z = -0.76;
    exhaustR.parent = root;
    
    // Glowing neon highlight trims (cosmetic glow)
    const ledTrimL = BABYLON.MeshBuilder.CreateBox("trimL", { width: 0.015, height: 0.12, depth: 1.15 }, scene);
    ledTrimL.position.x = -0.27;
    ledTrimL.position.y = 0.65;
    ledTrimL.position.z = 0.05;
    ledTrimL.material = glowMat;
    ledTrimL.parent = root;
    
    const ledTrimR = ledTrimL.clone("trimR");
    ledTrimR.position.x = 0.27;
    ledTrimR.parent = root;
    
    // Headlight bulb front
    const headBulb = BABYLON.MeshBuilder.CreateSphere("headBulb", { diameter: 0.16 }, scene);
    headBulb.position.y = 0.76;
    headBulb.position.z = 0.76;
    headBulb.material = glowMat;
    headBulb.parent = root;
    
    // Save pointers to parts we'll style dynamically based on chosen theme
    root.themeableParts = {
        paintMat: paintMat,
        glowMat: glowMat,
        rimF: rimF,
        rimR: rimR,
        wheelF: wheelF,
        wheelR: wheelR,
        exhaust: exhaustR // particle trail source
    };
    
    // Force opaque rendering above terrain/road z-order
    root.getChildMeshes().forEach(mesh => {
        mesh.renderingGroupId = 2;
    });
    
    return root;
}

// Apply Selected Theme properties to Bike meshes & Particle systems
function applyTheme(themeKey, scene) {
    if (!THEMES[themeKey]) return;
    activeThemeKey = themeKey;
    const theme = THEMES[themeKey];
    const parts = playerBike.themeableParts;
    
    // Apply dynamic procedural texture
    const themeTexture = createProceduralTexture(theme.tex, scene);
    parts.paintMat.diffuseTexture = themeTexture;
    parts.paintMat.diffuseColor = theme.bikePaint;
    
    // Highlight glow colors
    parts.glowMat.emissiveColor = theme.emissiveColor;
    
    // Update road line markings highlight strip
    roadManager.updateColors(theme.emissiveColor);
    
    // Configure Particle System exhaust trail
    if (particleSystem) {
        particleSystem.stop();
        particleSystem.color1 = theme.particleColor1;
        particleSystem.color2 = theme.particleColor2;
        particleSystem.colorDead = theme.particleColorDead;
        particleSystem.minSize = theme.particleSize * 0.5;
        particleSystem.maxSize = theme.particleSize;
        particleSystem.emitRate = theme.particleRate;
        
        if (themeKey === "fire_lava" || themeKey === "dragon") {
            particleSystem.gravity = new BABYLON.Vector3(0, 4.5, 0);
            particleSystem.minLifeTime = 0.2;
            particleSystem.maxLifeTime = 0.45;
        } else if (themeKey === "electric") {
            particleSystem.gravity = new BABYLON.Vector3(0, 0, 0);
            particleSystem.minLifeTime = 0.06;
            particleSystem.maxLifeTime = 0.22;
        } else if (themeKey === "ice_frost") {
            particleSystem.gravity = new BABYLON.Vector3(0, -1.8, 0);
            particleSystem.minLifeTime = 0.4;
            particleSystem.maxLifeTime = 0.95;
        } else if (themeKey === "angelic") {
            particleSystem.gravity = new BABYLON.Vector3(0, 0.7, 0);
            particleSystem.minLifeTime = 0.5;
            particleSystem.maxLifeTime = 1.1;
        } else {
            particleSystem.gravity = new BABYLON.Vector3(0, 0.2, 0);
            particleSystem.minLifeTime = 0.3;
            particleSystem.maxLifeTime = 0.65;
        }
        
        particleSystem.start();
    }
}

// Particle System Setup
function setupParticles(scene, emitter) {
    particleSystem = new BABYLON.ParticleSystem("bikeExhaustParticles", 2000, scene);
    particleSystem.particleTexture = createParticleTexture(scene);
    
    particleSystem.emitter = emitter;
    particleSystem.minEmitBox = new BABYLON.Vector3(0, 0, 0);
    particleSystem.maxEmitBox = new BABYLON.Vector3(0, 0, 0);
    
    particleSystem.direction1 = new BABYLON.Vector3(-0.15, 0.25, -1.0);
    particleSystem.direction2 = new BABYLON.Vector3(0.15, 0.55, -1.25);
    
    particleSystem.minEmitPower = 5.5;
    particleSystem.maxEmitPower = 7.5;
    particleSystem.updateSpeed = 0.01;
    
    particleSystem.start();
}

// Main Game Init
function initGame() {
    canvas = document.getElementById("renderCanvas");
    
    engine = new BABYLON.Engine(canvas, true, { preserveDrawingBuffer: true, stencil: true, disableWebGL2Support: false });
    scene = new BABYLON.Scene(engine);
    
    // Clear & Fog blending setup
    scene.clearColor = ENVIRONMENTS[0].skyColor;
    scene.fogMode = BABYLON.Scene.FOGMODE_EXP2;
    scene.fogDensity = ENVIRONMENTS[0].fogDensity;
    scene.fogColor = ENVIRONMENTS[0].fogColor;
    
    // Lighting
    mainLight = new BABYLON.DirectionalLight("mainLight", ENVIRONMENTS[0].lightDir, scene);
    mainLight.position = new BABYLON.Vector3(25, 45, 25);
    mainLight.intensity = ENVIRONMENTS[0].lightIntensity;
    mainLight.diffuse = ENVIRONMENTS[0].lightColor;
    
    ambientLight = new BABYLON.HemisphericLight("ambientLight", new BABYLON.Vector3(0, 1, 0), scene);
    ambientLight.intensity = 0.35;
    ambientLight.diffuse = ENVIRONMENTS[0].ambientColor;
    
    // Road Manager
    roadManager = new RoadManager(scene);
    
    // Obstacle Spawner Manager
    obstacleManager = new ObstacleManager(scene);
    
    // Player Bike Mesh Setup
    playerBike = createPlayerBike(scene);
    playerBike.position = new BABYLON.Vector3(0, 0, 0);
    
    // Volumetric Headlight Spotlight projection (pointing forward)
    headlightBeam = new BABYLON.SpotLight("headlightBeam", new BABYLON.Vector3(0, 0.76, 0.8), new BABYLON.Vector3(0, -0.08, 1), Math.PI/3.5, 12, scene);
    headlightBeam.parent = playerBike;
    headlightBeam.intensity = 18.0;
    headlightBeam.range = 75.0;
    headlightBeam.diffuse = new BABYLON.Color3(1.0, 0.98, 0.9);
    
    // Invisible Simplified Collider Box (hitbox) for forgiving collision calculations
    bikeCollider = BABYLON.MeshBuilder.CreateBox("bikeCollider", { width: 0.9, height: 1.1, depth: 2.2 }, scene);
    bikeCollider.position = playerBike.position;
    bikeCollider.visibility = 0.0;
    
    // Setup Particle tail
    setupParticles(scene, playerBike.themeableParts.exhaust);
    
    // Setup Camera (FOV = 1.15, positioned to keep bike at bottom)
    camera = new BABYLON.TargetCamera("gameCamera", new BABYLON.Vector3(0, 10.2, -13.0), scene);
    camera.fov = 1.15;
    camera.setTarget(new BABYLON.Vector3(0, 0.4, 35.0));
    
    // Apply default starting theme
    applyTheme("neon_cyberpunk", scene);
    
    // Setup UI
    setupUI();
    
    // Hide Loader
    const loader = document.getElementById("loader");
    if (loader) loader.style.opacity = 0;
    
    // Register resize
    window.addEventListener("resize", () => {
        engine.resize();
        if (mainMenuUI) {
            mainMenuUI.width = Math.min(420, window.innerWidth * 0.9) + "px";
        }
        if (gameOverUI) {
            gameOverUI.width = Math.min(420, window.innerWidth * 0.9) + "px";
        }
    });
    
    setupKeyboardInput();
    
    // Start Engine Loop
    engine.runRenderLoop(() => {
        const deltaTime = engine.getDeltaTime() / 1000.0;
        
        updateGame(deltaTime);
        
        scene.render();
    });
}

// Keyboard Input handler (for desktop testing)
function setupKeyboardInput() {
    window.addEventListener("keydown", (e) => {
        if (e.key === "a" || e.key === "ArrowLeft") {
            inputMap.steerLeft = true;
        }
        if (e.key === "d" || e.key === "ArrowRight") {
            inputMap.steerRight = true;
        }
    });
    window.addEventListener("keyup", (e) => {
        if (e.key === "a" || e.key === "ArrowLeft") {
            inputMap.steerLeft = false;
        }
        if (e.key === "d" || e.key === "ArrowRight") {
            inputMap.steerRight = false;
        }
    });
}

// Main Frame Update Logic
function updateGame(deltaTime) {
    if (gameState === STATE_MENU) {
        playerBike.rotation.y += 0.5 * deltaTime;
        playerBike.rotation.z = 0;
        
        // Orbit camera slowly around previewing bike
        const time = Date.now() * 0.001;
        camera.position.x = 4.5 * Math.sin(time);
        camera.position.y = 2.2;
        camera.position.z = -5.5 + 1.5 * Math.cos(time);
        camera.setTarget(new BABYLON.Vector3(0, 0.5, 0));
        
    } else if (gameState === STATE_PLAY) {
        // Auto-accelerate: Increase base speed on each level progression, with minor gradual acceleration
        const levelSpeedMultiplier = 1.0 + targetEnvIndex * 0.11; // speed up ~11% per environment level
        const gradualSpeedOffset = (score % 300) * 0.012; // minor speed ramp within each 300m zone
        currentSpeed = Math.min(baseSpeed * levelSpeedMultiplier + gradualSpeedOffset, maxSpeed);
        
        playerBike.position.z += currentSpeed * deltaTime;
        
        // Handle Zone Level progression transitions
        let nextEnvIndex = 0;
        for (let i = ENVIRONMENTS.length - 1; i >= 0; i--) {
            if (score >= ENVIRONMENTS[i].startDistance) {
                nextEnvIndex = i;
                break;
            }
        }
        
        if (nextEnvIndex !== targetEnvIndex) {
            targetEnvIndex = nextEnvIndex;
            showZoneNotification(ENVIRONMENTS[targetEnvIndex].name);
        }
        
        const targetEnv = ENVIRONMENTS[targetEnvIndex];
        
        // Camera follow logic: center on the road, follow behind in Z, look ahead
        // Look ahead 30m and camera Z to lower target Y before entering tunnel
        let targetCameraY = 10.2;
        let targetCameraZOffset = -13.0;
        let targetLookaheadY = 0.4;
        
        const playerZ = playerBike.position.z;
        const cameraZ = camera.position.z;
        const playerEnvAhead = ENVIRONMENTS[getEnvIndexForZ(playerZ + 30)];
        const cameraEnv = ENVIRONMENTS[getEnvIndexForZ(cameraZ)];
        
        if (targetEnv.name === "Mountain Tunnel" || playerEnvAhead.name === "Mountain Tunnel" || cameraEnv.name === "Mountain Tunnel") {
            targetCameraY = 4.2; // below tunnel ceiling (which is at Y=6.0)
            targetCameraZOffset = -8.0; // pull closer for tunnel view
            targetLookaheadY = -0.5; // look lower to push bike down in tunnel view
        }
        
        const camLerpSpeed = 1 - Math.exp(-3.0 * deltaTime);
        camera.position.x = 0;
        camera.position.y = BABYLON.Scalar.Lerp(camera.position.y, targetCameraY, camLerpSpeed);
        camera.position.z = BABYLON.Scalar.Lerp(camera.position.z, playerBike.position.z + targetCameraZOffset, camLerpSpeed);
        
        // Tilt camera slightly up to place bike at bottom of screen with high forward visibility
        camera.setTarget(new BABYLON.Vector3(0, targetLookaheadY, playerBike.position.z + 35.0));
        
        // Dynamic Tunnel Point Light Optimization: only enable lights within 80m of the player
        for (let i = 0; i < scene.lights.length; i++) {
            const light = scene.lights[i];
            if (light.name && light.name.startsWith("tunnelPL_")) {
                const distZ = Math.abs(light.getAbsolutePosition().z - playerZ);
                if (distZ < 80.0) {
                    light.setEnabled(true);
                } else {
                    light.setEnabled(false);
                }
            }
        }
        
        // Smoothly interpolate scene lighting/fog settings to the target environment values
        const lerpSpeed = 0.8 * deltaTime; // transitions take ~1.2 seconds
        
        scene.clearColor.r = BABYLON.Scalar.Lerp(scene.clearColor.r, targetEnv.skyColor.r, lerpSpeed);
        scene.clearColor.g = BABYLON.Scalar.Lerp(scene.clearColor.g, targetEnv.skyColor.g, lerpSpeed);
        scene.clearColor.b = BABYLON.Scalar.Lerp(scene.clearColor.b, targetEnv.skyColor.b, lerpSpeed);
        scene.clearColor.a = 1.0;
        scene.fogColor = BABYLON.Color3.Lerp(scene.fogColor, targetEnv.fogColor, lerpSpeed);
        scene.fogDensity = BABYLON.Scalar.Lerp(scene.fogDensity, targetEnv.fogDensity, lerpSpeed);
        
        mainLight.diffuse = BABYLON.Color3.Lerp(mainLight.diffuse, targetEnv.lightColor, lerpSpeed);
        mainLight.intensity = BABYLON.Scalar.Lerp(mainLight.intensity, targetEnv.lightIntensity, lerpSpeed);
        mainLight.direction = BABYLON.Vector3.Lerp(mainLight.direction, targetEnv.lightDir, lerpSpeed);
        
        if (ambientLight) {
            ambientLight.diffuse = BABYLON.Color3.Lerp(ambientLight.diffuse, targetEnv.ambientColor, lerpSpeed);
        }
        
        // Handle zone text fade timing
        if (zoneTextTimer > 0) {
            zoneTextTimer -= deltaTime;
            const zoneText = hudUI.getChildByName("zoneText");
            if (zoneText) {
                if (zoneTextTimer < 0.4) {
                    zoneText.alpha = zoneTextTimer / 0.4; // fade out over 0.4s
                } else {
                    zoneText.alpha = 1.0;
                }
            }
        }
        
        // Handle Steering Input
        let targetLane = currentLane;
        if (inputMap.steerLeft && !inputMap.steerRight) {
            if (currentLane === 1) targetLane = 0;
            else if (currentLane === 2) targetLane = 1;
        }
        if (inputMap.steerRight && !inputMap.steerLeft) {
            if (currentLane === 1) targetLane = 2;
            else if (currentLane === 0) targetLane = 1;
        }
        
        if (targetLane !== currentLane) {
            currentLane = targetLane;
            targetX = (currentLane - 1) * laneWidth;
        }
        
        // Smoothly interpolate bike's actual X coordinate to target X
        const lerpFactor = 1 - Math.exp(-steerSpeed * deltaTime);
        playerBike.position.x = BABYLON.Scalar.Lerp(playerBike.position.x, targetX, lerpFactor);
        
        // Slight roll tilt while changing lanes
        const deltaX = targetX - playerBike.position.x;
        playerBike.rotation.z = -deltaX * 0.15;
        playerBike.rotation.y = deltaX * 0.08;
        
        // Animate wheels spin based on speed
        playerBike.themeableParts.wheelF.rotation.x += currentSpeed * 0.25 * deltaTime;
        playerBike.themeableParts.wheelR.rotation.x += currentSpeed * 0.25 * deltaTime;
        
        // Make collider box match bike position
        bikeCollider.position.copyFrom(playerBike.position);
        
        // Endless roads scrolling segment recycle update
        roadManager.update(playerBike.position.z, deltaTime);
        
        // Traffic updating & spawning
        obstacleManager.update(deltaTime, playerBike.position.z, currentSpeed);
        
        // Score calculation (distance traveled)
        score = Math.floor(playerBike.position.z);
        updateHUD();
        
        // Collision Detection
        if (obstacleManager.checkCollisions(bikeCollider)) {
            triggerGameOver();
        }
    } else if (gameState === STATE_GAMEOVER) {
        playerBike.themeableParts.wheelF.rotation.x += 2 * deltaTime;
        playerBike.themeableParts.wheelR.rotation.x += 2 * deltaTime;
        
        // Slow down and orbit the crashed bike with camera shake
        const shakeX = Math.sin(Date.now() * 0.05) * 0.1;
        const shakeY = Math.cos(Date.now() * 0.05) * 0.1;
        camera.position.x = BABYLON.Scalar.Lerp(camera.position.x, 3.5 + shakeX, 0.5 * deltaTime);
        camera.position.y = BABYLON.Scalar.Lerp(camera.position.y, 4.0 + shakeY, 0.5 * deltaTime);
        camera.position.z = BABYLON.Scalar.Lerp(camera.position.z, playerBike.position.z - 5.0, 0.5 * deltaTime);
        camera.setTarget(playerBike.position);
    }
}

// Zone Transition alert notifier
function showZoneNotification(name) {
    const zoneText = hudUI.getChildByName("zoneText");
    if (zoneText) {
        zoneText.text = "ENTERING " + name.toUpperCase();
        zoneText.alpha = 1.0;
        zoneTextTimer = 1.0; // display for 1.0 second total (fast removal)
    }
}

// Trigger Collision Game Over
function triggerGameOver() {
    gameState = STATE_GAMEOVER;
    
    if (particleSystem) particleSystem.stop();
    
    // Crash explosion particles
    const crashExplosion = new BABYLON.ParticleSystem("crashParticles", 300, scene);
    crashExplosion.particleTexture = createParticleTexture(scene);
    crashExplosion.emitter = playerBike.position.clone();
    crashExplosion.color1 = new BABYLON.Color4(1, 0.6, 0, 1);
    crashExplosion.color2 = new BABYLON.Color4(1, 0, 0, 1);
    crashExplosion.minSize = 0.2;
    crashExplosion.maxSize = 0.6;
    crashExplosion.minLifeTime = 0.4;
    crashExplosion.maxLifeTime = 0.9;
    crashExplosion.minEmitPower = 8;
    crashExplosion.maxEmitPower = 12;
    crashExplosion.emitRate = 300;
    crashExplosion.targetStopDuration = 0.25;
    crashExplosion.disposeOnStop = true;
    crashExplosion.start();
    
    // Save high score
    let isNewHighScore = false;
    if (score > highScore) {
        highScore = score;
        localStorage.setItem("bike_racing_high_score", highScore.toString());
        isNewHighScore = true;
    }
    
    // Display Game Over screen
    hudUI.isVisible = false;
    
    const finalScoreText = gameOverUI.getChildByName("finalScoreText");
    if (finalScoreText) {
        finalScoreText.height = "75px";
        if (isNewHighScore) {
            finalScoreText.text = "NEW HIGH SCORE!\nDISTANCE: " + score + " m";
            finalScoreText.color = "#00ff66";
        } else {
            finalScoreText.text = "DISTANCE: " + score + " m\n(BEST: " + highScore + " m)";
            finalScoreText.color = "#ffffff";
        }
    }
    
    gameOverUI.isVisible = true;
}

// Restart Game
function restartGame() {
    playerBike.position.x = 0;
    playerBike.position.y = 0;
    playerBike.position.z = 0;
    playerBike.rotation = new BABYLON.Vector3(0, 0, 0);
    
    currentLane = 1;
    targetX = 0;
    score = 0;
    currentSpeed = baseSpeed;
    targetEnvIndex = 0;
    zoneTextTimer = 0;
    
    camera.position = new BABYLON.Vector3(0, 10.2, -13.0);
    camera.setTarget(new BABYLON.Vector3(0, 0.4, 35.0));
    
    // Reset environment parameters immediately to clear tunnel fog
    const startEnv = ENVIRONMENTS[0];
    scene.clearColor = new BABYLON.Color4(startEnv.skyColor.r, startEnv.skyColor.g, startEnv.skyColor.b, 1.0);
    scene.fogColor = startEnv.fogColor;
    scene.fogDensity = startEnv.fogDensity;
    mainLight.diffuse = startEnv.lightColor;
    mainLight.intensity = startEnv.lightIntensity;
    mainLight.direction = startEnv.lightDir;
    if (ambientLight) {
        ambientLight.diffuse = startEnv.ambientColor;
    }
    
    obstacleManager.disposeAll();
    roadManager.dispose();
    roadManager.initialize();
    
    applyTheme(activeThemeKey, scene);
    
    gameState = STATE_PLAY;
    
    gameOverUI.isVisible = false;
    mainMenuUI.isVisible = false;
    hudUI.isVisible = true;
    updateHUD();
    
    // Flash starting zone notification
    showZoneNotification(ENVIRONMENTS[0].name);
}

// Return to Main menu
function returnToMenu() {
    gameState = STATE_MENU;
    gameOverUI.isVisible = false;
    hudUI.isVisible = false;
    mainMenuUI.isVisible = true;
    
    playerBike.position.x = 0;
    playerBike.position.y = 0;
    playerBike.position.z = 0;
    playerBike.rotation = new BABYLON.Vector3(0, 0, 0);
    
    camera.position = new BABYLON.Vector3(0, 2.2, -5.5);
    camera.setTarget(new BABYLON.Vector3(0, 0.5, 0));
    
    // Reset environment parameters immediately to clear tunnel fog
    const startEnv = ENVIRONMENTS[0];
    scene.clearColor = new BABYLON.Color4(startEnv.skyColor.r, startEnv.skyColor.g, startEnv.skyColor.b, 1.0);
    scene.fogColor = startEnv.fogColor;
    scene.fogDensity = startEnv.fogDensity;
    mainLight.diffuse = startEnv.lightColor;
    mainLight.intensity = startEnv.lightIntensity;
    mainLight.direction = startEnv.lightDir;
    if (ambientLight) {
        ambientLight.diffuse = startEnv.ambientColor;
    }
    
    const highScoreMenuText = mainMenuUI.getChildByName("highScoreMenuText");
    if (highScoreMenuText) {
        highScoreMenuText.text = "BEST RIDE: " + highScore + " m";
    }
    
    if (particleSystem) particleSystem.start();
}

// Fullscreen GUI setup using Babylon GUI
function setupUI() {
    uiTexture = BABYLON.GUI.AdvancedDynamicTexture.CreateFullscreenUI("HUD_UI", true, scene);
    
    // ==========================================
    // 1. MAIN MENU SCREEN (GARAGE SCREEN)
    // ==========================================
    mainMenuUI = new BABYLON.GUI.StackPanel("mainMenu");
    mainMenuUI.width = Math.min(420, window.innerWidth * 0.9) + "px";
    mainMenuUI.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_CENTER;
    mainMenuUI.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_CENTER;
    uiTexture.addControl(mainMenuUI);
    
    // Game Title
    const title = new BABYLON.GUI.TextBlock("gameTitle");
    title.text = "BIKE ENDLESS 3D";
    title.color = "#00f0ff";
    title.fontSize = 38;
    title.fontStyle = "bold";
    title.height = "60px";
    title.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_CENTER;
    mainMenuUI.addControl(title);

    // High Score Text
    const highScoreMenuText = new BABYLON.GUI.TextBlock("highScoreMenuText");
    highScoreMenuText.text = "BEST RIDE: " + highScore + " m";
    highScoreMenuText.color = "#ffff00";
    highScoreMenuText.fontSize = 18;
    highScoreMenuText.fontStyle = "bold";
    highScoreMenuText.height = "35px";
    highScoreMenuText.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_CENTER;
    mainMenuUI.addControl(highScoreMenuText);
    
    // Sub-header theme select title
    const garageTitle = new BABYLON.GUI.TextBlock("garageTitle");
    garageTitle.text = "CHOOSE YOUR BIKE THEME";
    garageTitle.color = "#ffffff";
    garageTitle.fontSize = 15;
    garageTitle.height = "40px";
    mainMenuUI.addControl(garageTitle);
    
    // Theme selection row (Prev - Name - Next)
    const selectPanel = new BABYLON.GUI.StackPanel("selectPanel");
    selectPanel.isVertical = false;
    selectPanel.height = "60px";
    mainMenuUI.addControl(selectPanel);
    
    const themeKeys = Object.keys(THEMES);
    let themeIndex = themeKeys.indexOf(activeThemeKey);
    
    const themeNameBlock = new BABYLON.GUI.TextBlock("themeNameBlock");
    themeNameBlock.text = THEMES[activeThemeKey].name.toUpperCase();
    themeNameBlock.color = "#ffff00";
    themeNameBlock.fontSize = 20;
    themeNameBlock.fontStyle = "bold";
    themeNameBlock.width = "220px";
    
    const prevBtn = BABYLON.GUI.Button.CreateSimpleButton("prevBtn", "<");
    prevBtn.width = "60px";
    prevBtn.height = "40px";
    prevBtn.color = "#00f0ff";
    prevBtn.background = "rgba(0,0,0,0.5)";
    prevBtn.cornerRadius = 5;
    prevBtn.fontSize = 18;
    prevBtn.onPointerDownObservable.add(() => {
        themeIndex = (themeIndex - 1 + themeKeys.length) % themeKeys.length;
        const selectedKey = themeKeys[themeIndex];
        themeNameBlock.text = THEMES[selectedKey].name.toUpperCase();
        applyTheme(selectedKey, scene);
    });
    
    const nextBtn = BABYLON.GUI.Button.CreateSimpleButton("nextBtn", ">");
    nextBtn.width = "60px";
    nextBtn.height = "40px";
    nextBtn.color = "#00f0ff";
    nextBtn.background = "rgba(0,0,0,0.5)";
    nextBtn.cornerRadius = 5;
    nextBtn.fontSize = 18;
    nextBtn.onPointerDownObservable.add(() => {
        themeIndex = (themeIndex + 1) % themeKeys.length;
        const selectedKey = themeKeys[themeIndex];
        themeNameBlock.text = THEMES[selectedKey].name.toUpperCase();
        applyTheme(selectedKey, scene);
    });
    
    selectPanel.addControl(prevBtn);
    selectPanel.addControl(themeNameBlock);
    selectPanel.addControl(nextBtn);
    
    const spacer = new BABYLON.GUI.TextBlock("spacer");
    spacer.height = "30px";
    mainMenuUI.addControl(spacer);
    
    // START RIDE Button
    const startBtn = BABYLON.GUI.Button.CreateSimpleButton("startBtn", "START RIDE");
    startBtn.width = "280px";
    startBtn.height = "60px";
    startBtn.color = "#000000";
    startBtn.background = "#00ff66";
    startBtn.cornerRadius = 30;
    startBtn.fontSize = 24;
    startBtn.fontStyle = "bold";
    startBtn.thickness = 0;
    startBtn.onPointerDownObservable.add(() => {
        restartGame();
    });
    mainMenuUI.addControl(startBtn);
    
    const tips = new BABYLON.GUI.TextBlock("tips");
    tips.text = "Avoid traffic! Steer Left/Right using screen corners or A/D keys.";
    tips.color = "#aaaaaa";
    tips.fontSize = 12;
    tips.height = "50px";
    mainMenuUI.addControl(tips);
    
    // ==========================================
    // 2. HUD SCREEN (HUD DURING GAMEPLAY)
    // ==========================================
    hudUI = new BABYLON.GUI.Container("hud");
    hudUI.width = "100%";
    hudUI.height = "100%";
    hudUI.isVisible = false;
    uiTexture.addControl(hudUI);
    
    // Score label (Top left)
    const scoreText = new BABYLON.GUI.TextBlock("scoreText");
    scoreText.text = "DISTANCE: 0 m";
    scoreText.color = "#ffffff";
    scoreText.fontSize = 20;
    scoreText.fontStyle = "bold";
    scoreText.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
    scoreText.textVerticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
    scoreText.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
    scoreText.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
    scoreText.left = "20px";
    scoreText.top = "20px";
    scoreText.height = "40px";
    scoreText.width = "300px";
    hudUI.addControl(scoreText);
    
    // Speed display (Top left, below scoreText)
    const speedText = new BABYLON.GUI.TextBlock("speedText");
    speedText.text = "SPEED: 0 KM/H";
    speedText.color = "#ffff00";
    speedText.fontSize = 16;
    speedText.fontStyle = "bold";
    speedText.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
    speedText.textVerticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
    speedText.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
    speedText.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
    speedText.left = "20px";
    speedText.top = "50px";
    speedText.height = "30px";
    speedText.width = "300px";
    hudUI.addControl(speedText);

    // High Score display (Top right)
    const highScoreText = new BABYLON.GUI.TextBlock("highScoreText");
    highScoreText.text = "BEST: " + highScore + " m";
    highScoreText.color = "#00ff66";
    highScoreText.fontSize = 20;
    highScoreText.fontStyle = "bold";
    highScoreText.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_RIGHT;
    highScoreText.textVerticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
    highScoreText.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_RIGHT;
    highScoreText.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
    highScoreText.right = "20px";
    highScoreText.top = "20px";
    highScoreText.height = "40px";
    highScoreText.width = "300px";
    hudUI.addControl(highScoreText);
    
    // Theme indicator (Top right, below highScoreText)
    const themeIndicator = new BABYLON.GUI.TextBlock("themeIndicator");
    themeIndicator.text = "THEME: NEON";
    themeIndicator.color = "#00ffff";
    themeIndicator.fontSize = 14;
    themeIndicator.fontStyle = "bold";
    themeIndicator.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_RIGHT;
    themeIndicator.textVerticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
    themeIndicator.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_RIGHT;
    themeIndicator.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
    themeIndicator.right = "20px";
    themeIndicator.top = "50px";
    themeIndicator.height = "30px";
    themeIndicator.width = "250px";
    hudUI.addControl(themeIndicator);
    
    // Zone Entrance notification text (Top-center popup to prevent blocking driver view)
    const zoneText = new BABYLON.GUI.TextBlock("zoneText");
    zoneText.text = "";
    zoneText.color = "#ffffff";
    zoneText.fontSize = 26;
    zoneText.fontStyle = "bold";
    zoneText.alpha = 0;
    zoneText.height = "50px";
    zoneText.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_CENTER;
    zoneText.textVerticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
    zoneText.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_CENTER;
    zoneText.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_TOP;
    zoneText.top = "90px";
    hudUI.addControl(zoneText);
    
    // Mobile Touch buttons (Overlay screen corners, clean glowing neon circles)
    const btnLeft = BABYLON.GUI.Button.CreateSimpleButton("btnLeft", "◀");
    btnLeft.width = "90px";
    btnLeft.height = "90px";
    btnLeft.color = "#00f0ff";
    btnLeft.background = "rgba(0, 240, 255, 0.15)";
    btnLeft.cornerRadius = 45;
    btnLeft.thickness = 2;
    btnLeft.fontSize = 28;
    btnLeft.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_LEFT;
    btnLeft.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_BOTTOM;
    btnLeft.left = "20px";
    btnLeft.bottom = "30px";
    
    btnLeft.onPointerDownObservable.add(() => {
        inputMap.steerLeft = true;
    });
    btnLeft.onPointerUpObservable.add(() => {
        inputMap.steerLeft = false;
    });
    hudUI.addControl(btnLeft);
    
    const btnRight = BABYLON.GUI.Button.CreateSimpleButton("btnRight", "▶");
    btnRight.width = "90px";
    btnRight.height = "90px";
    btnRight.color = "#00f0ff";
    btnRight.background = "rgba(0, 240, 255, 0.15)";
    btnRight.cornerRadius = 45;
    btnRight.thickness = 2;
    btnRight.fontSize = 28;
    btnRight.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_RIGHT;
    btnRight.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_BOTTOM;
    btnRight.right = "20px";
    btnRight.bottom = "30px";
    
    btnRight.onPointerDownObservable.add(() => {
        inputMap.steerRight = true;
    });
    btnRight.onPointerUpObservable.add(() => {
        inputMap.steerRight = false;
    });
    hudUI.addControl(btnRight);
    
    // ==========================================
    // 3. GAME OVER SCREEN
    // ==========================================
    gameOverUI = new BABYLON.GUI.StackPanel("gameOver");
    gameOverUI.width = Math.min(420, window.innerWidth * 0.9) + "px";
    gameOverUI.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_CENTER;
    gameOverUI.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_CENTER;
    gameOverUI.isVisible = false;
    uiTexture.addControl(gameOverUI);
    
    const gameOverTitle = new BABYLON.GUI.TextBlock("gameOverTitle");
    gameOverTitle.text = "CRASHED!";
    gameOverTitle.color = "#ff3333";
    gameOverTitle.fontSize = 42;
    gameOverTitle.fontStyle = "bold";
    gameOverTitle.height = "70px";
    gameOverUI.addControl(gameOverTitle);
    
    const finalScoreText = new BABYLON.GUI.TextBlock("finalScoreText");
    finalScoreText.text = "DISTANCE: 0 m";
    finalScoreText.color = "#ffffff";
    finalScoreText.fontSize = 24;
    finalScoreText.height = "50px";
    gameOverUI.addControl(finalScoreText);
    
    const endSpacer = new BABYLON.GUI.TextBlock("endSpacer");
    endSpacer.height = "20px";
    gameOverUI.addControl(endSpacer);
    
    const retryBtn = BABYLON.GUI.Button.CreateSimpleButton("retryBtn", "RESTART RIDE");
    retryBtn.width = "280px";
    retryBtn.height = "60px";
    retryBtn.color = "#ffffff";
    retryBtn.background = "#ff3333";
    retryBtn.cornerRadius = 30;
    retryBtn.fontSize = 22;
    retryBtn.fontStyle = "bold";
    retryBtn.thickness = 0;
    retryBtn.onPointerDownObservable.add(() => {
        restartGame();
    });
    gameOverUI.addControl(retryBtn);
    
    const menuSpacer = new BABYLON.GUI.TextBlock("menuSpacer");
    menuSpacer.height = "15px";
    gameOverUI.addControl(menuSpacer);
    
    const menuBtn = BABYLON.GUI.Button.CreateSimpleButton("menuBtn", "BACK TO GARAGE");
    menuBtn.width = "280px";
    menuBtn.height = "50px";
    menuBtn.color = "#ffffff";
    menuBtn.background = "#555555";
    menuBtn.cornerRadius = 25;
    menuBtn.fontSize = 18;
    menuBtn.thickness = 0;
    menuBtn.onPointerDownObservable.add(() => {
        returnToMenu();
    });
    gameOverUI.addControl(menuBtn);
}

// Update HUD Labels
function updateHUD() {
    const scoreText = hudUI.getChildByName("scoreText");
    if (scoreText) {
        scoreText.text = "DISTANCE: " + score + " m";
    }
    
    const speedText = hudUI.getChildByName("speedText");
    if (speedText) {
        const displaySpeed = Math.floor(currentSpeed * 3.6);
        speedText.text = "SPEED: " + displaySpeed + " KM/H";
    }
    
    const themeIndicator = hudUI.getChildByName("themeIndicator");
    if (themeIndicator) {
        themeIndicator.text = "THEME: " + THEMES[activeThemeKey].name.toUpperCase();
        themeIndicator.color = THEMES[activeThemeKey].emissiveColor.toHexString();
    }
}

// Load Game
window.addEventListener("DOMContentLoaded", () => {
    initGame();
});
