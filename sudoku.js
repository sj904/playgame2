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

    generateSolution() {
        const board = Array(81).fill(0);
        this.solveSudoku(board);
        return board;
    }

    solveSudoku(board) {
        const emptyCell = this.findEmptyCell(board);
        if (!emptyCell) return true;

        const numbers = this.shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9]);
        
        for (const num of numbers) {
            if (this.isValidPlacement(board, emptyCell, num)) {
                board[emptyCell] = num;
                
                if (this.solveSudoku(board)) {
                    return true;
                }
                
                board[emptyCell] = 0;
            }
        }
        
        return false;
    }

    findEmptyCell(board) {
        for (let i = 0; i < 81; i++) {
            if (board[i] === 0) return i;
        }
        return null;
    }

    isValidPlacement(board, index, num) {
        const row = Math.floor(index / 9);
        const col = index % 9;

        for (let i = 0; i < 9; i++) {
            if (board[row * 9 + i] === num) return false;
            if (board[i * 9 + col] === num) return false;
        }

        const boxRow = Math.floor(row / 3) * 3;
        const boxCol = Math.floor(col / 3) * 3;
        
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                if (board[(boxRow + i) * 9 + (boxCol + j)] === num) return false;
            }
        }

        return true;
    }

    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    generatePuzzle(difficulty) {
        this.solution = this.generateSolution();
        this.board = [...this.solution];
        
        let cellsToRemove;
        let minGivenPerRow;
        let minGivenPerCol;
        let minGivenPerBox;
        
        switch (difficulty) {
            case 'easy':
                cellsToRemove = 35;
                minGivenPerRow = 4;
                minGivenPerCol = 4;
                minGivenPerBox = 3;
                break;
            case 'medium':
                cellsToRemove = 45;
                minGivenPerRow = 3;
                minGivenPerCol = 3;
                minGivenPerBox = 2;
                break;
            case 'hard':
                cellsToRemove = 55;
                minGivenPerRow = 2;
                minGivenPerCol = 2;
                minGivenPerBox = 1;
                break;
            default:
                cellsToRemove = 35;
                minGivenPerRow = 4;
                minGivenPerCol = 4;
                minGivenPerBox = 3;
        }

        const givenCounts = {
            row: Array(9).fill(9),
            col: Array(9).fill(9),
            box: Array(9).fill(9)
        };

        const indices = this.shuffleArray(Array.from({ length: 81 }, (_, i) => i));
        
        let removed = 0;
        for (const index of indices) {
            if (removed >= cellsToRemove) break;
            
            const row = Math.floor(index / 9);
            const col = index % 9;
            const box = Math.floor(row / 3) * 3 + Math.floor(col / 3);
            
            if (givenCounts.row[row] <= minGivenPerRow) continue;
            if (givenCounts.col[col] <= minGivenPerCol) continue;
            if (givenCounts.box[box] <= minGivenPerBox) continue;
            
            const temp = this.board[index];
            this.board[index] = 0;
            
            const testBoard = [...this.board];
            const solutions = this.countSolutions(testBoard);
            
            if (solutions === 1) {
                removed++;
                givenCounts.row[row]--;
                givenCounts.col[col]--;
                givenCounts.box[box]--;
            } else {
                this.board[index] = temp;
            }
        }

        console.log(`难度: ${difficulty}, 移除数字: ${removed}, 剩余数字: ${81 - removed}`);
        console.log(`每行最少数字: ${Math.min(...givenCounts.row)}`);
        console.log(`每列最少数字: ${Math.min(...givenCounts.col)}`);
        console.log(`每宫最少数字: ${Math.min(...givenCounts.box)}`);

        this.initialBoard = [...this.board];
    }

    countSolutions(board) {
        const emptyCell = this.findEmptyCell(board);
        if (!emptyCell) return 1;

        let count = 0;
        for (let num = 1; num <= 9; num++) {
            if (this.isValidPlacement(board, emptyCell, num)) {
                board[emptyCell] = num;
                count += this.countSolutions(board);
                board[emptyCell] = 0;
                
                if (count > 1) return count;
            }
        }
        
        return count;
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
