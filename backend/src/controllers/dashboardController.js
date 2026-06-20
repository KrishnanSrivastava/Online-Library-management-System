const db = require('../config/database');

// Get admin dashboard statistics
const getDashboardStats = async (req, res) => {
    try {
        // Total books
        const [totalBooks] = await db.query('SELECT COUNT(*) as count FROM books');
        
        // Total users
        const [totalUsers] = await db.query('SELECT COUNT(*) as count FROM users');
        
        // Issued books
        const [issuedBooks] = await db.query('SELECT COUNT(*) as count FROM book_issues WHERE status = "issued"');
        
        // Available books
        const [availableBooks] = await db.query('SELECT SUM(available_quantity) as count FROM books');
        
        // Overdue books
        const [overdueBooks] = await db.query(
            'SELECT COUNT(*) as count FROM book_issues WHERE status = "issued" AND due_date < CURDATE()'
        );
        
        // Total fine collected
        const [fineCollected] = await db.query('SELECT SUM(amount) as total FROM fine_collection');
        
        // Unpaid fines
        const [unpaidFines] = await db.query(
            'SELECT SUM(fine_amount) as total FROM book_issues WHERE fine_amount > 0 AND fine_paid = FALSE'
        );

        // Recent issues (last 10)
        const [recentIssues] = await db.query(
            `SELECT bi.*, u.name as user_name, b.title as book_title
             FROM book_issues bi
             JOIN users u ON bi.user_id = u.id
             JOIN books b ON bi.book_id = b.id
             ORDER BY bi.issue_date DESC
             LIMIT 10`
        );

        // Popular books (most issued)
        const [popularBooks] = await db.query(
            `SELECT b.id, b.title, b.author, COUNT(bi.id) as issue_count
             FROM books b
             LEFT JOIN book_issues bi ON b.id = bi.book_id
             GROUP BY b.id
             ORDER BY issue_count DESC
             LIMIT 5`
        );

        res.json({
            success: true,
            stats: {
                total_books: totalBooks[0].count || 0,
                total_users: totalUsers[0].count || 0,
                issued_books: issuedBooks[0].count || 0,
                available_books: availableBooks[0].count || 0,
                overdue_books: overdueBooks[0].count || 0,
                fine_collected: fineCollected[0].total || 0,
                unpaid_fines: unpaidFines[0].total || 0
            },
            recent_issues: recentIssues,
            popular_books: popularBooks
        });
    } catch (error) {
        console.error('Dashboard stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching dashboard statistics'
        });
    }
};

// Get monthly statistics for charts (Admin only)
const getMonthlyStats = async (req, res) => {
    try {
        const { year = new Date().getFullYear() } = req.query;

        // Books issued per month
        const [monthlyIssues] = await db.query(
            `SELECT MONTH(issue_date) as month, COUNT(*) as count
             FROM book_issues
             WHERE YEAR(issue_date) = ?
             GROUP BY MONTH(issue_date)
             ORDER BY month`,
            [year]
        );

        // New users per month
        const [monthlyUsers] = await db.query(
            `SELECT MONTH(created_at) as month, COUNT(*) as count
             FROM users
             WHERE YEAR(created_at) = ?
             GROUP BY MONTH(created_at)
             ORDER BY month`,
            [year]
        );

        // Fine collected per month
        const [monthlyFines] = await db.query(
            `SELECT MONTH(paid_date) as month, SUM(amount) as total
             FROM fine_collection
             WHERE YEAR(paid_date) = ?
             GROUP BY MONTH(paid_date)
             ORDER BY month`,
            [year]
        );

        res.json({
            success: true,
            monthly_issues: monthlyIssues,
            monthly_users: monthlyUsers,
            monthly_fines: monthlyFines
        });
    } catch (error) {
        console.error('Monthly stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching monthly statistics'
        });
    }
};

// Get category-wise book distribution (Admin only)
const getCategoryStats = async (req, res) => {
    try {
        const [categoryStats] = await db.query(
            `SELECT c.name as category, COUNT(b.id) as book_count, SUM(b.available_quantity) as available_count
             FROM categories c
             LEFT JOIN books b ON c.id = b.category_id
             GROUP BY c.id, c.name
             ORDER BY book_count DESC`
        );

        res.json({
            success: true,
            category_stats: categoryStats
        });
    } catch (error) {
        console.error('Category stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching category statistics'
        });
    }
};

module.exports = {
    getDashboardStats,
    getMonthlyStats,
    getCategoryStats
};
