import React, { useState, useEffect } from 'react';
import {
  AlertCircle,
  CheckCircle,
  BookOpen,
  Users,
  FileText,
  LogOut,
  BarChart,
  Home,
  Settings,
  RefreshCw,
  ArrowLeft, 
} from 'lucide-react';
import './App.css';
import FlowChartPage from "./FlowChartPage";
// ========== ADD THIS ERRORBOUNDARY COMPONENT ==========
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 bg-red-50 border border-red-300 rounded m-4">
          <h3 className="font-bold text-red-800">Something went wrong loading this module</h3>
          <p className="text-red-600">Please check the console for details</p>
          <button
            onClick={() => this.setState({ hasError: false })}
            className="mt-2 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
          >
            Try Again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
// ========== END OF ERRORBOUNDARY ==========



const API_URL = 'http://localhost:5000/api';

export default function LibraryManagementSystem() {
  const [currentUser, setCurrentUser] = useState(null);
  const [currentView, setCurrentView] = useState('login');
  const [currentForm, setCurrentForm] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [issuedBooks, setIssuedBooks] = useState([]);
  const [reportsData, setReportsData] = useState({});
  const [systemStats, setSystemStats] = useState(null);

  // 👉 New: which module is active inside the dashboard
  const [activeModule, setActiveModule] = useState('dashboard');

  // Add headers for API calls
  const getHeaders = () => {
    const headers = {
      'Content-Type': 'application/json',
    };
    if (currentUser) {
      headers['X-User-Role'] = currentUser.role;
    }
    return headers;
  };

  useEffect(() => {
    if (currentUser) {
      fetchBooks();
      fetchMembers();
      fetchIssuedBooks();
      fetchSystemStats();
    }
  }, [currentUser]);

  const fetchBooks = async () => {
    try {
      const res = await fetch(`${API_URL}/books`, { headers: getHeaders() });
      const data = await res.json();
      if (data.success) {
        setBooks(data.books || []);
      }
    } catch (err) {
      console.error('Error fetching books:', err);
      showMessage('error', 'Failed to fetch books');
    }
  };

  const fetchMembers = async () => {
    try {
      const res = await fetch(`${API_URL}/members`, { headers: getHeaders() });
      const data = await res.json();
      if (data.success) {
        setMembers(data.members || []);
      }
    } catch (err) {
      console.error('Error fetching members:', err);
      showMessage('error', 'Failed to fetch members');
    }
  };

  const fetchIssuedBooks = async () => {
    try {
      const res = await fetch(`${API_URL}/issued-books`, { headers: getHeaders() });
      const data = await res.json();
      if (data.success) {
        setIssuedBooks(data.books || []);
      }
    } catch (err) {
      console.error('Error fetching issued books:', err);
      showMessage('error', 'Failed to fetch issued books');
    }
  };

  const fetchSystemStats = async () => {
    try {
      const res = await fetch(`${API_URL}/maintenance/stats`, { headers: getHeaders() });
      const data = await res.json();
      if (data.success) {
        setSystemStats(data.stats);
      }
    } catch (err) {
      console.error('Error fetching system stats:', err);
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView('login');
    setActiveModule('dashboard'); // reset module on logout
    setCurrentForm(null);
    setBooks([]);
    setMembers([]);
    setIssuedBooks([]);
    setReportsData({});
    setSystemStats(null);
  };

  // ---------- LOGIN FORM ----------
  const LoginForm = () => {
    const [credentials, setCredentials] = useState({
      username: '',
      password: '',
      role: 'admin',
    });

    const handleLogin = async (e) => {
      e.preventDefault();
      try {
        const res = await fetch(`${API_URL}/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(credentials),
        });
        const data = await res.json();

        if (data.success) {
          setCurrentUser(data.user);
          setCurrentView('dashboard');
          setActiveModule('dashboard'); // show main dashboard view
          showMessage('success', `Welcome ${data.user.name}!`);
        } else {
          showMessage('error', data.message || 'Invalid credentials');
        }
      } catch (err) {
        showMessage('error', 'Login failed. Please check the server connection.');
      }
    };

    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 to-blue-600 p-4">
        <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-md">
          <div className="text-center mb-6">
            <BookOpen className="mx-auto h-12 w-12 text-purple-600 mb-2" />
            <h1 className="text-3xl font-bold text-gray-800">Library Management</h1>
            <p className="text-gray-600">System Login</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Username
              </label>
              <input
                type="text"
                value={credentials.username}
                onChange={(e) =>
                  setCredentials({ ...credentials, username: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                required
                placeholder="Enter username"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                type="password"
                value={credentials.password}
                onChange={(e) =>
                  setCredentials({ ...credentials, password: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                required
                placeholder="Enter password"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Role
              </label>
              <div className="flex gap-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="admin"
                    checked={credentials.role === 'admin'}
                    onChange={(e) =>
                      setCredentials({ ...credentials, role: e.target.value })
                    }
                    className="mr-2"
                  />
                  Admin
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="user"
                    checked={credentials.role === 'user'}
                    onChange={(e) =>
                      setCredentials({ ...credentials, role: e.target.value })
                    }
                    className="mr-2"
                  />
                  User
                </label>
              </div>
            </div>

            {message.type === 'error' && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded flex items-center gap-2">
                <AlertCircle size={20} />
                {message.text}
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 transition font-medium"
            >
              Login
            </button>
          </form>
        </div>
      </div>
    );
  };

  // ---------- DASHBOARD ----------
  const Dashboard = () => {
    const [activeReportsTab, setActiveReportsTab] = useState('available');

    // Add debug logging
    useEffect(() => {
      console.log('Current View:', currentView);
      console.log('Active Module:', activeModule);
      console.log('Current Form:', currentForm);
    }, [currentView, activeModule, currentForm]);

    const refreshData = () => {
      fetchBooks();
      fetchMembers();
      fetchIssuedBooks();
      fetchSystemStats();
      showMessage('success', 'Data refreshed successfully');
    };

    return (
      <div className="min-h-screen bg-gray-100">
        <nav className="bg-white shadow-lg">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <BookOpen className="h-8 w-8 text-purple-600" />
                <h1 className="text-2xl font-bold text-gray-800">
                  Library Management System
                </h1>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-medium">
                    {currentUser.role}
                  </span>
                  <span className="text-gray-700">
                    Welcome, {currentUser.name}
                  </span>
                </div>
                <button
                  onClick={refreshData}
                  className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition"
                  title="Refresh Data"
                >
                  <RefreshCw size={18} />
                </button>
                <button
                  onClick={() => {
                    setActiveModule('dashboard');
                    setCurrentForm(null);
                  }}
                  className="flex items-center gap-2 bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition"
                  title="Home"
                >
                  <Home size={18} />
                </button>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </div>
            </div>
          </div>
        </nav>

        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Debug info - remove after testing
          <div className="mb-4 p-4 bg-yellow-100 border border-yellow-400 rounded">
            <p className="font-medium text-yellow-800">Debug Info:</p>
            <p>Current View: <strong>{currentView}</strong></p>
            <p>Active Module: <strong>{activeModule}</strong></p>
            <p>Current Form: <strong>{currentForm || 'None'}</strong></p>
          </div> */}

          {/* Message Display */}
          {message.text && (
            <div
              className={`mb-4 px-4 py-3 rounded flex items-center gap-2 ${
                message.type === 'success'
                  ? 'bg-green-100 border border-green-400 text-green-700'
                  : 'bg-red-100 border border-red-400 text-red-700'
              }`}
            >
              {message.type === 'success' ? (
                <CheckCircle size={20} />
              ) : (
                <AlertCircle size={20} />
              )}
              {message.text}
            </div>
          )}

          {/* Quick Stats */}
          {systemStats && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-white p-4 rounded-lg shadow">
                <div className="text-sm text-gray-500">Total Books</div>
                <div className="text-2xl font-bold text-blue-600">{systemStats.total_books}</div>
                <div className="text-sm text-green-600">{systemStats.available_books} available</div>
              </div>
              <div className="bg-white p-4 rounded-lg shadow">
                <div className="text-sm text-gray-500">Issued Books</div>
                <div className="text-2xl font-bold text-orange-600">{systemStats.issued_books}</div>
              </div>
              <div className="bg-white p-4 rounded-lg shadow">
                <div className="text-sm text-gray-500">Active Members</div>
                <div className="text-2xl font-bold text-purple-600">{systemStats.active_members}</div>
              </div>
              <div className="bg-white p-4 rounded-lg shadow">
                <div className="text-sm text-gray-500">Transactions</div>
                <div className="text-2xl font-bold text-green-600">{systemStats.total_transactions}</div>
              </div>
            </div>
          )}

          {/* Module Navigation */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            {currentUser.role === 'admin' && (
              <button
                onClick={() => {
                  console.log('Clicking Maintenance');
                  setActiveModule('maintenance');
                  setCurrentForm(null);
                }}
                className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition text-left group"
              >
                <Settings className="h-12 w-12 text-blue-600 mb-2 group-hover:scale-110 transition" />
                <h3 className="text-xl font-bold text-gray-800">Maintenance</h3>
                <p className="text-gray-600">Manage books, members & users</p>
              </button>
            )}

            <button
              onClick={() => {
                console.log('Clicking Transactions');
                setActiveModule('transactions');
                setCurrentForm(null);
              }}
              className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition text-left group"
            >
              <BookOpen className="h-12 w-12 text-green-600 mb-2 group-hover:scale-110 transition" />
              <h3 className="text-xl font-bold text-gray-800">Transactions</h3>
              <p className="text-gray-600">Issue & return books</p>
            </button>

            <button
              onClick={() => {
                console.log('Clicking Reports');
                setActiveModule('reports');
                setCurrentForm(null);
              }}
              className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition text-left group"
            >
              <BarChart className="h-12 w-12 text-purple-600 mb-2 group-hover:scale-110 transition" />
              <h3 className="text-xl font-bold text-gray-800">Reports</h3>
              <p className="text-gray-600">View reports & analytics</p>
            </button>
          </div>

          {/* Module Content */}
          <div className="bg-white rounded-lg shadow p-6">
            {activeModule === 'dashboard' && (
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Dashboard Overview</h2>
                <p className="text-gray-600">Select a module from above to get started.</p>
              </div>
            )}

            {activeModule === 'maintenance' && (
              <ErrorBoundary>
                <MaintenanceModule />
              </ErrorBoundary>
            )}
            {activeModule === 'transactions' && (
              <ErrorBoundary>
                <TransactionsModule />
              </ErrorBoundary>
            )}
            {activeModule === 'reports' && (
              <ErrorBoundary>
                <ReportsModule
                  activeTab={activeReportsTab}
                  setActiveTab={setActiveReportsTab}
                />
              </ErrorBoundary>
            )}
          </div>
        </div>
      </div>
    );
  };

  // ---------- MAINTENANCE MODULE ----------
  const MaintenanceModule = () => {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          <Settings className="inline mr-2" size={24} />
          Maintenance Module
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <button
            onClick={() => setCurrentForm('addBook')}
            className="bg-blue-500 text-white px-4 py-3 rounded-lg hover:bg-blue-600 transition font-medium"
          >
            Add Book
          </button>
          <button
            onClick={() => setCurrentForm('updateBook')}
            className="bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition font-medium"
          >
            Update Book
          </button>
          <button
            onClick={() => setCurrentForm('addMember')}
            className="bg-green-500 text-white px-4 py-3 rounded-lg hover:bg-green-600 transition font-medium"
          >
            Add Member
          </button>
          <button
            onClick={() => setCurrentForm('updateMember')}
            className="bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700 transition font-medium"
          >
            Update Member
          </button>
          <button
            onClick={() => setCurrentForm('userManagement')}
            className="bg-purple-500 text-white px-4 py-3 rounded-lg hover:bg-purple-600 transition font-medium"
          >
            User Management
          </button>
        </div>

        {currentForm === 'addBook' && <AddBookForm />}
        {currentForm === 'updateBook' && <UpdateBookForm />}
        {currentForm === 'addMember' && <AddMemberForm />}
        {currentForm === 'updateMember' && <UpdateMemberForm />}
        {currentForm === 'userManagement' && <UserManagementForm />}
      </div>
    );
  };

  const AddBookForm = () => {
    const [formData, setFormData] = useState({
      type: 'book',
      name: '',
      author: '',
      category: '',
      serialNo: '',
    });

    const handleSubmit = async (e) => {
      e.preventDefault();

      // Validation
      if (!formData.name.trim() || !formData.author.trim() ||
        !formData.category.trim() || !formData.serialNo.trim()) {
        showMessage('error', 'All fields are mandatory');
        return;
      }

      try {
        const res = await fetch(`${API_URL}/books`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify(formData),
        });
        const data = await res.json();

        if (data.success) {
          showMessage('success', 'Book added successfully');
          setCurrentForm(null);
          fetchBooks();
          setFormData({
            type: 'book',
            name: '',
            author: '',
            category: '',
            serialNo: '',
          });
        } else {
          showMessage('error', data.message || 'Failed to add book');
        }
      } catch (err) {
        showMessage('error', 'Failed to add book. Check server connection.');
      }
    };

    return (
      <div className="bg-gray-50 p-6 rounded-lg border">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <BookOpen size={20} />
          Add New Book
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-medium mb-1">Type:</label>
            <div className="flex gap-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  value="book"
                  checked={formData.type === 'book'}
                  onChange={(e) =>
                    setFormData({ ...formData, type: e.target.value })
                  }
                  className="mr-2"
                />
                Book
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  value="movie"
                  checked={formData.type === 'movie'}
                  onChange={(e) =>
                    setFormData({ ...formData, type: e.target.value })
                  }
                  className="mr-2"
                />
                Movie
              </label>
            </div>
          </div>

          <div>
            <label className="block font-medium mb-1">Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block font-medium mb-1">Author/Director *</label>
            <input
              type="text"
              value={formData.author}
              onChange={(e) =>
                setFormData({ ...formData, author: e.target.value })
              }
              className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block font-medium mb-1">Category *</label>
            <input
              type="text"
              value={formData.category}
              onChange={(e) =>
                setFormData({ ...formData, category: e.target.value })
              }
              className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
              placeholder="e.g., Fiction, Sci-Fi"
            />
          </div>

          <div>
            <label className="block font-medium mb-1">Serial Number *</label>
            <input
              type="text"
              value={formData.serialNo}
              onChange={(e) =>
                setFormData({ ...formData, serialNo: e.target.value })
              }
              className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div className="flex gap-2 pt-4">
            <button
              type="submit"
              className="bg-green-500 text-white px-6 py-2 rounded hover:bg-green-600 transition font-medium"
            >
              Add Book
            </button>
            <button
              type="button"
              onClick={() => setCurrentForm(null)}
              className="bg-gray-500 text-white px-6 py-2 rounded hover:bg-gray-600 transition font-medium"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    );
  };

  const UpdateBookForm = () => {
    const [selectedBook, setSelectedBook] = useState('');
    const [formData, setFormData] = useState({
      type: 'book',
      name: '',
      author: '',
      category: '',
      serialNo: '',
    });

    const handleBookSelect = (bookId) => {
      setSelectedBook(bookId);
      const book = books.find((b) => b.id === parseInt(bookId));
      if (book) {
        setFormData({
          type: book.type,
          name: book.name,
          author: book.author,
          category: book.category,
          serialNo: book.serialNo,
        });
      }
    };

    const handleSubmit = async (e) => {
      e.preventDefault();

      if (!selectedBook) {
        showMessage('error', 'Please select a book to update');
        return;
      }

      if (!formData.name.trim() || !formData.author.trim() ||
        !formData.category.trim() || !formData.serialNo.trim()) {
        showMessage('error', 'All fields are mandatory');
        return;
      }

      try {
        const res = await fetch(`${API_URL}/books/${selectedBook}`, {
          method: 'PUT',
          headers: getHeaders(),
          body: JSON.stringify(formData),
        });
        const data = await res.json();

        if (data.success) {
          showMessage('success', 'Book updated successfully');
          setCurrentForm(null);
          fetchBooks();
        } else {
          showMessage('error', data.message || 'Failed to update book');
        }
      } catch (err) {
        showMessage('error', 'Failed to update book');
      }
    };

    return (
      <div className="bg-gray-50 p-6 rounded-lg border">
        <h3 className="text-xl font-bold mb-4">Update Book</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-medium mb-1">Select Book *</label>
            <select
              value={selectedBook}
              onChange={(e) => handleBookSelect(e.target.value)}
              className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value="">-- Select Book --</option>
              {books.map((book) => (
                <option key={book.id} value={book.id}>
                  {book.name} ({book.serialNo})
                </option>
              ))}
            </select>
          </div>

          {selectedBook && (
            <>
              <div>
                <label className="block font-medium mb-1">Type:</label>
                <div className="flex gap-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      value="book"
                      checked={formData.type === 'book'}
                      onChange={(e) =>
                        setFormData({ ...formData, type: e.target.value })
                      }
                      className="mr-2"
                    />
                    Book
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      value="movie"
                      checked={formData.type === 'movie'}
                      onChange={(e) =>
                        setFormData({ ...formData, type: e.target.value })
                      }
                      className="mr-2"
                    />
                    Movie
                  </label>
                </div>
              </div>

              <div>
                <label className="block font-medium mb-1">Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Author/Director *</label>
                <input
                  type="text"
                  value={formData.author}
                  onChange={(e) =>
                    setFormData({ ...formData, author: e.target.value })
                  }
                  className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Category *</label>
                <input
                  type="text"
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Serial Number *</label>
                <input
                  type="text"
                  value={formData.serialNo}
                  onChange={(e) =>
                    setFormData({ ...formData, serialNo: e.target.value })
                  }
                  className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  type="submit"
                  className="bg-green-500 text-white px-6 py-2 rounded hover:bg-green-600 transition font-medium"
                >
                  Update Book
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentForm(null)}
                  className="bg-gray-500 text-white px-6 py-2 rounded hover:bg-gray-600 transition font-medium"
                >
                  Cancel
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    );
  };

  const AddMemberForm = () => {
    const [formData, setFormData] = useState({
      name: '',
      memberNo: '',
      membershipType: '6 months',
      startDate: new Date().toISOString().split('T')[0],
    });

    const handleSubmit = async (e) => {
      e.preventDefault();

      if (!formData.name.trim() || !formData.memberNo.trim() || !formData.startDate) {
        showMessage('error', 'All fields are mandatory');
        return;
      }

      try {
        const res = await fetch(`${API_URL}/members`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify(formData),
        });
        const data = await res.json();

        if (data.success) {
          showMessage('success', 'Member added successfully');
          setCurrentForm(null);
          fetchMembers();
          setFormData({
            name: '',
            memberNo: '',
            membershipType: '6 months',
            startDate: new Date().toISOString().split('T')[0],
          });
        } else {
          showMessage('error', data.message || 'Failed to add member');
        }
      } catch (err) {
        showMessage('error', 'Failed to add member');
      }
    };

    return (
      <div className="bg-gray-50 p-6 rounded-lg border">
        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Users size={20} />
          Add New Membership
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-medium mb-1">Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-green-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block font-medium mb-1">Member Number *</label>
            <input
              type="text"
              value={formData.memberNo}
              onChange={(e) =>
                setFormData({ ...formData, memberNo: e.target.value })
              }
              className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-green-500 focus:border-transparent"
              required
              placeholder="e.g., MEM001"
            />
          </div>

          <div>
            <label className="block font-medium mb-1">Membership Duration *</label>
            <div className="flex flex-wrap gap-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  value="6 months"
                  checked={formData.membershipType === '6 months'}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      membershipType: e.target.value,
                    })
                  }
                  className="mr-2"
                />
                6 Months
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  value="1 year"
                  checked={formData.membershipType === '1 year'}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      membershipType: e.target.value,
                    })
                  }
                  className="mr-2"
                />
                1 Year
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  value="2 years"
                  checked={formData.membershipType === '2 years'}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      membershipType: e.target.value,
                    })
                  }
                  className="mr-2"
                />
                2 Years
              </label>
            </div>
          </div>

          <div>
            <label className="block font-medium mb-1">Start Date *</label>
            <input
              type="date"
              value={formData.startDate}
              onChange={(e) =>
                setFormData({ ...formData, startDate: e.target.value })
              }
              className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-green-500 focus:border-transparent"
              required
            />
          </div>

          <div className="flex gap-2 pt-4">
            <button
              type="submit"
              className="bg-green-500 text-white px-6 py-2 rounded hover:bg-green-600 transition font-medium"
            >
              Add Membership
            </button>
            <button
              type="button"
              onClick={() => setCurrentForm(null)}
              className="bg-gray-500 text-white px-6 py-2 rounded hover:bg-gray-600 transition font-medium"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    );
  };

  const UpdateMemberForm = () => {
    const [selectedMember, setSelectedMember] = useState('');
    const [memberData, setMemberData] = useState(null);
    const [action, setAction] = useState('extend');
    const [extensionDuration, setExtensionDuration] = useState('6 months');

    const handleMemberSelect = (memberId) => {
      setSelectedMember(memberId);
      const member = members.find((m) => m.id === parseInt(memberId));
      if (member) {
        setMemberData(member);
      }
    };

    const handleSubmit = async (e) => {
      e.preventDefault();

      if (!selectedMember) {
        showMessage('error', 'Please select a member');
        return;
      }

      try {
        const res = await fetch(`${API_URL}/members/${selectedMember}`, {
          method: 'PUT',
          headers: getHeaders(),
          body: JSON.stringify({ action, extensionDuration }),
        });
        const data = await res.json();

        if (data.success) {
          showMessage('success', data.message || 'Member updated successfully');
          setCurrentForm(null);
          fetchMembers();
        } else {
          showMessage('error', data.message || 'Failed to update member');
        }
      } catch (err) {
        showMessage('error', 'Failed to update member');
      }
    };

    return (
      <div className="bg-gray-50 p-6 rounded-lg border">
        <h3 className="text-xl font-bold mb-4">Update Membership</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-medium mb-1">Select Member *</label>
            <select
              value={selectedMember}
              onChange={(e) => handleMemberSelect(e.target.value)}
              className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-green-500 focus:border-transparent"
              required
            >
              <option value="">-- Select Member --</option>
              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.memberNo} - {member.name}
                </option>
              ))}
            </select>
          </div>

          {memberData && (
            <>
              <div>
                <label className="block font-medium mb-1">Name</label>
                <input
                  type="text"
                  value={memberData.name}
                  readOnly
                  className="w-full border px-3 py-2 rounded bg-gray-100"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Current End Date</label>
                <input
                  type="text"
                  value={memberData.endDate}
                  readOnly
                  className="w-full border px-3 py-2 rounded bg-gray-100"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Action *</label>
                <div className="flex gap-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      value="extend"
                      checked={action === 'extend'}
                      onChange={(e) => setAction(e.target.value)}
                      className="mr-2"
                    />
                    Extend
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      value="cancel"
                      checked={action === 'cancel'}
                      onChange={(e) => setAction(e.target.value)}
                      className="mr-2"
                    />
                    Cancel
                  </label>
                </div>
              </div>

              {action === 'extend' && (
                <div>
                  <label className="block font-medium mb-1">
                    Extension Duration *
                  </label>
                  <div className="flex flex-wrap gap-4">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        value="6 months"
                        checked={extensionDuration === '6 months'}
                        onChange={(e) => setExtensionDuration(e.target.value)}
                        className="mr-2"
                      />
                      6 Months
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        value="1 year"
                        checked={extensionDuration === '1 year'}
                        onChange={(e) => setExtensionDuration(e.target.value)}
                        className="mr-2"
                      />
                      1 Year
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        value="2 years"
                        checked={extensionDuration === '2 years'}
                        onChange={(e) => setExtensionDuration(e.target.value)}
                        className="mr-2"
                      />
                      2 Years
                    </label>
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-4">
                <button
                  type="submit"
                  className="bg-green-500 text-white px-6 py-2 rounded hover:bg-green-600 transition font-medium"
                >
                  Update Membership
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentForm(null)}
                  className="bg-gray-500 text-white px-6 py-2 rounded hover:bg-gray-600 transition font-medium"
                >
                  Cancel
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    );
  };

  const UserManagementForm = () => {
    const [formData, setFormData] = useState({
      userType: 'new',
      name: '',
      username: '',
      password: '',
      role: 'user',
    });

    const handleSubmit = async (e) => {
      e.preventDefault();

      if (!formData.name.trim()) {
        showMessage('error', 'Name is mandatory');
        return;
      }

      if (formData.userType === 'new' && !formData.username.trim()) {
        showMessage('error', 'Username is required for new user');
        return;
      }

      try {
        const res = await fetch(`${API_URL}/users`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify(formData),
        });
        const data = await res.json();

        if (data.success) {
          showMessage('success', data.message || 'User operation successful');
          setCurrentForm(null);
          setFormData({
            userType: 'new',
            name: '',
            username: '',
            password: '',
            role: 'user',
          });
        } else {
          showMessage('error', data.message || 'Failed to process user');
        }
      } catch (err) {
        showMessage('error', 'Failed to process user');
      }
    };

    return (
      <div className="bg-gray-50 p-6 rounded-lg border">
        <h3 className="text-xl font-bold mb-4">User Management</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-medium mb-1">User Type</label>
            <div className="flex gap-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  value="new"
                  checked={formData.userType === 'new'}
                  onChange={(e) =>
                    setFormData({ ...formData, userType: e.target.value })
                  }
                  className="mr-2"
                />
                New User
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  value="existing"
                  checked={formData.userType === 'existing'}
                  onChange={(e) =>
                    setFormData({ ...formData, userType: e.target.value })
                  }
                  className="mr-2"
                />
                Existing User
              </label>
            </div>
          </div>

          <div>
            <label className="block font-medium mb-1">Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block font-medium mb-1">Username *</label>
            <input
              type="text"
              value={formData.username}
              onChange={(e) =>
                setFormData({ ...formData, username: e.target.value })
              }
              className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              required={formData.userType === 'new'}
              disabled={formData.userType === 'existing'}
            />
          </div>

          <div>
            <label className="block font-medium mb-1">
              Password {formData.userType === 'new' ? '*' : ''}
            </label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              required={formData.userType === 'new'}
              placeholder={formData.userType === 'existing' ? 'Leave empty to keep current' : ''}
            />
          </div>

          <div>
            <label className="block font-medium mb-1">Role</label>
            <div className="flex gap-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  value="admin"
                  checked={formData.role === 'admin'}
                  onChange={(e) =>
                    setFormData({ ...formData, role: e.target.value })
                  }
                  className="mr-2"
                />
                Admin
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  value="user"
                  checked={formData.role === 'user'}
                  onChange={(e) =>
                    setFormData({ ...formData, role: e.target.value })
                  }
                  className="mr-2"
                />
                User
              </label>
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <button
              type="submit"
              className="bg-purple-500 text-white px-6 py-2 rounded hover:bg-purple-600 transition font-medium"
            >
              {formData.userType === 'new' ? 'Add User' : 'Update User'}
            </button>
            <button
              type="button"
              onClick={() => setCurrentForm(null)}
              className="bg-gray-500 text-white px-6 py-2 rounded hover:bg-gray-600 transition font-medium"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    );
  };

  // ---------- TRANSACTIONS MODULE ----------
  const TransactionsModule = () => {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          <BookOpen className="inline mr-2" size={24} />
          Transactions Module
        </h2>
        <div className="flex flex-wrap gap-4 mb-8">
          <button
            onClick={() => setCurrentForm('bookIssue')}
            className="bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 transition font-medium"
          >
            Book Issue
          </button>
          <button
            onClick={() => setCurrentForm('returnBook')}
            className="bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition font-medium"
          >
            Return Book
          </button>
          <button
            onClick={() => setCurrentForm('bookSearch')}
            className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition font-medium"
          >
            Book Search
          </button>
        </div>

        {currentForm === 'bookIssue' && <BookIssueForm />}
        {currentForm === 'returnBook' && <ReturnBookForm />}
        {currentForm === 'bookSearch' && <BookSearchForm />}
      </div>
    );
  };

  const BookIssueForm = () => {
    const availableBooks = books.filter((b) => b.available);
    const [selectedBook, setSelectedBook] = useState('');
    const [formData, setFormData] = useState({
      memberName: '',
      issueDate: new Date().toISOString().split('T')[0],
      returnDate: '',
      remarks: '',
    });

    useEffect(() => {
      if (formData.issueDate) {
        const issueDate = new Date(formData.issueDate);
        const returnDate = new Date(issueDate);
        returnDate.setDate(returnDate.getDate() + 15);
        setFormData(prev => ({
          ...prev,
          returnDate: returnDate.toISOString().split('T')[0]
        }));
      }
    }, [formData.issueDate]);

    const handleBookSelect = (bookId) => {
      setSelectedBook(bookId);
    };

    const handleSubmit = async (e) => {
      e.preventDefault();

      if (!selectedBook) {
        showMessage('error', 'Please select a book');
        return;
      }

      if (!formData.memberName.trim() || !formData.issueDate || !formData.returnDate) {
        showMessage('error', 'All fields except remarks are mandatory');
        return;
      }

      const issueDate = new Date(formData.issueDate);
      const returnDate = new Date(formData.returnDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (issueDate < today) {
        showMessage('error', 'Issue date cannot be earlier than today');
        return;
      }

      const maxReturnDate = new Date(issueDate);
      maxReturnDate.setDate(maxReturnDate.getDate() + 15);

      if (returnDate > maxReturnDate) {
        showMessage(
          'error',
          'Return date cannot be more than 15 days from issue date'
        );
        return;
      }

      try {
        const res = await fetch(`${API_URL}/issue`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify({
            bookId: parseInt(selectedBook),
            ...formData,
          }),
        });
        const data = await res.json();

        if (data.success) {
          showMessage('success', 'Book issued successfully');
          setCurrentForm(null);
          setSelectedBook('');
          setFormData({
            memberName: '',
            issueDate: new Date().toISOString().split('T')[0],
            returnDate: '',
            remarks: '',
          });
          fetchBooks();
          fetchIssuedBooks();
        } else {
          showMessage('error', data.message || 'Failed to issue book');
        }
      } catch (err) {
        showMessage('error', 'Failed to issue book');
      }
    };

    const book = books.find((b) => b.id === parseInt(selectedBook));

    return (
      <div className="bg-gray-50 p-6 rounded-lg border">
        <h3 className="text-xl font-bold mb-4">Issue Book</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-medium mb-1">Select Book *</label>
            <select
              value={selectedBook}
              onChange={(e) => handleBookSelect(e.target.value)}
              className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-green-500 focus:border-transparent"
              required
            >
              <option value="">-- Select Available Book --</option>
              {availableBooks.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} - {b.author} ({b.serialNo})
                </option>
              ))}
            </select>
          </div>

          {selectedBook && (
            <>
              <div>
                <label className="block font-medium mb-1">Author/Director</label>
                <input
                  type="text"
                  value={book?.author || ''}
                  readOnly
                  className="w-full border px-3 py-2 rounded bg-gray-100"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Serial Number</label>
                <input
                  type="text"
                  value={book?.serialNo || ''}
                  readOnly
                  className="w-full border px-3 py-2 rounded bg-gray-100"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Member Name *</label>
                <input
                  type="text"
                  value={formData.memberName}
                  onChange={(e) =>
                    setFormData({ ...formData, memberName: e.target.value })
                  }
                  className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                  placeholder="Enter member name"
                />
              </div>

              <div>
                <label className="block font-medium mb-1">Issue Date *</label>
                <input
                  type="date"
                  value={formData.issueDate}
                  onChange={(e) =>
                    setFormData({ ...formData, issueDate: e.target.value })
                  }
                  className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block font-medium mb-1">
                  Return Date * (Max 15 days)
                </label>
                <input
                  type="date"
                  value={formData.returnDate}
                  onChange={(e) =>
                    setFormData({ ...formData, returnDate: e.target.value })
                  }
                  className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                  min={formData.issueDate}
                  max={(() => {
                    const maxDate = new Date(formData.issueDate);
                    maxDate.setDate(maxDate.getDate() + 15);
                    return maxDate.toISOString().split('T')[0];
                  })()}
                />
              </div>

              <div>
                <label className="block font-medium mb-1">
                  Remarks (Optional)
                </label>
                <textarea
                  value={formData.remarks}
                  onChange={(e) =>
                    setFormData({ ...formData, remarks: e.target.value })
                  }
                  className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  rows="3"
                  placeholder="Any additional remarks..."
                ></textarea>
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  type="submit"
                  className="bg-green-500 text-white px-6 py-2 rounded hover:bg-green-600 transition font-medium"
                >
                  Issue Book
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCurrentForm(null);
                    setSelectedBook('');
                    setFormData({
                      memberName: '',
                      issueDate: new Date().toISOString().split('T')[0],
                      returnDate: '',
                      remarks: '',
                    });
                  }}
                  className="bg-gray-500 text-white px-6 py-2 rounded hover:bg-gray-600 transition font-medium"
                >
                  Cancel
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    );
  };

  const ReturnBookForm = () => {
    const [step, setStep] = useState(1); // 1: Select book, 2: Fine calculation
    const [selectedIssue, setSelectedIssue] = useState('');
    const [issueData, setIssueData] = useState(null);
    const [fineData, setFineData] = useState(null);
    const [finePaid, setFinePaid] = useState(false);
    const [serialNo, setSerialNo] = useState('');
    const [actualReturnDate, setActualReturnDate] = useState(new Date().toISOString().split('T')[0]);

    const handleIssueSelect = (issueId) => {
      setSelectedIssue(issueId);
      const issue = issuedBooks.find((ib) => ib.id === parseInt(issueId));
      if (issue) {
        setIssueData(issue);
        setSerialNo(issue.serialNo);
      }
    };

    const calculateFine = async () => {
      if (!serialNo.trim()) {
        showMessage('error', 'Serial number is mandatory');
        return;
      }

      try {
        const res = await fetch(`${API_URL}/return`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify({
            bookName: issueData.bookName,
            serialNo: serialNo,
            actualReturnDate: actualReturnDate,
          }),
        });
        const data = await res.json();

        if (data.success) {
          setFineData(data);
          setStep(2);
        } else {
          showMessage('error', data.message || 'Failed to calculate fine');
        }
      } catch (err) {
        showMessage('error', 'Failed to calculate fine');
      }
    };

    const handleConfirmReturn = async () => {
      if (!fineData) {
        showMessage('error', 'Please calculate fine first');
        return;
      }

      if (fineData.fine > 0 && !finePaid) {
        showMessage('error', 'Please pay the fine before returning the book');
        return;
      }

      try {
        const res = await fetch(`${API_URL}/return/confirm`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify({
            issueId: fineData.issueId,
            finePaid: finePaid,
            remarks: '',
          }),
        });
        const data = await res.json();

        if (data.success) {
          showMessage('success', 'Book returned successfully');
          setCurrentForm(null);
          setStep(1);
          setFineData(null);
          setFinePaid(false);
          fetchBooks();
          fetchIssuedBooks();
        } else {
          showMessage('error', data.message || 'Failed to return book');
        }
      } catch (err) {
        showMessage('error', 'Failed to return book');
      }
    };

    const handleBack = () => {
      if (step === 2) {
        setStep(1);
        setFineData(null);
      } else {
        setCurrentForm(null);
      }
    };

    return (
      <div className="bg-gray-50 p-6 rounded-lg border">
        <h3 className="text-xl font-bold mb-4">Return Book</h3>

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="block font-medium mb-1">Select Issued Book *</label>
              <select
                value={selectedIssue}
                onChange={(e) => handleIssueSelect(e.target.value)}
                className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
              >
                <option value="">-- Select Book to Return --</option>
                {issuedBooks.map((ib) => (
                  <option key={ib.id} value={ib.id}>
                    {ib.bookName} - Issued to: {ib.memberName}
                  </option>
                ))}
              </select>
            </div>

            {issueData && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-medium mb-1">Book Name</label>
                    <input
                      type="text"
                      value={issueData.bookName}
                      readOnly
                      className="w-full border px-3 py-2 rounded bg-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-1">Author</label>
                    <input
                      type="text"
                      value={issueData.author}
                      readOnly
                      className="w-full border px-3 py-2 rounded bg-gray-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-medium mb-1">Serial Number *</label>
                  <input
                    type="text"
                    value={serialNo}
                    onChange={(e) => setSerialNo(e.target.value)}
                    className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    required
                    placeholder="Enter serial number"
                  />
                </div>

                <div>
                  <label className="block font-medium mb-1">Actual Return Date</label>
                  <input
                    type="date"
                    value={actualReturnDate}
                    onChange={(e) => setActualReturnDate(e.target.value)}
                    className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>

                <div className="flex gap-2 pt-4">
                  <button
                    onClick={calculateFine}
                    className="bg-orange-500 text-white px-6 py-2 rounded hover:bg-orange-600 transition font-medium"
                  >
                    Calculate Fine
                  </button>
                  <button
                    onClick={handleBack}
                    className="bg-gray-500 text-white px-6 py-2 rounded hover:bg-gray-600 transition font-medium"
                  >
                    Back
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {step === 2 && fineData && (
          <div className="space-y-4">
            <div className="bg-yellow-50 border border-yellow-300 p-4 rounded">
              <h4 className="font-bold text-lg mb-3 text-yellow-800">Fine Payment</h4>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm text-gray-600">Book Name</label>
                  <div className="font-medium">{fineData.bookName}</div>
                </div>
                <div>
                  <label className="block text-sm text-gray-600">Author</label>
                  <div className="font-medium">{fineData.author}</div>
                </div>
                <div>
                  <label className="block text-sm text-gray-600">Issue Date</label>
                  <div className="font-medium">{fineData.issueDate}</div>
                </div>
                <div>
                  <label className="block text-sm text-gray-600">Expected Return</label>
                  <div className="font-medium">{fineData.scheduledReturnDate}</div>
                </div>
                <div>
                  <label className="block text-sm text-gray-600">Actual Return</label>
                  <div className="font-medium">{fineData.actualReturnDate}</div>
                </div>
                <div>
                  <label className="block text-sm text-gray-600">Days Late</label>
                  <div className="font-medium">{fineData.daysLate} days</div>
                </div>
              </div>

              <div className="mb-4 p-3 bg-white rounded border">
                <div className="text-xl font-bold text-center">
                  Fine Amount: ₹{fineData.fine}
                </div>
                <div className="text-center text-sm text-gray-600">
                  (₹10 per day late)
                </div>
              </div>

              {fineData.fine > 0 ? (
                <div className="mb-4">
                  <label className="flex items-center gap-2 p-3 bg-white rounded border cursor-pointer hover:bg-gray-50">
                    <input
                      type="checkbox"
                      checked={finePaid}
                      onChange={(e) => setFinePaid(e.target.checked)}
                      className="h-5 w-5"
                    />
                    <span className="font-medium">I confirm that the fine has been paid</span>
                  </label>
                  <p className="text-sm text-red-600 mt-1">
                    * You must pay the fine before returning the book
                  </p>
                </div>
              ) : (
                <div className="mb-4 p-3 bg-green-100 text-green-800 rounded border">
                  <div className="font-medium flex items-center gap-2">
                    <CheckCircle size={20} />
                    No fine applicable! You can return the book without payment.
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <button
                  onClick={handleConfirmReturn}
                  disabled={fineData.fine > 0 && !finePaid}
                  className={`px-6 py-2 rounded transition font-medium ${
                    fineData.fine > 0 && !finePaid
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-green-500 hover:bg-green-600 text-white'
                  }`}
                >
                  Confirm Return
                </button>
                <button
                  onClick={handleBack}
                  className="bg-gray-500 text-white px-6 py-2 rounded hover:bg-gray-600 transition font-medium"
                >
                  Back
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const BookSearchForm = () => {
    const [searchParams, setSearchParams] = useState({
      name: '',
      category: '',
    });
    const [searchResults, setSearchResults] = useState([]);
    const [selectedBook, setSelectedBook] = useState(null);

    const handleSearch = async (e) => {
      e.preventDefault();

      if (!searchParams.name.trim() && !searchParams.category) {
        showMessage('error', 'Please provide at least one search criteria');
        return;
      }

      try {
        const res = await fetch(`${API_URL}/books/search`, {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify(searchParams),
        });
        const data = await res.json();

        if (data.success) {
          setSearchResults(data.books || []);
          setSelectedBook(null);
          if (data.books.length === 0) {
            showMessage('info', 'No books found matching your criteria');
          } else {
            showMessage('success', `Found ${data.books.length} book(s)`);
          }
        } else {
          showMessage('error', data.message || 'Search failed');
        }
      } catch (err) {
        showMessage('error', 'Search failed');
      }
    };

    return (
      <div className="bg-gray-50 p-6 rounded-lg border">
        <h3 className="text-xl font-bold mb-4">Book Search</h3>
        
        <form onSubmit={handleSearch} className="space-y-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium mb-1">Search by Name</label>
              <input
                type="text"
                value={searchParams.name}
                onChange={(e) =>
                  setSearchParams({ ...searchParams, name: e.target.value })
                }
                className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter book name..."
              />
            </div>

            <div>
              <label className="block font-medium mb-1">Search by Category</label>
              <select
                value={searchParams.category}
                onChange={(e) =>
                  setSearchParams({ ...searchParams, category: e.target.value })
                }
                className="w-full border px-3 py-2 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">-- All Categories --</option>
                <option value="Fiction">Fiction</option>
                <option value="Sci-Fi">Sci-Fi</option>
                <option value="Non-Fiction">Non-Fiction</option>
                <option value="Biography">Biography</option>
                <option value="Technology">Technology</option>
                <option value="Education">Education</option>
              </select>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600 transition font-medium"
            >
              Search Books
            </button>
            <button
              type="button"
              onClick={() => {
                setSearchParams({ name: '', category: '' });
                setSearchResults([]);
                setSelectedBook(null);
              }}
              className="bg-gray-500 text-white px-6 py-2 rounded hover:bg-gray-600 transition font-medium"
            >
              Clear
            </button>
          </div>
        </form>

        {searchResults.length > 0 && (
          <div className="mt-6">
            <h4 className="font-bold text-lg mb-3">
              Search Results ({searchResults.length})
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border p-2 text-left">Type</th>
                    <th className="border p-2 text-left">Name</th>
                    <th className="border p-2 text-left">Author</th>
                    <th className="border p-2 text-left">Category</th>
                    <th className="border p-2 text-left">Serial No</th>
                    <th className="border p-2 text-left">Status</th>
                    <th className="border p-2 text-left">Select</th>
                  </tr>
                </thead>
                <tbody>
                  {searchResults.map((book) => (
                    <tr key={book.id} className="hover:bg-gray-50">
                      <td className="border p-2">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          book.type === 'book' 
                            ? 'bg-blue-100 text-blue-800' 
                            : 'bg-purple-100 text-purple-800'
                        }`}>
                          {book.type}
                        </span>
                      </td>
                      <td className="border p-2 font-medium">{book.name}</td>
                      <td className="border p-2">{book.author}</td>
                      <td className="border p-2">{book.category}</td>
                      <td className="border p-2 font-mono">{book.serialNo}</td>
                      <td className="border p-2">
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${
                            book.available
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {book.available ? 'Available' : 'Issued'}
                        </span>
                      </td>
                      <td className="border p-2 text-center">
                        {book.available && (
                          <input
                            type="radio"
                            name="selectedBook"
                            checked={selectedBook === book.id}
                            onChange={() => setSelectedBook(book.id)}
                            className="h-4 w-4"
                          />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {selectedBook && (
              <div className="mt-4 p-4 bg-blue-50 rounded border border-blue-200">
                <div className="flex justify-between items-center">
                  <div>
                    <h5 className="font-bold text-blue-800">Book Selected</h5>
                    <p className="text-sm text-blue-600">
                      {searchResults.find(b => b.id === selectedBook)?.name}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setCurrentForm('bookIssue');
                      setSelectedBook(null);
                    }}
                    className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 transition font-medium"
                  >
                    Issue This Book
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  // ---------- REPORTS MODULE ----------
  const ReportsModule = ({ activeTab, setActiveTab }) => {
    const [reports, setReports] = useState({
      available: [],
      issued: [],
      overdue: [],
      activeMembers: [],
      transactions: [],
      finesCollected: [],
      finesPending: [],
    });
    const [loading, setLoading] = useState(false);

    const fetchReport = async (endpoint, key) => {
      try {
        setLoading(true);
        const res = await fetch(`${API_URL}${endpoint}`, {
          headers: getHeaders(),
        });
        const data = await res.json();
        if (data.success) {
          setReports(prev => ({
            ...prev,
            [key]:
              data[key] ||
              data.books ||
              data.members ||
              data.transactions ||
              []
          }));
        }
      } catch (err) {
        console.error(`Error fetching ${key}:`, err);
      } finally {
        setLoading(false);
      }
    };

    useEffect(() => {
      switch (activeTab) {
        case 'available':
          fetchReport('/reports/books/available', 'available');
          break;
        case 'issued':
          fetchReport('/reports/books/issued', 'issued');
          break;
        case 'overdue':
          fetchReport('/reports/books/overdue', 'overdue');
          break;
        case 'members':
          fetchReport('/reports/members/active', 'activeMembers');
          break;
        case 'transactions':
          fetchReport('/reports/transactions', 'transactions');
          break;
        case 'collected':
          if (currentUser.role === 'admin') {
            fetchReport('/reports/fines/collected', 'finesCollected');
          }
          break;
        case 'pending':
          if (currentUser.role === 'admin') {
            fetchReport('/reports/fines/pending', 'finesPending');
          }
          break;
        default:
          break;
      }
    }, [activeTab, currentUser]);

    const reportTabs = [
      { id: 'available', label: 'Available Books', icon: '📚', accessible: true },
      { id: 'issued', label: 'Issued Books', icon: '📖', accessible: true },
      { id: 'overdue', label: 'Overdue Books', icon: '⚠️', accessible: true },
      { id: 'members', label: 'Active Members', icon: '👥', accessible: true },
      { id: 'transactions', label: 'All Transactions', icon: '📊', accessible: true },
      { id: 'collected', label: 'Collected Fines', icon: '💰', accessible: currentUser.role === 'admin' },
      { id: 'pending', label: 'Pending Fines', icon: '⏳', accessible: currentUser.role === 'admin' },
    ];

    const renderReportTable = (data, columns, emptyMessage = 'No data available') => {
      if (loading) {
        return (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="mt-2 text-gray-600">Loading report...</p>
          </div>
        );
      }

      if (!data || data.length === 0) {
        return (
          <div className="text-center py-8 text-gray-500">
            {emptyMessage}
          </div>
        );
      }

      return (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-100">
                {columns.map((col, index) => (
                  <th key={index} className="border p-2 text-left font-medium">
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((item, rowIndex) => (
                <tr key={rowIndex} className="hover:bg-gray-50">
                  {columns.map((col, colIndex) => (
                    <td key={colIndex} className="border p-2">
                      {col.render ? col.render(item) : item[col.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    };

    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          <BarChart className="inline mr-2" size={24} />
          Reports Module
        </h2>

        {/* Report Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {reportTabs
            .filter(tab => tab.accessible)
            .map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-lg transition font-medium ${
                  activeTab === tab.id
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
        </div>

        {/* Report Content */}
        <div className="bg-gray-50 rounded-lg border p-4">
          {activeTab === 'available' && (
            <div>
              <h3 className="text-lg font-bold mb-4">Available Books Report</h3>
              {renderReportTable(
                reports.available,
                [
                  { key: 'type', label: 'Type' },
                  { key: 'name', label: 'Name' },
                  { key: 'author', label: 'Author/Director' },
                  { key: 'category', label: 'Category' },
                  { key: 'serialNo', label: 'Serial No' },
                  { 
                    key: 'available', 
                    label: 'Status',
                    render: (item) => (
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        item.available
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {item.available ? 'Available' : 'Issued'}
                      </span>
                    )
                  },
                ],
                'No available books found'
              )}
            </div>
          )}

          {activeTab === 'issued' && (
            <div>
              <h3 className="text-lg font-bold mb-4">Currently Issued Books</h3>
              {renderReportTable(
                reports.issued,
                [
                  { key: 'bookName', label: 'Book Name' },
                  { key: 'author', label: 'Author' },
                  { key: 'serialNo', label: 'Serial No' },
                  { key: 'memberName', label: 'Member Name' },
                  { key: 'issueDate', label: 'Issue Date' },
                  { key: 'returnDate', label: 'Expected Return' },
                ],
                'No books currently issued'
              )}
            </div>
          )}

          {activeTab === 'overdue' && (
            <div>
              <h3 className="text-lg font-bold mb-4">Overdue Books</h3>
              {reports.overdue.length > 0 && (
                <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
                  <p className="font-medium">Total Overdue Fine: ₹{reports.overdue.reduce((sum, item) => sum + (item.fine || 0), 0)}</p>
                </div>
              )}
              {renderReportTable(
                reports.overdue,
                [
                  { key: 'bookName', label: 'Book Name' },
                  { key: 'memberName', label: 'Member Name' },
                  { key: 'issueDate', label: 'Issue Date' },
                  { key: 'returnDate', label: 'Expected Return' },
                  { key: 'daysOverdue', label: 'Days Overdue' },
                  { 
                    key: 'fine', 
                    label: 'Fine',
                    render: (item) => `₹${item.fine || 0}`
                  },
                ],
                'No overdue books'
              )}
            </div>
          )}

          {activeTab === 'members' && (
            <div>
              <h3 className="text-lg font-bold mb-4">Active Members</h3>
              {renderReportTable(
                reports.activeMembers,
                [
                  { key: 'name', label: 'Name' },
                  { key: 'memberNo', label: 'Member No' },
                  { key: 'membershipType', label: 'Membership Type' },
                  { key: 'startDate', label: 'Start Date' },
                  { key: 'endDate', label: 'End Date' },
                ],
                'No active members found'
              )}
            </div>
          )}

          {activeTab === 'transactions' && (
            <div>
              <h3 className="text-lg font-bold mb-4">All Transactions</h3>
              {renderReportTable(
                reports.transactions,
                [
                  { key: 'bookName', label: 'Book Name' },
                  { key: 'memberName', label: 'Member Name' },
                  { key: 'issueDate', label: 'Issue Date' },
                  { key: 'returnDate', label: 'Return Date' },
                  { 
                    key: 'returned', 
                    label: 'Status',
                    render: (item) => (
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        item.returned
                          ? 'bg-green-100 text-green-800'
                          : 'bg-orange-100 text-orange-800'
                      }`}>
                        {item.returned ? 'Returned' : 'Issued'}
                      </span>
                    )
                  },
                ],
                'No transactions found'
              )}
            </div>
          )}

          {activeTab === 'collected' && currentUser.role === 'admin' && (
            <div>
              <h3 className="text-lg font-bold mb-4">Collected Fines Report</h3>
              {reports.finesCollected.length > 0 && (
                <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded">
                  <p className="font-medium">Total Collected: ₹{reports.finesCollected.reduce((sum, item) => sum + (item.fine || 0), 0)}</p>
                </div>
              )}
              {renderReportTable(
                reports.finesCollected,
                [
                  { key: 'bookName', label: 'Book Name' },
                  { key: 'memberName', label: 'Member Name' },
                  { key: 'actualReturnDate', label: 'Return Date' },
                  { key: 'daysLate', label: 'Days Late' },
                  { 
                    key: 'fine', 
                    label: 'Fine',
                    render: (item) => `₹${item.fine || 0}`
                  },
                ],
                'No fines collected yet'
              )}
            </div>
          )}

          {activeTab === 'pending' && currentUser.role === 'admin' && (
            <div>
              <h3 className="text-lg font-bold mb-4">Pending Fines Report</h3>
              {reports.finesPending.length > 0 && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded">
                  <p className="font-medium">Total Pending: ₹{reports.finesPending.reduce((sum, item) => sum + (item.fine || 0), 0)}</p>
                </div>
              )}
              {renderReportTable(
                reports.finesPending,
                [
                  { key: 'bookName', label: 'Book Name' },
                  { key: 'memberName', label: 'Member Name' },
                  { key: 'actualReturnDate', label: 'Return Date' },
                  { key: 'daysLate', label: 'Days Late' },
                  { 
                    key: 'fine', 
                    label: 'Fine',
                    render: (item) => `₹${item.fine || 0}`
                  },
                ],
                'No pending fines'
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  // ---------- MAIN APP ----------
  return (
    <div className="min-h-screen bg-gray-50">
      {currentView === 'login' && <LoginForm />}
      {currentView === 'dashboard' && <Dashboard />}
      {currentView === "flowchart" && (
        <FlowChartPage setCurrentView={setCurrentView} />
      )}

      {/* Floating Chart Button - Only show on dashboard */}
      {currentUser && currentView === 'dashboard' && (
        <button
          onClick={() => setCurrentView("flowchart")}
          className="fixed bottom-6 right-6 bg-green-500 text-white px-6 py-3 rounded-full shadow-lg hover:bg-green-600 transition flex items-center gap-2 z-50"
        >
          <FileText size={20} />
          View Flow Chart
        </button>
      )}

      {/* Floating Back Button when viewing flowchart */}
      {currentView === "flowchart" && (
        <button
          onClick={() => setCurrentView("dashboard")}
          className="fixed top-6 left-6 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition flex items-center gap-2 z-50"
        >
          <ArrowLeft size={16} /> {/* USE IMPORTED ICON */}
          Back to Dashboard
        </button>
      )}
    </div>
  );
}
