class SudokuGame {
    constructor() {
        this.board = [];
        this.solution = [];
        this.initialBoard = [];
        this.selectedCell = null;
        this.mistakes = 0;
        this.timer = 0;
        this.timerInterval = null;
        this.difficulty = 'easy';
        this.gameOver = false;
        
        this.init();
    }

    init() {
        this.createBoard();
        this.bindEvents();
        this.newGame();
    }

    createBoard() {
        const boardElement = document.getElementById('board');
        boardElement.innerHTML = '';
        
        for (let i = 0; i < 81; i++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.index = i;
            cell.addEventListener('click', () => this.selectCell(i));
            boardElement.appendChild(cell);
        }
    }

    bindEvents() {
        document.getElementById('new-game').addEventListener('click', () => this.newGame());
        document.getElementById('hint').addEventListener('click', () => this.getHint());
        document.getElementById('check').addEventListener('click', () => this.checkBoard());
        document.getElementById('reset').addEventListener('click', () => this.resetBoard());
        document.getElementById('difficulty').addEventListener('change', (e) => {
            this.difficulty = e.target.value;
            this.newGame();
        });

        document.querySelectorAll('.number-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const number = parseInt(btn.dataset.number);
                this.fillNumber(number);
            });
        });

        document.addEventListener('keydown', (e) => {
            if (this.gameOver || this.selectedCell === null) return;
            
            if (e.key >= '1' && e.key <= '9') {
                this.fillNumber(parseInt(e.key));
            } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
                this.fillNumber(0);
            } else if (e.key === 'ArrowUp' && this.selectedCell >= 9) {
                this.selectCell(this.selectedCell - 9);
            } else if (e.key === 'ArrowDown' && this.selectedCell < 72) {
                this.selectCell(this.selectedCell + 9);
            } else if (e.key === 'ArrowLeft' && this.selectedCell % 9 !== 0) {
                this.selectCell(this.selectedCell - 1);
            } else if (e.key === 'ArrowRight' && (this.selectedCell + 1) % 9 !== 0) {
                this.selectCell(this.selectedCell + 1);
            }
        });
    }

    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    getSudokuTemplates() {
        return [
            [
                5, 3, 4, 6, 7, 8, 9, 1, 2,
                6, 7, 2, 1, 9, 5, 3, 4, 8,
                1, 9, 8, 3, 4, 2, 5, 6, 7,
                8, 5, 9, 7, 6, 1, 4, 2, 3,
                4, 2, 6, 8, 5, 3, 7, 9, 1,
                7, 1, 3, 9, 2, 4, 8, 5, 6,
                9, 6, 1, 5, 3, 7, 2, 8, 4,
                2, 8, 7, 4, 1, 9, 6, 3, 5,
                3, 4, 5, 2, 8, 6, 1, 7, 9
            ],
            [
                8, 1, 2, 7, 5, 3, 6, 4, 9,
                9, 4, 3, 6, 8, 2, 1, 7, 5,
                6, 7, 5, 4, 9, 1, 2, 8, 3,
                1, 5, 4, 2, 3, 7, 8, 9, 6,
                3, 6, 9, 8, 4, 5, 7, 2, 1,
                2, 8, 7, 1, 6, 9, 5, 3, 4,
                5, 2, 1, 9, 7, 4, 3, 6, 8,
                4, 3, 8, 5, 2, 6, 9, 1, 7,
                7, 9, 6, 3, 1, 8, 4, 5, 2
            ],
            [
                4, 3, 5, 2, 6, 9, 7, 8, 1,
                6, 8, 2, 5, 7, 1, 4, 9, 3,
                1, 9, 7, 8, 3, 4, 5, 6, 2,
                8, 2, 6, 1, 9, 5, 3, 4, 7,
                3, 7, 4, 6, 8, 2, 9, 1, 5,
                9, 5, 1, 7, 4, 3, 6, 2, 8,
                5, 1, 9, 3, 2, 6, 8, 7, 4,
                2, 4, 8, 9, 5, 7, 1, 3, 6,
                7, 6, 3, 4, 1, 8, 2, 5, 9
            ]
        ];
    }

    transformBoard(board) {
        let transformed = [...board];
        
        const numMap = this.shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9]);
        transformed = transformed.map(num => num === 0 ? 0 : numMap[num - 1]);
        
        for (let band = 0; band < 3; band++) {
            const rows = this.shuffleArray([band * 3, band * 3 + 1, band * 3 + 2]);
            const newRows = [];
            for (let r of rows) {
                newRows.push(...transformed.slice(r * 9, r * 9 + 9));
            }
            transformed.splice(band * 27, 27, ...newRows);
        }
        
        for (let stack = 0; stack < 3; stack++) {
            const cols = this.shuffleArray([stack * 3, stack * 3 + 1, stack * 3 + 2]);
            const newBoard = Array(81).fill(0);
            for (let row = 0; row < 9; row++) {
                for (let col = 0; col < 9; col++) {
                    let actualCol = col;
                    if (col >= stack * 3 && col < stack * 3 + 3) {
                        actualCol = cols[col - stack * 3];
                    }
                    newBoard[row * 9 + col] = transformed[row * 9 + actualCol];
                }
            }
            transformed = newBoard;
        }
        
        const bands = this.shuffleArray([0, 1, 2]);
        const newBoard = [];
        for (let band of bands) {
            newBoard.push(...transformed.slice(band * 27, band * 27 + 27));
        }
        transformed = newBoard;
        
        const stacks = this.shuffleArray([0, 1, 2]);
        const finalBoard = Array(81).fill(0);
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                const stack = Math.floor(col / 3);
                const actualStack = stacks[stack];
                const colInStack = col % 3;
                const actualCol = actualStack * 3 + colInStack;
                finalBoard[row * 9 + actualCol] = transformed[row * 9 + col];
            }
        }
        
        return finalBoard;
    }

    generatePuzzle(difficulty) {
        const templates = this.getSudokuTemplates();
        const randomTemplate = templates[Math.floor(Math.random() * templates.length)];
        
        this.solution = this.transformBoard(randomTemplate);
        this.board = [...this.solution];
        
        let cellsToRemove;
        
        switch (difficulty) {
            case 'easy':
                cellsToRemove = 30;
                break;
            case 'medium':
                cellsToRemove = 40;
                break;
            case 'hard':
                cellsToRemove = 50;
                break;
            default:
                cellsToRemove = 30;
        }

        const indices = this.shuffleArray(Array.from({ length: 81 }, (_, i) => i));
        
        let removed = 0;
        for (const index of indices) {
            if (removed >= cellsToRemove) break;
            
            const row = Math.floor(index / 9);
            const col = index % 9;
            
            let rowCount = 0;
            let colCount = 0;
            let boxCount = 0;
            
            for (let i = 0; i < 9; i++) {
                if (this.board[row * 9 + i] !== 0) rowCount++;
                if (this.board[i * 9 + col] !== 0) colCount++;
            }
            
            const boxRow = Math.floor(row / 3) * 3;
            const boxCol = Math.floor(col / 3) * 3;
            for (let i = 0; i < 3; i++) {
                for (let j = 0; j < 3; j++) {
                    if (this.board[(boxRow + i) * 9 + (boxCol + j)] !== 0) boxCount++;
                }
            }
            
            if (rowCount <= 3) continue;
            if (colCount <= 3) continue;
            if (boxCount <= 2) continue;
            
            this.board[index] = 0;
            removed++;
        }

        console.log(`难度: ${difficulty}, 移除数字: ${removed}, 剩余数字: ${81 - removed}`);

        this.initialBoard = [...this.board];
    }

    newGame() {
        this.gameOver = false;
        this.mistakes = 0;
        this.selectedCell = null;
        
        document.getElementById('mistakes').textContent = '0';
        document.getElementById('message').classList.add('hidden');
        
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        this.timer = 0;
        this.updateTimer();
        
        this.generatePuzzle(this.difficulty);
        this.renderBoard();
        this.startTimer();
    }

    renderBoard() {
        const cells = document.querySelectorAll('.cell');
        
        cells.forEach((cell, index) => {
            cell.textContent = this.board[index] === 0 ? '' : this.board[index];
            
            cell.classList.remove('given', 'user-input', 'selected', 'same-number', 'error', 'correct');
            
            if (this.initialBoard[index] !== 0) {
                cell.classList.add('given');
            } else if (this.board[index] !== 0) {
                cell.classList.add('user-input');
            }
        });

        if (this.selectedCell !== null) {
            this.highlightSameNumber();
        }
    }

    selectCell(index) {
        if (this.gameOver) return;

        const cells = document.querySelectorAll('.cell');
        
        cells.forEach(cell => {
            cell.classList.remove('selected', 'same-number');
        });

        this.selectedCell = index;
        cells[index].classList.add('selected');
        
        this.highlightSameNumber();
    }

    highlightSameNumber() {
        if (this.selectedCell === null || this.board[this.selectedCell] === 0) return;

        const cells = document.querySelectorAll('.cell');
        const selectedValue = this.board[this.selectedCell];

        cells.forEach((cell, index) => {
            if (index !== this.selectedCell && this.board[index] === selectedValue) {
                cell.classList.add('same-number');
            }
        });
    }

    fillNumber(number) {
        if (this.gameOver || this.selectedCell === null) return;
        
        if (this.initialBoard[this.selectedCell] !== 0) return;

        const previousValue = this.board[this.selectedCell];
        this.board[this.selectedCell] = number;

        if (number !== 0) {
            if (number !== this.solution[this.selectedCell]) {
                this.mistakes++;
                document.getElementById('mistakes').textContent = this.mistakes;
                
                const cell = document.querySelectorAll('.cell')[this.selectedCell];
                cell.classList.add('error');
                
                setTimeout(() => {
                    cell.classList.remove('error');
                }, 1000);
                
                this.board[this.selectedCell] = previousValue;
            }
        }

        this.renderBoard();
        this.highlightSameNumber();
        this.checkWin();
    }

    getHint() {
        if (this.gameOver) return;

        const emptyIndices = [];
        for (let i = 0; i < 81; i++) {
            if (this.board[i] === 0) {
                emptyIndices.push(i);
            }
        }

        if (emptyIndices.length === 0) return;

        const randomIndex = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
        const correctValue = this.solution[randomIndex];
        
        this.board[randomIndex] = correctValue;
        this.initialBoard[randomIndex] = correctValue;
        
        this.renderBoard();
        this.selectCell(randomIndex);
        this.checkWin();
    }

    checkBoard() {
        if (this.gameOver) return;

        const cells = document.querySelectorAll('.cell');
        let hasError = false;

        cells.forEach((cell, index) => {
            if (this.board[index] !== 0) {
                if (this.board[index] !== this.solution[index]) {
                    cell.classList.add('error');
                    hasError = true;
                } else {
                    cell.classList.add('correct');
                }
            }
        });

        setTimeout(() => {
            cells.forEach(cell => {
                cell.classList.remove('error', 'correct');
            });
        }, 2000);

        if (!hasError) {
            this.showMessage('所有填写的数字都是正确的！', 'success');
        }
    }

    resetBoard() {
        this.board = [...this.initialBoard];
        this.mistakes = 0;
        this.selectedCell = null;
        
        document.getElementById('mistakes').textContent = '0';
        
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        this.timer = 0;
        this.updateTimer();
        this.startTimer();
        
        this.renderBoard();
        document.getElementById('message').classList.add('hidden');
        this.gameOver = false;
    }

    startTimer() {
        this.timerInterval = setInterval(() => {
            this.timer++;
            this.updateTimer();
        }, 1000);
    }

    updateTimer() {
        const minutes = Math.floor(this.timer / 60);
        const seconds = this.timer % 60;
        document.getElementById('timer').textContent = 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    checkWin() {
        for (let i = 0; i < 81; i++) {
            if (this.board[i] !== this.solution[i]) {
                return false;
            }
        }

        this.gameOver = true;
        clearInterval(this.timerInterval);
        this.showWinMessage();
        return true;
    }

    showWinMessage() {
        const messageElement = document.getElementById('message');
        const minutes = Math.floor(this.timer / 60);
        const seconds = this.timer % 60;
        
        messageElement.innerHTML = `
            <h2>🎉 恭喜你！</h2>
            <p>你完成了数独游戏！</p>
            <p>用时：${minutes}分${seconds}秒</p>
            <p>错误次数：${this.mistakes}</p>
            <button onclick="game.newGame()">再来一局</button>
        `;
        
        messageElement.classList.remove('hidden');
    }

    showMessage(text, type) {
        const messageElement = document.getElementById('message');
        
        let color = '#667eea';
        if (type === 'success') color = '#4caf50';
        if (type === 'error') color = '#f44336';
        
        messageElement.innerHTML = `
            <h2 style="color: ${color}">${text}</h2>
            <button onclick="document.getElementById('message').classList.add('hidden')">确定</button>
        `;
        
        messageElement.classList.remove('hidden');
    }
}

const game = new SudokuGame();
