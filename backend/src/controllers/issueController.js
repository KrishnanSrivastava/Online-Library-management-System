const db = require('../config/database');

// Issue a book to a user
const issueBook = async (req, res) => {
    try {
        const { book_id, due_days = 14 } = req.body;
        const user_id = req.user.id;

        // Check if book exists and is available
        const [books] = await db.query(
            'SELECT * FROM books WHERE id = ?',
            [book_id]
        );

        if (books.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Book not found'
            });
        }

        const book = books[0];

        if (book.available_quantity <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Book is not available for issue'
            });
        }

        // Check if user already has this book issued
        const [existingIssue] = await db.query(
            'SELECT * FROM book_issues WHERE user_id = ? AND book_id = ? AND status = "issued"',
            [user_id, book_id]
        );

        if (existingIssue.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'You already have this book issued'
            });
        }

        // Check user's active book limit (max 5)
        const [activeIssues] = await db.query(
            'SELECT COUNT(*) as count FROM book_issues WHERE user_id = ? AND status = "issued"',
            [user_id]
        );

        if (activeIssues[0].count >= 5) {
            return res.status(400).json({
                success: false,
                message: 'You have reached the maximum limit of 5 active books'
            });
        }

        // Calculate due date
        const issue_date = new Date();
        const due_date = new Date(issue_date);
        due_date.setDate(due_date.getDate() + due_days);

        // Create book issue record
        const [result] = await db.query(
            `INSERT INTO book_issues (user_id, book_id, issue_date, due_date, status) 
             VALUES (?, ?, ?, ?, 'issued')`,
            [user_id, book_id, issue_date, due_date]
        );

        // Update book available quantity
        await db.query(
            'UPDATE books SET available_quantity = available_quantity - 1 WHERE id = ?',
            [book_id]
        );

        res.status(201).json({
            success: true,
            message: 'Book issued successfully',
            issue: {
                id: result.insertId,
                book_id,
                issue_date: issue_date.toISOString().split('T')[0],
                due_date: due_date.toISOString().split('T')[0]
            }
        });
    } catch (error) {
        console.error('Issue book error:', error);
        res.status(500).json({
            success: false,
            message: 'Error issuing book'
        });
    }
};

// Return a book
const returnBook = async (req, res) => {
    try {
        const { issue_id } = req.body;
        const user_id = req.user.id;

        // Get issue details
        const [issues] = await db.query(
            'SELECT * FROM book_issues WHERE id = ? AND user_id = ?',
            [issue_id, user_id]
        );

        if (issues.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Issue record not found'
            });
        }

        const issue = issues[0];

        if (issue.status === 'returned') {
            return res.status(400).json({
                success: false,
                message: 'Book has already been returned'
            });
        }

        const return_date = new Date();
        const due_date = new Date(issue.due_date);

        // Calculate fine if overdue
        let fine_amount = 0;
        let is_overdue = false;

        if (return_date > due_date) {
            is_overdue = true;
            const diff_time = Math.abs(return_date - due_date);
            const diff_days = Math.ceil(diff_time / (1000 * 60 * 60 * 24));
            fine_amount = diff_days * 5; // ₹5 per day
        }

        // Update issue record
        await db.query(
            `UPDATE book_issues 
             SET return_date = ?, status = ?, fine_amount = ? 
             WHERE id = ?`,
            [return_date, is_overdue ? 'overdue' : 'returned', fine_amount, issue_id]
        );

        // Update book available quantity
        await db.query(
            'UPDATE books SET available_quantity = available_quantity + 1 WHERE id = ?',
            [issue.book_id]
        );

        res.json({
            success: true,
            message: 'Book returned successfully',
            fine_amount,
            is_overdue
        });
    } catch (error) {
        console.error('Return book error:', error);
        res.status(500).json({
            success: false,
            message: 'Error returning book'
        });
    }
};

// Get user's borrowed books
const getUserBorrowedBooks = async (req, res) => {
    try {
        const user_id = req.user.id;

        const [issues] = await db.query(
            `SELECT bi.*, b.title, b.author, b.isbn, b.cover_image 
             FROM book_issues bi 
             JOIN books b ON bi.book_id = b.id 
             WHERE bi.user_id = ? AND bi.status = 'issued'
             ORDER BY bi.due_date ASC`,
            [user_id]
        );

        res.json({
            success: true,
            borrowed_books: issues
        });
    } catch (error) {
        console.error('Get borrowed books error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching borrowed books'
        });
    }
};

