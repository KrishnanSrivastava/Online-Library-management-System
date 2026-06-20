import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { bookAPI, issueAPI } from '../services/api';
import { toast } from 'react-toastify';

const Books = () => {
  const { user } = useAuth();
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    sort_by: 'created_at',
    sort_order: 'DESC',
    page: 1,
    limit: 10
  });
  const [pagination, setPagination] = useState({
    current_page: 1,
    per_page: 10,
    total: 0,
    total_pages: 0
  });
  const [selectedBook, setSelectedBook] = useState(null);

  useEffect(() => {
    fetchBooks();
    fetchCategories();
  }, [filters]);

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const response = await bookAPI.getAllBooks(filters);
      setBooks(response.data.books);
      setPagination(response.data.pagination);
    } catch (error) {
      toast.error('Failed to load books');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await bookAPI.getCategories();
      setCategories(response.data.categories);
    } catch (error) {
      toast.error('Failed to load categories');
    }
  };

  const handleSearch = (e) => {
    setFilters({ ...filters, search: e.target.value, page: 1 });
  };

  const handleCategoryChange = (e) => {
    setFilters({ ...filters, category: e.target.value, page: 1 });
  };

  const handleSortChange = (e) => {
    const [sort_by, sort_order] = e.target.value.split('-');
    setFilters({ ...filters, sort_by, sort_order });
  };

  const handlePageChange = (newPage) => {
    setFilters({ ...filters, page: newPage });
  };

  const handleIssueBook = async (bookId) => {
    try {
      await issueAPI.issueBook({ book_id: bookId, due_days: 14 });
      toast.success('Book issued successfully');
      fetchBooks();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to issue book');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Browse Books</h1>

          {/* Filters */}
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
                <input
                  type="text"
                  placeholder="Search by title, author, ISBN..."
                  value={filters.search}
                  onChange={handleSearch}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={filters.category}
                  onChange={handleCategoryChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sort By</label>
                <select
                  value={`${filters.sort_by}-${filters.sort_order}`}
                  onChange={handleSortChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="created_at-DESC">Newest First</option>
                  <option value="created_at-ASC">Oldest First</option>
                  <option value="title-ASC">Title (A-Z)</option>
                  <option value="title-DESC">Title (Z-A)</option>
                  <option value="author-ASC">Author (A-Z)</option>
                  <option value="author-DESC">Author (Z-A)</option>
                  <option value="available_quantity-DESC">Most Available</option>
                </select>
              </div>
            </div>
          </div>

          {/* Books Grid */}
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="text-xl">Loading...</div>
            </div>
          ) : books.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
              No books found matching your criteria.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
              {books.map((book) => (
                <div
                  key={book.id}
                  onClick={() => setSelectedBook(book)}
                  className="bg-white rounded-lg shadow overflow-hidden cursor-pointer hover:shadow-xl transition"
                >
                  {book.cover_image ? (
                    <div className="h-72 bg-gray-100 flex items-center justify-center p-3">
                      <img
                        src={book.cover_image}
                        alt={book.title}
                        className="h-full object-contain rounded"
                      />
                    </div>
                  ) : (
                    <div className="h-72 bg-gray-200 flex items-center justify-center">
                      <span className="text-5xl">📚</span>
                    </div>
                  )}
                  <div className="p-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">{book.title}</h3>
                    <p className="text-sm text-gray-600 mb-2">by {book.author}</p>
                    <p className="text-xs text-gray-500 mb-2">ISBN: {book.isbn}</p>
                    {book.category_name && (
                      <span className="inline-block bg-primary-100 text-primary-800 text-xs px-2 py-1 rounded mb-2">
                        {book.category_name}
                      </span>
                    )}
                    <div className="flex justify-between items-center mt-3">
                      <div>
                        <p className="text-sm text-gray-600">
                          Available: <span className="font-semibold">{book.available_quantity}</span> / {book.quantity}
                        </p>
                      </div>
                      {user && book.available_quantity > 0 && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleIssueBook(book.id);
                          }}
                          className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded text-sm font-medium"
                        >
                          Issue Book
                        </button>
                      )}
                    </div>
                    {book.available_quantity === 0 && (
                      <p className="text-sm text-red-600 mt-2">Currently unavailable</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {selectedBook && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">

              <div className="bg-white p-6 rounded-lg w-[90%] md:w-[500px] max-h-[80vh] overflow-y-auto relative shadow-xl">

                <button
                  className="absolute top-3 right-3 text-red-500 text-xl"
                  onClick={() => setSelectedBook(null)}
                >
                  ✕
                </button>

                {selectedBook.cover_image ? (
                  <img
                    src={selectedBook.cover_image}
                    alt={selectedBook.title}
                    className="w-full h-80 object-contain bg-gray-100 rounded mb-4"
                  />
                ) : (
                  <div className="w-full h-80 bg-gray-200 flex items-center justify-center rounded mb-4">
                    <span className="text-5xl">📚</span>
                  </div>
                )}

                <h2 className="text-2xl font-bold">
                  {selectedBook.title}
                </h2>

                <p className="text-gray-600 mb-2">
                  by {selectedBook.author}
                </p>

                <p>
                  <strong>ISBN:</strong> {selectedBook.isbn}
                </p>

                <p>
                  <strong>Publisher:</strong> {selectedBook.publisher || "Unknown"}
                </p>

                <p>
                  <strong>Year:</strong> {selectedBook.publication_year || "N/A"}
                </p>

                <p className="mt-4 font-semibold">
                  Description
                </p>

                <p className="text-gray-700 whitespace-pre-line">
                  {selectedBook.description}
                </p>
              </div>

            </div>
          )}
          {/* Pagination */}
          {pagination.total_pages > 1 && (
            <div className="flex justify-center items-center space-x-2">
              <button
                onClick={() => handlePageChange(pagination.current_page - 1)}
                disabled={pagination.current_page === 1}
                className="px-4 py-2 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Previous
              </button>
              {Array.from({ length: pagination.total_pages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`px-4 py-2 border rounded-md ${page === pagination.current_page
                      ? 'bg-primary-600 text-white border-primary-600'
                      : 'border-gray-300 hover:bg-gray-50'
                    }`}
                >
                  {page}
                </button>
              ))}
              <button
                onClick={() => handlePageChange(pagination.current_page + 1)}
                disabled={pagination.current_page === pagination.total_pages}
                className="px-4 py-2 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Books;
