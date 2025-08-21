// Chess piece Unicode symbols
const PIECES = {
    white: {
        king: '♔',
        queen: '♕',
        rook: '♖',
        bishop: '♗',
        knight: '♘',
        pawn: '♙'
    },
    black: {
        king: '♚',
        queen: '♛',
        rook: '♜',
        bishop: '♝',
        knight: '♞',
        pawn: '♟'
    }
};

// Piece class definitions
class Piece {
    constructor(color, type, row, col) {
        this.color = color;
        this.type = type;
        this.row = row;
        this.col = col;
        this.hasMoved = false;
    }

    getSymbol() {
        return PIECES[this.color][this.type];
    }

    isValidMove(toRow, toCol, board) {
        // Override in subclasses
        return false;
    }

    getValidMoves(board) {
        const moves = [];
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                if (this.isValidMove(row, col, board)) {
                    moves.push([row, col]);
                }
            }
        }
        return moves;
    }
}

class Pawn extends Piece {
    constructor(color, row, col) {
        super(color, 'pawn', row, col);
    }

    isValidMove(toRow, toCol, board) {
        const direction = this.color === 'white' ? -1 : 1;
        const startRow = this.color === 'white' ? 6 : 1;
        const rowDiff = toRow - this.row;
        const colDiff = Math.abs(toCol - this.col);

        // Forward move
        if (toCol === this.col && !board[toRow][toCol]) {
            if (rowDiff === direction) return true;
            if (this.row === startRow && rowDiff === 2 * direction) return true;
        }

        // Diagonal capture
        if (colDiff === 1 && rowDiff === direction && board[toRow][toCol] && 
            board[toRow][toCol].color !== this.color) {
            return true;
        }

        return false;
    }
}

class Rook extends Piece {
    constructor(color, row, col) {
        super(color, 'rook', row, col);
    }

    isValidMove(toRow, toCol, board) {
        if (toRow === this.row || toCol === this.col) {
            return this.isPathClear(toRow, toCol, board);
        }
        return false;
    }

    isPathClear(toRow, toCol, board) {
        const rowStep = toRow > this.row ? 1 : toRow < this.row ? -1 : 0;
        const colStep = toCol > this.col ? 1 : toCol < this.col ? -1 : 0;
        
        let currentRow = this.row + rowStep;
        let currentCol = this.col + colStep;
        
        while (currentRow !== toRow || currentCol !== toCol) {
            if (board[currentRow][currentCol]) return false;
            currentRow += rowStep;
            currentCol += colStep;
        }
        
        return !board[toRow][toCol] || board[toRow][toCol].color !== this.color;
    }
}

class Knight extends Piece {
    constructor(color, row, col) {
        super(color, 'knight', row, col);
    }

    isValidMove(toRow, toCol, board) {
        const rowDiff = Math.abs(toRow - this.row);
        const colDiff = Math.abs(toCol - this.col);
        
        if ((rowDiff === 2 && colDiff === 1) || (rowDiff === 1 && colDiff === 2)) {
            return !board[toRow][toCol] || board[toRow][toCol].color !== this.color;
        }
        return false;
    }
}

class Bishop extends Piece {
    constructor(color, row, col) {
        super(color, 'bishop', row, col);
    }

    isValidMove(toRow, toCol, board) {
        const rowDiff = Math.abs(toRow - this.row);
        const colDiff = Math.abs(toCol - this.col);
        
        if (rowDiff === colDiff && rowDiff > 0) {
            return this.isPathClear(toRow, toCol, board);
        }
        return false;
    }

    isPathClear(toRow, toCol, board) {
        const rowStep = toRow > this.row ? 1 : -1;
        const colStep = toCol > this.col ? 1 : -1;
        
        let currentRow = this.row + rowStep;
        let currentCol = this.col + colStep;
        
        while (currentRow !== toRow || currentCol !== toCol) {
            if (board[currentRow][currentCol]) return false;
            currentRow += rowStep;
            currentCol += colStep;
        }
        
        return !board[toRow][toCol] || board[toRow][toCol].color !== this.color;
    }
}

class Queen extends Piece {
    constructor(color, row, col) {
        super(color, 'queen', row, col);
    }

    isValidMove(toRow, toCol, board) {
        const rook = new Rook(this.color, this.row, this.col);
        const bishop = new Bishop(this.color, this.row, this.col);
        return rook.isValidMove(toRow, toCol, board) || bishop.isValidMove(toRow, toCol, board);
    }
}

class King extends Piece {
    constructor(color, row, col) {
        super(color, 'king', row, col);
    }

    isValidMove(toRow, toCol, board) {
        const rowDiff = Math.abs(toRow - this.row);
        const colDiff = Math.abs(toCol - this.col);
        
        if (rowDiff <= 1 && colDiff <= 1 && (rowDiff + colDiff > 0)) {
            return !board[toRow][toCol] || board[toRow][toCol].color !== this.color;
        }
        return false;
    }
}