// Get user's borrow history
const getUserBorrowHistory = async (req, res) => {
    try {
        const user_id = req.user.id;
        const { page = 1, limit = 10 } = req.query;
        const offset = (page - 1) * limit;

        // Count total records
        const [countResult] = await db.query(
            'SELECT COUNT(*) as total FROM book_issues WHERE user_id = ?',
            [user_id]
        );
        const total = countResult[0].total;

        const [issues] = await db.query(
            `SELECT bi.*, b.title, b.author, b.isbn, b.cover_image 
             FROM book_issues bi 
             JOIN books b ON bi.book_id = b.id 
             WHERE bi.user_id = ?
             ORDER BY bi.issue_date DESC
             LIMIT ? OFFSET ?`,
            [user_id, parseInt(limit), offset]
        );

        res.json({
            success: true,
            history: issues,
            pagination: {
                current_page: parseInt(page),
                per_page: parseInt(limit),
                total,
                total_pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Get borrow history error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching borrow history'
        });
    }
};

// Get user's fine status
const getUserFineStatus = async (req, res) => {
    try {
        const user_id = req.user.id;

        const [fines] = await db.query(
            `SELECT bi.id, bi.book_id, b.title, bi.fine_amount, bi.return_date, bi.fine_paid
             FROM book_issues bi
             JOIN books b ON bi.book_id = b.id
             WHERE bi.user_id = ? AND bi.fine_amount > 0 AND bi.fine_paid = FALSE
             ORDER BY bi.return_date DESC`,
            [user_id]
        );

        const [totalResult] = await db.query(
            `SELECT SUM(fine_amount) as total_fine
             FROM book_issues
             WHERE user_id = ? AND fine_amount > 0 AND fine_paid = FALSE`,
            [user_id]
        );

        res.json({
            success: true,
            unpaid_fines: fines,
            total_unpaid_fine: totalResult[0].total_fine || 0
        });
    } catch (error) {
        console.error('Get fine status error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching fine status'
        });
    }
};

// Pay fine
const payFine = async (req, res) => {
    try {
        const { issue_id, payment_method = 'cash' } = req.body;
        const user_id = req.user.id;

        // Get issue details
        const [issues] = await db.query(
            'SELECT * FROM book_issues WHERE id = ? AND user_id = ?',
            [issue_id, user_id]
        );

        if (issues.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Issue record not found'
            });
        }

        const issue = issues[0];

        if (issue.fine_amount <= 0 || issue.fine_paid) {
            return res.status(400).json({
                success: false,
                message: 'No fine to pay or fine already paid'
            });
        }

        // Record fine payment
        await db.query(
            `INSERT INTO fine_collection (issue_id, user_id, amount, payment_method)
             VALUES (?, ?, ?, ?)`,
            [issue_id, user_id, issue.fine_amount, payment_method]
        );

        // Mark fine as paid
        await db.query(
            'UPDATE book_issues SET fine_paid = TRUE WHERE id = ?',
            [issue_id]
        );

        res.json({
            success: true,
            message: 'Fine paid successfully',
            amount: issue.fine_amount
        });
    } catch (error) {
        console.error('Pay fine error:', error);
        res.status(500).json({
            success: false,
            message: 'Error paying fine'
        });
    }
};

// Get all active issues (Admin only)
const getAllActiveIssues = async (req, res) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        const offset = (page - 1) * limit;

        // Count total records
        const [countResult] = await db.query(
            'SELECT COUNT(*) as total FROM book_issues WHERE status = "issued"'
        );
        const total = countResult[0].total;

        const [issues] = await db.query(
            `SELECT bi.*, u.name as user_name, u.email as user_email, b.title, b.author
             FROM book_issues bi
             JOIN users u ON bi.user_id = u.id
             JOIN books b ON bi.book_id = b.id
             WHERE bi.status = 'issued'
             ORDER BY bi.due_date ASC
             LIMIT ? OFFSET ?`,
            [parseInt(limit), offset]
        );

        res.json({
            success: true,
            issues,
            pagination: {
                current_page: parseInt(page),
                per_page: parseInt(limit),
                total,
                total_pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Get active issues error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching active issues'
        });
    }
};

// Get overdue books (Admin only)
const getOverdueBooks = async (req, res) => {
    try {
        const [issues] = await db.query(
            `SELECT bi.*, u.name as user_name, u.email as user_email, u.phone, b.title, b.author
             FROM book_issues bi
             JOIN users u ON bi.user_id = u.id
             JOIN books b ON bi.book_id = b.id
             WHERE bi.status = 'issued' AND bi.due_date < CURDATE()
             ORDER BY bi.due_date ASC`
        );

        res.json({
            success: true,
            overdue_books: issues
        });
    } catch (error) {
        console.error('Get overdue books error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching overdue books'
        });
    }
};

module.exports = {
    issueBook,
    returnBook,
    getUserBorrowedBooks,
    getUserBorrowHistory,
    getUserFineStatus,
    payFine,
    getAllActiveIssues,
    getOverdueBooks
};
