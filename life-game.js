class LifeGame {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.cellSize = 10;
        this.rows = Math.floor(this.canvas.height / this.cellSize);
        this.cols = Math.floor(this.canvas.width / this.cellSize);
        this.grid = this.createEmptyGrid();
        this.nextGrid = this.createEmptyGrid();
        this.isRunning = false;
        this.generation = 0;
        this.animationId = null;
        this.fps = 10;
        this.lastFrameTime = 0;
        this.cellColors = [];
        this.theme = 'cyber';
        this.enableEffects = true;
        
        this.init();
    }
    
    createEmptyGrid() {
        return Array(this.rows).fill(null).map(() => Array(this.cols).fill(0));
    }
    
    init() {
        this.canvas.addEventListener('click', (e) => this.handleCanvasClick(e));
        this.initCellColors();
        this.draw();
        this.updateStats();
    }
    
    initCellColors() {
        for (let row = 0; row < this.rows; row++) {
            this.cellColors[row] = [];
            for (let col = 0; col < this.cols; col++) {
                this.cellColors[row][col] = 0;
            }
        }
    }
    
    handleCanvasClick(event) {
        const rect = this.canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const col = Math.floor(x / this.cellSize);
        const row = Math.floor(y / this.cellSize);
        
        if (row >= 0 && row < this.rows && col >= 0 && col < this.cols) {
            this.grid[row][col] = this.grid[row][col] ? 0 : 1;
            if (this.grid[row][col]) {
                this.cellColors[row][col] = 255;
            }
            this.draw();
            this.updateStats();
        }
    }
    
    countNeighbors(row, col) {
        let count = 0;
        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                if (i === 0 && j === 0) continue;
                const newRow = row + i;
                const newCol = col + j;
                if (newRow >= 0 && newRow < this.rows && newCol >= 0 && newCol < this.cols) {
                    count += this.grid[newRow][newCol];
                }
            }
        }
        return count;
    }
    
    update() {
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                const neighbors = this.countNeighbors(row, col);
                const currentCell = this.grid[row][col];
                
                if (currentCell === 1) {
                    this.nextGrid[row][col] = (neighbors === 2 || neighbors === 3) ? 1 : 0;
                } else {
                    this.nextGrid[row][col] = (neighbors === 3) ? 1 : 0;
                }
                
                if (this.nextGrid[row][col] === 1) {
                    this.cellColors[row][col] = Math.min(255, this.cellColors[row][col] + 50);
                } else {
                    this.cellColors[row][col] = Math.max(0, this.cellColors[row][col] - 10);
                }
            }
        }
        
        [this.grid, this.nextGrid] = [this.nextGrid, this.grid];
        this.generation++;
        document.getElementById('generation').textContent = this.generation;
        this.updateStats();
    }
    
    updateStats() {
        let aliveCount = 0;
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                if (this.grid[row][col]) aliveCount++;
            }
        }
        const totalCells = this.rows * this.cols;
        const density = ((aliveCount / totalCells) * 100).toFixed(1);
        
        document.getElementById('aliveCount').textContent = aliveCount;
        document.getElementById('density').textContent = density + '%';
    }
    
    draw() {
        if (this.enableEffects) {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        } else {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
        
        this.ctx.strokeStyle = 'rgba(0, 255, 136, 0.1)';
        this.ctx.lineWidth = 0.5;
        for (let row = 0; row <= this.rows; row++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, row * this.cellSize);
            this.ctx.lineTo(this.canvas.width, row * this.cellSize);
            this.ctx.stroke();
        }
        for (let col = 0; col <= this.cols; col++) {
            this.ctx.beginPath();
            this.ctx.moveTo(col * this.cellSize, 0);
            this.ctx.lineTo(col * this.cellSize, this.canvas.height);
            this.ctx.stroke();
        }
        
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                if (this.grid[row][col] || (this.enableEffects && this.cellColors[row][col] > 0)) {
                    const intensity = this.cellColors[row][col] / 255;
                    const size = this.cellSize - 2;
                    const offset = (this.cellSize - size) / 2;
                    
                    if (this.grid[row][col]) {
                        if (this.enableEffects) {
                            const gradient = this.ctx.createRadialGradient(
                                col * this.cellSize + this.cellSize / 2,
                                row * this.cellSize + this.cellSize / 2,
                                0,
                                col * this.cellSize + this.cellSize / 2,
                                row * this.cellSize + this.cellSize / 2,
                                this.cellSize / 2
                            );
                            gradient.addColorStop(0, `rgba(0, 255, 136, ${0.8 + intensity * 0.2})`);
                            gradient.addColorStop(1, `rgba(0, 255, 136, ${0.4 + intensity * 0.3})`);
                            this.ctx.fillStyle = gradient;
                            
                            this.ctx.shadowBlur = 10 * intensity;
                            this.ctx.shadowColor = 'rgba(0, 255, 136, 0.8)';
                        } else {
                            this.ctx.fillStyle = '#00ff88';
                            this.ctx.shadowBlur = 0;
                        }
                    } else {
                        this.ctx.fillStyle = `rgba(0, 255, 136, ${intensity * 0.3})`;
                        this.ctx.shadowBlur = 0;
                    }
                    
                    this.ctx.fillRect(
                        col * this.cellSize + offset,
                        row * this.cellSize + offset,
                        size,
                        size
                    );
                }
            }
        }
        this.ctx.shadowBlur = 0;
    }
    
    animate(currentTime) {
        if (!this.isRunning) return;
        
        const deltaTime = currentTime - this.lastFrameTime;
        const frameInterval = 1000 / this.fps;
        
        if (deltaTime >= frameInterval) {
            this.update();
            this.draw();
            this.lastFrameTime = currentTime - (deltaTime % frameInterval);
        }
        
        this.animationId = requestAnimationFrame((time) => this.animate(time));
    }
    
    start() {
        this.isRunning = true;
        this.lastFrameTime = performance.now();
        this.animate(performance.now());
    }
    
    stop() {
        this.isRunning = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }
    
    clear() {
        this.grid = this.createEmptyGrid();
        this.generation = 0;
        this.initCellColors();
        document.getElementById('generation').textContent = this.generation;
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.draw();
        this.updateStats();
    }
    
    randomize() {
        this.clear();
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                this.grid[row][col] = Math.random() > 0.7 ? 1 : 0;
                if (this.grid[row][col]) {
                    this.cellColors[row][col] = 255;
                }
            }
        }
        this.draw();
        this.updateStats();
    }
    
    loadPattern(pattern) {
        this.clear();
        const centerRow = Math.floor(this.rows / 2);
        const centerCol = Math.floor(this.cols / 2);
        
        switch(pattern) {
            case 'glider':
                const glider = [
                    [0, 1, 0],
                    [0, 0, 1],
                    [1, 1, 1]
                ];
                this.placePattern(glider, centerRow - 1, centerCol - 1);
                break;
                
            case 'blinker':
                const blinker = [
                    [0, 1, 0],
                    [0, 1, 0],
                    [0, 1, 0]
                ];
                this.placePattern(blinker, centerRow - 1, centerCol - 1);
                break;
                
            case 'pulsar':
                const pulsar = [
                    [0,0,1,1,1,0,0,0,1,1,1,0,0],
                    [0,0,0,0,0,0,0,0,0,0,0,0,0],
                    [1,0,0,0,0,1,0,1,0,0,0,0,1],
                    [1,0,0,0,0,1,0,1,0,0,0,0,1],
                    [1,0,0,0,0,1,0,1,0,0,0,0,1],
                    [0,0,1,1,1,0,0,0,1,1,1,0,0],
                    [0,0,0,0,0,0,0,0,0,0,0,0,0],
                    [0,0,1,1,1,0,0,0,1,1,1,0,0],
                    [1,0,0,0,0,1,0,1,0,0,0,0,1],
                    [1,0,0,0,0,1,0,1,0,0,0,0,1],
                    [1,0,0,0,0,1,0,1,0,0,0,0,1],
                    [0,0,0,0,0,0,0,0,0,0,0,0,0],
                    [0,0,1,1,1,0,0,0,1,1,1,0,0]
                ];
                this.placePattern(pulsar, centerRow - 6, centerCol - 6);
                break;
                
            case 'gun':
                const gun = [
                    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0],
                    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0,0,0,0,0],
                    [0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1],
                    [0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,1,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1],
                    [1,1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
                    [1,1,0,0,0,0,0,0,0,0,1,0,0,0,1,0,1,1,0,0,0,0,1,0,1,0,0,0,0,0,0,0,0,0,0,0],
                    [0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0],
                    [0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
                    [0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
                ];
                this.placePattern(gun, centerRow - 4, 5);
                break;
        }
        
        this.draw();
        this.updateStats();
    }
    
    placePattern(pattern, startRow, startCol) {
        for (let row = 0; row < pattern.length; row++) {
            for (let col = 0; col < pattern[row].length; col++) {
                const gridRow = startRow + row;
                const gridCol = startCol + col;
                if (gridRow >= 0 && gridRow < this.rows && gridCol >= 0 && gridCol < this.cols) {
                    this.grid[gridRow][gridCol] = pattern[row][col];
                    if (pattern[row][col]) {
                        this.cellColors[gridRow][gridCol] = 255;
                    }
                }
            }
        }
    }
    
    setSpeed(fps) {
        this.fps = fps;
    }
    
    setEffects(enabled) {
        this.enableEffects = enabled;
        this.draw();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const game = new LifeGame('gameCanvas');
    
    document.getElementById('startBtn').addEventListener('click', () => {
        game.start();
        document.getElementById('startBtn').disabled = true;
        document.getElementById('stopBtn').disabled = false;
    });
    
    document.getElementById('stopBtn').addEventListener('click', () => {
        game.stop();
        document.getElementById('startBtn').disabled = false;
        document.getElementById('stopBtn').disabled = true;
    });
    
    document.getElementById('clearBtn').addEventListener('click', () => {
        game.stop();
        game.clear();
        document.getElementById('startBtn').disabled = false;
        document.getElementById('stopBtn').disabled = true;
    });
    
    document.getElementById('randomBtn').addEventListener('click', () => {
        game.stop();
        game.randomize();
        document.getElementById('startBtn').disabled = false;
        document.getElementById('stopBtn').disabled = true;
    });
    
    document.querySelectorAll('.pattern-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            game.stop();
            game.loadPattern(btn.dataset.pattern);
            document.getElementById('startBtn').disabled = false;
            document.getElementById('stopBtn').disabled = true;
        });
    });
    
    const speedSlider = document.getElementById('speedSlider');
    const speedValue = document.getElementById('speedValue');
    
    speedSlider.addEventListener('input', (e) => {
        const fps = parseInt(e.target.value);
        game.setSpeed(fps);
        speedValue.textContent = fps + ' FPS';
    });
    
    const effectToggle = document.getElementById('effectToggle');
    effectToggle.addEventListener('change', (e) => {
        game.setEffects(e.target.checked);
    });
});