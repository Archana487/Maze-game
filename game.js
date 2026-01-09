class MazeGame {
    constructor(rows = 20, cols = 20) {
        this.rows = rows;
        this.cols = cols;
        this.grid = [];
        this.startPos = { r: 5, c: 5 };
        this.endPos = { r: 15, c: 15 };
        this.isDrawing = false;
        this.isMovingStart = false;
        this.isMovingEnd = false;
        this.isAnimating = false;
        this.nodesVisitedCount = 0;

        this.init();
    }

    init() {
        this.createGrid();
        this.setupEventListeners();
    }

    createGrid() {
        const gridElement = document.getElementById('grid');
        gridElement.style.gridTemplateRows = `repeat(${this.rows}, 1fr)`;
        gridElement.style.gridTemplateColumns = `repeat(${this.cols}, 1fr)`;
        gridElement.innerHTML = '';

        for (let r = 0; r < this.rows; r++) {
            this.grid[r] = [];
            for (let c = 0; c < this.cols; c++) {
                const cell = document.createElement('div');
                cell.classList.add('cell');
                cell.dataset.r = r;
                cell.dataset.c = c;
                
                if (r === this.startPos.r && c === this.startPos.c) {
                    cell.classList.add('start');
                    cell.textContent = 'S';
                    cell.style.display = 'flex';
                    cell.style.justifyContent = 'center';
                    cell.style.alignItems = 'center';
                    cell.style.fontWeight = '800';
                } else if (r === this.endPos.r && c === this.endPos.c) {
                    cell.classList.add('end');
                    cell.textContent = 'G';
                    cell.style.display = 'flex';
                    cell.style.justifyContent = 'center';
                    cell.style.alignItems = 'center';
                    cell.style.fontWeight = '800';
                }

                gridElement.appendChild(cell);
                this.grid[r][c] = {
                    element: cell,
                    isWall: false,
                    isVisited: false,
                    parent: null
                };
            }
        }
    }

    setupEventListeners() {
        const gridElement = document.getElementById('grid');

        gridElement.addEventListener('mousedown', (e) => {
            const cell = e.target.closest('.cell');
            if (!cell || this.isAnimating) return;

            const r = parseInt(cell.dataset.r);
            const c = parseInt(cell.dataset.c);

            if (r === this.startPos.r && c === this.startPos.c) {
                this.isMovingStart = true;
            } else if (r === this.endPos.r && c === this.endPos.c) {
                this.isMovingEnd = true;
            } else {
                this.isDrawing = true;
                this.toggleWall(r, c);
            }
        });

        window.addEventListener('mousemove', (e) => {
            if (this.isAnimating) return;
            const cell = e.target.closest('.cell');
            if (!cell) return;

            const r = parseInt(cell.dataset.r);
            const c = parseInt(cell.dataset.c);

            if (this.isDrawing) {
                this.toggleWall(r, c, true);
            } else if (this.isMovingStart) {
                this.movePoint(r, c, 'start');
            } else if (this.isMovingEnd) {
                this.movePoint(r, c, 'end');
            }
        });

        window.addEventListener('mouseup', () => {
            this.isDrawing = false;
            this.isMovingStart = false;
            this.isMovingEnd = false;
        });

        document.getElementById('start-btn').addEventListener('click', () => this.visualize());
        document.getElementById('reset-btn').addEventListener('click', () => this.reset(true));
        document.getElementById('random-maze').addEventListener('click', () => this.generateRandomMaze());
    }

    toggleWall(r, c, forceWall = false) {
        if ((r === this.startPos.r && c === this.startPos.c) || 
            (r === this.endPos.r && c === this.endPos.c)) return;

        const cell = this.grid[r][c];
        if (forceWall) {
            cell.isWall = true;
            cell.element.classList.add('wall');
        } else {
            cell.isWall = !cell.isWall;
            cell.element.classList.toggle('wall', cell.isWall);
        }
    }

    movePoint(r, c, type) {
        if (this.grid[r][c].isWall) return;

        if (type === 'start') {
            if (r === this.endPos.r && c === this.endPos.c) return;
            this.grid[this.startPos.r][this.startPos.c].element.classList.remove('start');
            this.grid[this.startPos.r][this.startPos.c].element.textContent = '';
            this.startPos = { r, c };
            this.grid[r][c].element.classList.add('start');
            this.grid[r][c].element.textContent = 'S';
            this.grid[r][c].element.style.display = 'flex';
            this.grid[r][c].element.style.justifyContent = 'center';
            this.grid[r][c].element.style.alignItems = 'center';
        } else {
            if (r === this.startPos.r && c === this.startPos.c) return;
            this.grid[this.endPos.r][this.endPos.c].element.classList.remove('end');
            this.grid[this.endPos.r][this.endPos.c].element.textContent = '';
            this.endPos = { r, c };
            this.grid[r][c].element.classList.add('end');
            this.grid[r][c].element.textContent = 'G';
            this.grid[r][c].element.style.display = 'flex';
            this.grid[r][c].element.style.justifyContent = 'center';
            this.grid[r][c].element.style.alignItems = 'center';
        }
    }

    reset(clearWalls = false) {
        if (this.isAnimating) return;
        this.nodesVisitedCount = 0;
        document.getElementById('nodes-visited').textContent = '0';
        document.getElementById('path-length').textContent = '0';
        document.getElementById('exec-time').textContent = '0ms';

        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                const cell = this.grid[r][c];
                cell.isVisited = false;
                cell.parent = null;
                cell.element.classList.remove('visited-bfs', 'visited-dfs', 'path');
                if (clearWalls) {
                    cell.isWall = false;
                    cell.element.classList.remove('wall');
                }
            }
        }
    }

    generateRandomMaze() {
        this.reset(true);
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                if (Math.random() < 0.3) {
                    this.toggleWall(r, c, true);
                }
            }
        }
    }

    async visualize() {
        if (this.isAnimating) return;
        this.reset();
        this.isAnimating = true;

        const algorithm = document.getElementById('algorithm').value;
        const startTime = performance.now();
        
        let visitedOrder = [];
        let path = [];

        if (algorithm === 'bfs') {
            const result = this.bfs();
            visitedOrder = result.visitedOrder;
            path = result.path;
        } else {
            const result = this.dfs();
            visitedOrder = result.visitedOrder;
            path = result.path;
        }

        const endTime = performance.now();
        document.getElementById('exec-time').textContent = `${(endTime - startTime).toFixed(2)}ms`;

        await this.animateVisited(visitedOrder, algorithm);
        if (path.length > 0) {
            await this.animatePath(path);
        } else {
            alert('No path found!');
        }

        this.isAnimating = false;
    }

    bfs() {
        const visitedOrder = [];
        const queue = [this.startPos];
        this.grid[this.startPos.r][this.startPos.c].isVisited = true;

        const dr = [-1, 1, 0, 0];
        const dc = [0, 0, -1, 1];

        while (queue.length > 0) {
            const current = queue.shift();
            visitedOrder.push(current);

            if (current.r === this.endPos.r && current.c === this.endPos.c) {
                return { visitedOrder, path: this.constructPath() };
            }

            for (let i = 0; i < 4; i++) {
                const nr = current.r + dr[i];
                const nc = current.c + dc[i];

                if (this.isValid(nr, nc) && !this.grid[nr][nc].isVisited && !this.grid[nr][nc].isWall) {
                    this.grid[nr][nc].isVisited = true;
                    this.grid[nr][nc].parent = current;
                    queue.push({ r: nr, c: nc });
                }
            }
        }

        return { visitedOrder, path: [] };
    }

    dfs() {
        const visitedOrder = [];
        const stack = [this.startPos];
        
        const dr = [-1, 1, 0, 0];
        const dc = [0, 0, -1, 1];

        while (stack.length > 0) {
            const current = stack.pop();

            if (this.grid[current.r][current.c].isVisited) continue;
            
            this.grid[current.r][current.c].isVisited = true;
            visitedOrder.push(current);

            if (current.r === this.endPos.r && current.c === this.endPos.c) {
                return { visitedOrder, path: this.constructPath() };
            }

            for (let i = 0; i < 4; i++) {
                const nr = current.r + dr[i];
                const nc = current.c + dc[i];

                if (this.isValid(nr, nc) && !this.grid[nr][nc].isVisited && !this.grid[nr][nc].isWall) {
                    this.grid[nr][nc].parent = current;
                    stack.push({ r: nr, c: nc });
                }
            }
        }

        return { visitedOrder, path: [] };
    }

    isValid(r, c) {
        return r >= 0 && r < this.rows && c >= 0 && c < this.cols;
    }

    constructPath() {
        const path = [];
        let curr = this.endPos;
        while (curr) {
            path.push(curr);
            curr = this.grid[curr.r][curr.c].parent;
        }
        return path.reverse();
    }

    async animateVisited(visitedOrder, algorithm) {
        const className = algorithm === 'bfs' ? 'visited-bfs' : 'visited-dfs';
        for (let i = 0; i < visitedOrder.length; i++) {
            const { r, c } = visitedOrder[i];
            if ((r === this.startPos.r && c === this.startPos.c) || 
                (r === this.endPos.r && c === this.endPos.c)) continue;
            
            this.grid[r][c].element.classList.add(className);
            this.nodesVisitedCount++;
            document.getElementById('nodes-visited').textContent = this.nodesVisitedCount;
            await new Promise(r => setTimeout(r, 10));
        }
    }

    async animatePath(path) {
        for (let i = 0; i < path.length; i++) {
            const { r, c } = path[i];
            if ((r === this.startPos.r && c === this.startPos.c) || 
                (r === this.endPos.r && c === this.endPos.c)) continue;
            
            this.grid[r][c].element.classList.add('path');
            document.getElementById('path-length').textContent = i + 1;
            await new Promise(r => setTimeout(r, 30));
        }
        document.getElementById('path-length').textContent = path.length;
    }
}

// Initialize on load
window.addEventListener('load', () => {
    window.game = new MazeGame(25, 25);
});
