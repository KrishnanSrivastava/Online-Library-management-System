const db = require('../config/database');

// Get all books with search, filter, sort, and pagination
const getAllBooks = async (req, res) => {
    try {
        const { 
            search = '', 
            category = '', 
            sort_by = 'created_at', 
            sort_order = 'DESC',
            page = 1,
            limit = 10
        } = req.query;

        const offset = (page - 1) * limit;
        const validSortColumns = ['title', 'author', 'created_at', 'quantity', 'available_quantity'];
        const sortColumn = validSortColumns.includes(sort_by) ? sort_by : 'created_at';
        const sortOrder = sort_order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

        // Build query
        let query = `
            SELECT b.*, c.name as category_name 
            FROM books b 
            LEFT JOIN categories c ON b.category_id = c.id 
            WHERE 1=1
        `;
        const params = [];

        // Search by title or author
        if (search) {
            query += ` AND (b.title LIKE ? OR b.author LIKE ? OR b.isbn LIKE ?)`;
            const searchPattern = `%${search}%`;
            params.push(searchPattern, searchPattern, searchPattern);
        }

        // Filter by category
        if (category) {
            query += ` AND b.category_id = ?`;
            params.push(category);
        }

        // Count total records
        const countQuery = query.replace('SELECT b.*, c.name as category_name', 'SELECT COUNT(*) as total');
        const [countResult] = await db.query(countQuery, params);
        const total = countResult[0].total;

        // Add sorting and pagination
        query += ` ORDER BY b.${sortColumn} ${sortOrder} LIMIT ? OFFSET ?`;
        params.push(parseInt(limit), offset);

        const [books] = await db.query(query, params);

        res.json({
            success: true,
            books,
            pagination: {
                current_page: parseInt(page),
                per_page: parseInt(limit),
                total,
                total_pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Get books error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching books'
        });
    }
};

// Get single book by ID
const getBookById = async (req, res) => {
    try {
        const { id } = req.params;

        const [books] = await db.query(
            `SELECT b.*, c.name as category_name 
             FROM books b 
             LEFT JOIN categories c ON b.category_id = c.id 
             WHERE b.id = ?`,
            [id]
        );

        if (books.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Book not found'
            });
        }

        res.json({
            success: true,
            book: books[0]
        });
    } catch (error) {
        console.error('Get book error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching book'
        });
    }
};

// Create new book (Admin only)
const createBook = async (req, res) => {
    try {
        const { title, author, isbn, category_id, quantity, cover_image, description, publisher, publication_year } = req.body;

        // Check if ISBN already exists
        const [existingBook] = await db.query(
            'SELECT id FROM books WHERE isbn = ?',
            [isbn]
        );

        if (existingBook.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Book with this ISBN already exists'
            });
        }

        const availableQuantity = quantity || 1;

        const [result] = await db.query(
            `INSERT INTO books (title, author, isbn, category_id, quantity, available_quantity, cover_image, description, publisher, publication_year) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [title, author, isbn, category_id, quantity, availableQuantity, cover_image, description, publisher, publication_year]
        );

        res.status(201).json({
            success: true,
            message: 'Book created successfully',
            book: {
                id: result.insertId,
                title,
                author,
                isbn
            }
        });
    } catch (error) {
        console.error('Create book error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating book'
        });
    }
};

// Update book (Admin only)
const updateBook = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, author, isbn, category_id, quantity, cover_image, description, publisher, publication_year } = req.body;

        // Check if book exists
        const [existingBook] = await db.query(
            'SELECT * FROM books WHERE id = ?',
            [id]
        );

        if (existingBook.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Book not found'
            });
        }

        // Calculate new available quantity
        const currentIssued = existingBook[0].quantity - existingBook[0].available_quantity;
        const newQuantity = quantity || existingBook[0].quantity;
        const newAvailableQuantity = Math.max(0, newQuantity - currentIssued);

        await db.query(
            `UPDATE books SET title = ?, author = ?, isbn = ?, category_id = ?, quantity = ?, 
             available_quantity = ?, cover_image = ?, description = ?, publisher = ?, publication_year = ? 
             WHERE id = ?`,
            [title, author, isbn, category_id, newQuantity, newAvailableQuantity, cover_image, description, publisher, publication_year, id]
        );

        res.json({
            success: true,
            message: 'Book updated successfully'
        });
    } catch (error) {
        console.error('Update book error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating book'
        });
    }
};

// Delete book (Admin only)
const deleteBook = async (req, res) => {
    try {
        const { id } = req.params;

        // Check if book has active issues
        const [activeIssues] = await db.query(
            'SELECT id FROM book_issues WHERE book_id = ? AND status = "issued"',
            [id]
        );

        if (activeIssues.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Cannot delete book with active issues'
            });
        }

        await db.query('DELETE FROM books WHERE id = ?', [id]);

        res.json({
            success: true,
            message: 'Book deleted successfully'
        });
    } catch (error) {
        console.error('Delete book error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting book'
        });
    }
};

// Get all categories
const getCategories = async (req, res) => {
    try {
        const [categories] = await db.query('SELECT * FROM categories ORDER BY name');

        res.json({
            success: true,
            categories
        });
    } catch (error) {
        console.error('Get categories error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching categories'
        });
    }
};

// Create category (Admin only)
const createCategory = async (req, res) => {
    try {
        const { name, description } = req.body;

        const [result] = await db.query(
            'INSERT INTO categories (name, description) VALUES (?, ?)',
            [name, description]
        );

        res.status(201).json({
            success: true,
            message: 'Category created successfully',
            category: {
                id: result.insertId,
                name
            }
        });
    } catch (error) {
        console.error('Create category error:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating category'
        });
    }
};

module.exports = {
    getAllBooks,
    getBookById,
    createBook,
    updateBook,
    deleteBook,
    getCategories,
    createCategory
};