// Main Chess Game class
class ChessGame {
    constructor() {
        this.board = this.createEmptyBoard();
        this.currentPlayer = 'white';
        this.selectedSquare = null;
        this.gameStatus = 'active';
        this.moveHistory = [];
        this.initializeBoard();
        this.renderBoard();
        this.updateDisplay();
    }

    createEmptyBoard() {
        return Array(8).fill(null).map(() => Array(8).fill(null));
    }

    initializeBoard() {
        // Place pawns
        for (let col = 0; col < 8; col++) {
            this.board[1][col] = new Pawn('black', 1, col);
            this.board[6][col] = new Pawn('white', 6, col);
        }

        // Place other pieces
        const pieceOrder = [Rook, Knight, Bishop, Queen, King, Bishop, Knight, Rook];
        for (let col = 0; col < 8; col++) {
            this.board[0][col] = new pieceOrder[col]('black', 0, col);
            this.board[7][col] = new pieceOrder[col]('white', 7, col);
        }
    }

    renderBoard() {
        const boardElement = document.getElementById('chessBoard');
        boardElement.innerHTML = '';

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const square = document.createElement('div');
                square.className = `square ${(row + col) % 2 === 0 ? 'light' : 'dark'}`;
                square.dataset.row = row;
                square.dataset.col = col;
                
                const piece = this.board[row][col];
                if (piece) {
                    const pieceElement = document.createElement('span');
                    pieceElement.className = 'piece';
                    pieceElement.textContent = piece.getSymbol();
                    pieceElement.draggable = true;
                    square.appendChild(pieceElement);
                }

                square.addEventListener('click', (e) => this.handleSquareClick(row, col));
                square.addEventListener('dragover', (e) => e.preventDefault());
                square.addEventListener('drop', (e) => this.handleDrop(e, row, col));
                
                if (piece) {
                    square.addEventListener('dragstart', (e) => this.handleDragStart(e, row, col));
                }

                boardElement.appendChild(square);
            }
        }
    }

    handleSquareClick(row, col) {
        if (this.gameStatus !== 'active' && this.gameStatus !== 'check') return;

        const piece = this.board[row][col];
        
        if (this.selectedSquare) {
            const [selectedRow, selectedCol] = this.selectedSquare;
            
            if (selectedRow === row && selectedCol === col) {
                // Deselect
                this.selectedSquare = null;
                this.clearHighlights();
            } else if (this.isValidMove(selectedRow, selectedCol, row, col)) {
                // Make move
                this.makeMove(selectedRow, selectedCol, row, col);
                this.selectedSquare = null;
                this.clearHighlights();
            } else if (piece && piece.color === this.currentPlayer) {
                // Select new piece
                this.selectedSquare = [row, col];
                this.highlightValidMoves(row, col);
            } else {
                // Invalid move
                this.selectedSquare = null;
                this.clearHighlights();
            }
        } else if (piece && piece.color === this.currentPlayer) {
            // Select piece
            this.selectedSquare = [row, col];
            this.highlightValidMoves(row, col);
        }
    }

    handleDragStart(e, row, col) {
        const piece = this.board[row][col];
        if (!piece || piece.color !== this.currentPlayer || (this.gameStatus !== 'active' && this.gameStatus !== 'check')) {
            e.preventDefault();
            return;
        }
        
        this.selectedSquare = [row, col];
        e.target.classList.add('dragging');
        this.highlightValidMoves(row, col);
    }

    handleDrop(e, row, col) {
        e.preventDefault();
        
        if (this.selectedSquare) {
            const [selectedRow, selectedCol] = this.selectedSquare;
            
            if (this.isValidMove(selectedRow, selectedCol, row, col)) {
                this.makeMove(selectedRow, selectedCol, row, col);
            }
            
            this.selectedSquare = null;
            this.clearHighlights();
        }
        
        // Remove dragging class from all pieces
        document.querySelectorAll('.piece').forEach(p => p.classList.remove('dragging'));
    }

    isValidMove(fromRow, fromCol, toRow, toCol) {
        const piece = this.board[fromRow][fromCol];
        if (!piece || piece.color !== this.currentPlayer) return false;
        
        if (!piece.isValidMove(toRow, toCol, this.board)) return false;
        
        // Check if move would leave king in check
        return !this.wouldLeaveKingInCheck(fromRow, fromCol, toRow, toCol);
    }

    makeMove(fromRow, fromCol, toRow, toCol) {
        const piece = this.board[fromRow][fromCol];
        const capturedPiece = this.board[toRow][toCol];
        
        // Save move for history
        this.moveHistory.push({
            from: [fromRow, fromCol],
            to: [toRow, toCol],
            piece: piece,
            captured: capturedPiece,
            hadMoved: piece.hasMoved
        });
        
        // Make the move
        this.board[toRow][toCol] = piece;
        this.board[fromRow][fromCol] = null;
        piece.row = toRow;
        piece.col = toCol;
        piece.hasMoved = true;
        
        // Check for pawn promotion
        if (piece.type === 'pawn' && (toRow === 0 || toRow === 7)) {
            this.board[toRow][toCol] = new Queen(piece.color, toRow, toCol);
        }
        
        // Switch players
        this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';
        
        // Check game status
        this.checkGameStatus();
        
        // Re-render and update display
        this.renderBoard();
        this.updateDisplay();
    }

    wouldLeaveKingInCheck(fromRow, fromCol, toRow, toCol) {
        // Make temporary move
        const piece = this.board[fromRow][fromCol];
        const capturedPiece = this.board[toRow][toCol];
        
        this.board[toRow][toCol] = piece;
        this.board[fromRow][fromCol] = null;
        
        const inCheck = this.isKingInCheck(piece.color);
        
        // Undo temporary move
        this.board[fromRow][fromCol] = piece;
        this.board[toRow][toCol] = capturedPiece;
        
        return inCheck;
    }

    isKingInCheck(color) {
        // Find king
        let kingRow, kingCol;
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.type === 'king' && piece.color === color) {
                    kingRow = row;
                    kingCol = col;
                    break;
                }
            }
        }
        
        // Check if any opponent piece can attack the king
        const opponentColor = color === 'white' ? 'black' : 'white';
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === opponentColor) {
                    if (piece.isValidMove(kingRow, kingCol, this.board)) {
                        return true;
                    }
                }
            }
        }
        
        return false;
    }

    checkGameStatus() {
        const inCheck = this.isKingInCheck(this.currentPlayer);
        const hasValidMoves = this.hasValidMoves(this.currentPlayer);
        
        if (!hasValidMoves) {
            if (inCheck) {
                this.gameStatus = this.currentPlayer === 'white' ? 'black_wins' : 'white_wins';
            } else {
                this.gameStatus = 'stalemate';
            }
        } else if (inCheck) {
            this.gameStatus = 'check';
        } else {
            this.gameStatus = 'active';
        }
    }

    hasValidMoves(color) {
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === color) {
                    const validMoves = piece.getValidMoves(this.board);
                    for (const [toRow, toCol] of validMoves) {
                        if (!this.wouldLeaveKingInCheck(row, col, toRow, toCol)) {
                            return true;
                        }
                    }
                }
            }
        }
        return false;
    }

    highlightValidMoves(row, col) {
        this.clearHighlights();
        
        const piece = this.board[row][col];
        if (!piece) return;
        
        // Highlight selected square
        const selectedSquare = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        selectedSquare.classList.add('selected');
        
        // Highlight valid moves
        const validMoves = piece.getValidMoves(this.board);
        for (const [toRow, toCol] of validMoves) {
            if (!this.wouldLeaveKingInCheck(row, col, toRow, toCol)) {
                const square = document.querySelector(`[data-row="${toRow}"][data-col="${toCol}"]`);
                square.classList.add('valid-move');
            }
        }
    }

    clearHighlights() {
        document.querySelectorAll('.square').forEach(square => {
            square.classList.remove('highlighted', 'valid-move', 'selected');
        });
    }

    updateDisplay() {
        const currentPlayerElement = document.getElementById('currentPlayer');
        const gameStatusElement = document.getElementById('gameStatus');
        const undoBtn = document.getElementById('undoBtn');
        
        currentPlayerElement.textContent = `${this.currentPlayer.charAt(0).toUpperCase() + this.currentPlayer.slice(1)}'s Turn`;
        
        switch (this.gameStatus) {
            case 'check':
                gameStatusElement.textContent = `${this.currentPlayer.charAt(0).toUpperCase() + this.currentPlayer.slice(1)} is in check!`;
                break;
            case 'white_wins':
                gameStatusElement.textContent = 'Checkmate! White wins!';
                currentPlayerElement.textContent = 'Game Over';
                break;
            case 'black_wins':
                gameStatusElement.textContent = 'Checkmate! Black wins!';
                currentPlayerElement.textContent = 'Game Over';
                break;
            case 'stalemate':
                gameStatusElement.textContent = 'Stalemate! It\'s a draw!';
                currentPlayerElement.textContent = 'Game Over';
                break;
            default:
                gameStatusElement.textContent = 'Game in progress';
        }
        
        undoBtn.disabled = this.moveHistory.length === 0;
    }

    undoMove() {
        if (this.moveHistory.length === 0) return;
        
        const lastMove = this.moveHistory.pop();
        const { from, to, piece, captured, hadMoved } = lastMove;
        
        // Restore piece position
        this.board[from[0]][from[1]] = piece;
        this.board[to[0]][to[1]] = captured;
        piece.row = from[0];
        piece.col = from[1];
        piece.hasMoved = hadMoved;
        
        // Switch back to previous player
        this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';
        
        // Update game status
        this.gameStatus = 'active';
        this.checkGameStatus();
        
        // Re-render and update display
        this.renderBoard();
        this.updateDisplay();
    }

    resetGame() {
        this.board = this.createEmptyBoard();
        this.currentPlayer = 'white';
        this.selectedSquare = null;
        this.gameStatus = 'active';
        this.moveHistory = [];
        this.initializeBoard();
        this.renderBoard();
        this.updateDisplay();
    }
}

// Initialize the game
let game;
window.addEventListener('DOMContentLoaded', () => {
    game = new ChessGame();
});
