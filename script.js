const canvas = document.getElementById('editorCanvas');
const ctx = canvas.getContext('2d');
const modeStatus = document.getElementById('modeStatus');

let polys = [[]]; 
let currentPolyIndex = 0;
let mode = 'DRAW'; 
let selectedPoint = null; 
const THRESHOLD = 12; 

/**
 * Re-draws all polylines and vertices on the canvas
 */
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    polys.forEach((poly) => {
        if (poly.length === 0) return;
        
        ctx.beginPath();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#2c3e50';
        
        // Start drawing from the first point
        ctx.moveTo(poly[0].x, poly[0].y);
        
        // Connect all subsequent points
        for (let i = 1; i < poly.length; i++) {
            ctx.lineTo(poly[i].x, poly[i].y);
        }
        ctx.stroke(); 

        // Draw circles (handles) for each vertex
        poly.forEach((point) => {
            ctx.save();
            ctx.fillStyle = (mode === 'DELETE') ? '#e74c3c' : '#3498db';
            ctx.beginPath();
            ctx.arc(point.x, point.y, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
    });
}

/**
 * Logic to find a vertex within the proximity threshold
 */
function findClosestPoint(mx, my) {
    for (let i = 0; i < polys.length; i++) {
        for (let j = 0; j < polys[i].length; j++) {
            let p = polys[i][j];
            let dist = Math.sqrt(Math.pow(mx - p.x, 2) + Math.pow(my - p.y, 2));
            if (dist < THRESHOLD) return { polyIdx: i, ptIdx: j };
        }
    }
    return null;
}

// --- Mouse Events ---

canvas.addEventListener('mousedown', (e) => {
    if (mode === 'EXITED') return; // Prevent interaction if quit

    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    if (mode === 'DRAW') {
        polys[currentPolyIndex].push({ x: mx, y: my });
    } 
    else if (mode === 'DELETE') {
        let target = findClosestPoint(mx, my);
        if (target) {
            polys[target.polyIdx].splice(target.ptIdx, 1);
        }
    } 
    else if (mode === 'MOVE') {
        selectedPoint = findClosestPoint(mx, my);
    }
    draw();
});

canvas.addEventListener('mousemove', (e) => {
    if (mode === 'MOVE' && selectedPoint) {
        const rect = canvas.getBoundingClientRect();
        polys[selectedPoint.polyIdx][selectedPoint.ptIdx].x = e.clientX - rect.left;
        polys[selectedPoint.polyIdx][selectedPoint.ptIdx].y = e.clientY - rect.top;
        draw();
    }
});

canvas.addEventListener('mouseup', () => { 
    selectedPoint = null; 
});

// --- Keyboard Events (Controls) ---

window.addEventListener('keydown', (e) => {
    if (mode === 'EXITED') return;

    const key = e.key.toLowerCase();
    
    if (key === 'b') {
        // Begin a new polyline
        if (polys[currentPolyIndex].length > 0) {
            polys.push([]);
            currentPolyIndex = polys.length - 1;
        }
        mode = 'DRAW';
    } 
    else if (key === 'd') {
        mode = 'DELETE';
    }
    else if (key === 'm') {
        mode = 'MOVE';
    }
    else if (key === 'r') {
        // Refresh/Reset everything
        polys = [[]]; 
        currentPolyIndex = 0; 
        mode = 'DRAW';
    }
    else if (key === 'q') {
        // QUIT LOGIC as per assignment
        const confirmQuit = confirm("Are you sure you want to quit the program?");
        if (confirmQuit) {
            mode = 'EXITED';
            // Visual termination
            document.body.innerHTML = `
                <div style="text-align:center; margin-top:150px; font-family:sans-serif;">
                    <h1>Program Terminated</h1>
                    <p>PolyLine Editor has been closed. Refresh the page to start a new session.</p>
                </div>
            `;
            return;
        }
    }

    // Update status UI
    modeStatus.innerText = mode === 'DRAW' ? 'DRAWING (Click to add)' : mode + ' MODE';
    draw();
});

// Initialize canvas
draw();
