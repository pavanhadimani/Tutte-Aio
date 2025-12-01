import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { toast } from 'react-toastify';

const Library = () => {
  const { user } = useAuth();
  const [books, setBooks] = useState([]);
  const [issuedBooks, setIssuedBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('ALL');

  const categories = ['ALL', 'Computer Science', 'Mathematics', 'Physics', 'Electronics', 'General'];

  useEffect(() => {
    fetchLibraryData();
  }, []);

  const fetchLibraryData = async () => {
    try {
      setLoading(true);
      const [booksRes, issuedRes] = await Promise.all([
        api.get('/library/books'),
        api.get('/library/my-issued')
      ]);
      setBooks(booksRes.data.data || []);
      setIssuedBooks(issuedRes.data.data || []);
    } catch (error) {
      console.error('Fetch library data error:', error);
      // Show demo data
      setBooks(generateDemoBooks());
      setIssuedBooks(generateDemoIssuedBooks());
    } finally {
      setLoading(false);
    }
  };

  const generateDemoBooks = () => {
    return [
      { id: '1', title: 'Introduction to Algorithms', author: 'Thomas H. Cormen', isbn: '9780262033848', category: 'Computer Science', available: 5, total: 10 },
      { id: '2', title: 'Design Patterns', author: 'Gang of Four', isbn: '9780201633610', category: 'Computer Science', available: 3, total: 5 },
      { id: '3', title: 'Clean Code', author: 'Robert C. Martin', isbn: '9780132350884', category: 'Computer Science', available: 0, total: 8 },
      { id: '4', title: 'Database System Concepts', author: 'Abraham Silberschatz', isbn: '9780078022159', category: 'Computer Science', available: 6, total: 10 },
      { id: '5', title: 'Computer Networks', author: 'Andrew S. Tanenbaum', isbn: '9780132126953', category: 'Computer Science', available: 4, total: 7 },
      { id: '6', title: 'Operating System Concepts', author: 'Abraham Silberschatz', isbn: '9781118063330', category: 'Computer Science', available: 2, total: 6 },
      { id: '7', title: 'Discrete Mathematics', author: 'Kenneth H. Rosen', isbn: '9780073383095', category: 'Mathematics', available: 8, total: 12 },
      { id: '8', title: 'Linear Algebra', author: 'Gilbert Strang', isbn: '9780980232776', category: 'Mathematics', available: 5, total: 8 },
      { id: '9', title: 'Engineering Physics', author: 'R.K. Gaur', isbn: '9788189757441', category: 'Physics', available: 7, total: 10 },
      { id: '10', title: 'Digital Electronics', author: 'R.P. Jain', isbn: '9780070141742', category: 'Electronics', available: 3, total: 6 }
    ];
  };

  const generateDemoIssuedBooks = () => {
    return [
      {
        id: '1',
        bookTitle: 'Clean Code',
        author: 'Robert C. Martin',
        issuedDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        dueDate: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'ISSUED'
      }
    ];
  };

  const handleIssueBook = async (bookId) => {
    try {
      await api.post(`/library/issue/${bookId}`);
      toast.success('Book issued successfully');
      fetchLibraryData();
    } catch (error) {
      toast.error('Failed to issue book. Please try again.');
    }
  };

  const handleReturnBook = async (issueId) => {
    try {
      await api.post(`/library/return/${issueId}`);
      toast.success('Book returned successfully');
      fetchLibraryData();
    } catch (error) {
      toast.error('Failed to return book. Please try again.');
    }
  };

  const getDaysRemaining = (dueDate) => {
    const days = Math.ceil((new Date(dueDate) - new Date()) / (1000 * 60 * 60 * 24));
    return days;
  };

  const filteredBooks = books
    .filter(book => filterCategory === 'ALL' || book.category === filterCategory)
    .filter(book => 
      book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.isbn.includes(searchQuery)
    );

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Library Management</h1>
        <p className="text-gray-600 mt-2">Browse and manage library books</p>
      </div>

      {/* My Issued Books */}
      {issuedBooks.length > 0 && (
        <div className="mb-8 bg-blue-50 border-l-4 border-blue-400 p-6 rounded-lg">
          <h2 className="text-xl font-bold text-gray-900 mb-4">My Issued Books</h2>
          <div className="space-y-3">
            {issuedBooks.map(issue => {
              const daysRemaining = getDaysRemaining(issue.dueDate);
              const isOverdue = daysRemaining < 0;

              return (
                <div key={issue.id} className="bg-white p-4 rounded-lg shadow flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-gray-900">{issue.bookTitle}</h3>
                    <p className="text-sm text-gray-600">{issue.author}</p>
                    <p className={`text-sm mt-1 ${isOverdue ? 'text-red-600 font-semibold' : 'text-gray-500'}`}>
                      {isOverdue 
                        ? `Overdue by ${Math.abs(daysRemaining)} days`
                        : `Due in ${daysRemaining} days`
                      }
                    </p>
                  </div>
                  <button
                    onClick={() => handleReturnBook(issue.id)}
                    className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
                  >
                    Return Book
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Search and Filter */}
      <div className="mb-6 flex flex-col md:flex-row gap-4">
        <input
          type="text"
          placeholder="Search by title, author, or ISBN..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
        >
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {/* Books Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredBooks.map(book => (
          <div key={book.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
            <div className="mb-4">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-bold text-lg text-gray-900 flex-1">{book.title}</h3>
                <span className={`px-2 py-1 text-xs rounded-full ${
                  book.available > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {book.available > 0 ? 'Available' : 'Not Available'}
                </span>
              </div>
              <p className="text-gray-600 text-sm">{book.author}</p>
              <p className="text-gray-500 text-xs mt-1">ISBN: {book.isbn}</p>
              <p className="text-gray-500 text-xs">Category: {book.category}</p>
            </div>

            <div className="flex items-center justify-between pt-4 border-t">
              <div className="text-sm text-gray-600">
                <span className="font-semibold">{book.available}</span> / {book.total} copies
              </div>
              <button
                onClick={() => handleIssueBook(book.id)}
                disabled={book.available === 0}
                className={`px-4 py-2 rounded ${
                  book.available > 0
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                Issue Book
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredBooks.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg shadow">
          <p className="text-gray-500">No books found matching your criteria</p>
        </div>
      )}
    </div>
  );
};

export default Library;
