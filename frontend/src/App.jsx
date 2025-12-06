import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle, BookOpen, Users, FileText, LogOut, BarChart } from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

// Copy this entire file to: frontend/src/App.jsx

export default function LibraryManagementSystem() {
  const [currentUser, setCurrentUser] = useState(null);
  const [currentView, setCurrentView] = useState('login');
  const [currentForm, setCurrentForm] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [issuedBooks, setIssuedBooks] = useState([]);

  useEffect(() => {
    if (currentUser) {
      fetchBooks();
      fetchMembers();
      fetchIssuedBooks();
    }
  }, [currentUser]);

  const fetchBooks = async () => {
    try {
      const res = await fetch(`${API_URL}/books`);
      const data = await res.json();
      setBooks(data);
    } catch (err) {
      console.error('Error fetching books:', err);
    }
  };

  const fetchMembers = async () => {
    try {
      const res = await fetch(`${API_URL}/members`);
      const data = await res.json();
      setMembers(data);
    } catch (err) {
      console.error('Error fetching members:', err);
    }
  };

  const fetchIssuedBooks = async () => {
    try {
      const res = await fetch(`${API_URL}/issued-books`);
      const data = await res.json();
      setIssuedBooks(data);
    } catch (err) {
      console.error('Error fetching issued books:', err);
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const LoginForm = () => {
    const [credentials, setCredentials] = useState({
      username: '',
      password: '',
      role: 'admin'
    });

    const handleLogin = async (e) => {
      e.preventDefault();
      try {
        const res = await fetch(`${API_URL}/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(credentials)
        });
        const data = await res.json();
        
        if (data.success) {
          setCurrentUser(data.user);
          setCurrentView('dashboard');
        } else {
          showMessage('error', 'Invalid credentials');
        }
      } catch (err) {
        showMessage('error', 'Login failed');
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
              <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
              <input
                type="text"
                value={credentials.username}
                onChange={(e) => setCredentials({...credentials, username: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                value={credentials.password}
                onChange={(e) => setCredentials({...credentials, password: e.target.value})}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
              <div className="flex gap-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="admin"
                    checked={credentials.role === 'admin'}
                    onChange={(e) => setCredentials({...credentials, role: e.target.value})}
                    className="mr-2"
                  />
                  Admin
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="user"
                    checked={credentials.role === 'user'}
                    onChange={(e) => setCredentials({...credentials, role: e.target.value})}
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
          
          <div className="mt-4 text-sm text-gray-600 text-center">
            <p>Demo credentials:</p>
            <p>Admin: admin / admin123</p>
            <p>User: user / user123</p>
          </div>
        </div>
      </div>
    );
  };

  const Dashboard = () => {
    return (
      <div className="min-h-screen bg-gray-100">
        <nav className="bg-white shadow-lg">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <BookOpen className="h-8 w-8 text-purple-600" />
                <h1 className="text-2xl font-bold text-gray-800">Library Management System</h1>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-gray-700">Welcome, {currentUser.name} ({currentUser.role})</span>
                <button
                  onClick={() => {
                    setCurrentUser(null);
                    setCurrentView('login');
                    setCurrentForm(null);
                  }}
                  className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </div>
            </div>
          </div>
        </nav>

        <div className="max-w-7xl mx-auto px-4 py-8">
          {message.text && (
            <div className={`mb-4 px-4 py-3 rounded flex items-center gap-2 ${
              message.type === 'success' ? 'bg-green-100 border border-green-400 text-green-700' : 'bg-red-100 border border-red-400 text-red-700'
            }`}>
              {message.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
              {message.text}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            {currentUser.role === 'admin' && (
              <button
                onClick={() => setCurrentView('maintenance')}
                className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition"
              >
                <Users className="h-12 w-12 text-blue-600 mb-2" />
                <h3 className="text-xl font-bold text-gray-800">Maintenance</h3>
                <p className="text-gray-600">Manage books, members & users</p>
              </button>
            )}
            
            <button
              onClick={() => setCurrentView('transactions')}
              className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition"
            >
              <BookOpen className="h-12 w-12 text-green-600 mb-2" />
              <h3 className="text-xl font-bold text-gray-800">Transactions</h3>
              <p className="text-gray-600">Issue & return books</p>
            </button>
            
            <button
              onClick={() => setCurrentView('reports')}
              className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition"
            >
              <BarChart className="h-12 w-12 text-purple-600 mb-2" />
              <h3 className="text-xl font-bold text-gray-800">Reports</h3>
              <p className="text-gray-600">View available books</p>
            </button>
          </div>

          {currentView === 'maintenance' && <MaintenanceModule />}
          {currentView === 'transactions' && <TransactionsModule />}
          {currentView === 'reports' && <ReportsModule />}
        </div>
      </div>
    );
  };

  const MaintenanceModule = () => {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Maintenance Module</h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <button onClick={() => setCurrentForm('addBook')} className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">Add Book</button>
          <button onClick={() => setCurrentForm('updateBook')} className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">Update Book</button>
          <button onClick={() => setCurrentForm('addMember')} className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">Add Member</button>
          <button onClick={() => setCurrentForm('updateMember')} className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">Update Member</button>
          <button onClick={() => setCurrentForm('userManagement')} className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">User Management</button>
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
      serialNo: ''
    });

    const handleSubmit = async (e) => {
      e.preventDefault();
      
      if (!formData.name || !formData.author || !formData.category || !formData.serialNo) {
        showMessage('error', 'All fields are mandatory');
        return;
      }

      try {
        const res = await fetch(`${API_URL}/books`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        const data = await res.json();
        
        if (data.success) {
          showMessage('success', 'Book added successfully');
          setCurrentForm(null);
          fetchBooks();
        } else {
          showMessage('error', data.message);
        }
      } catch (err) {
        showMessage('error', 'Failed to add book');
      }
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-4 mt-4">
        <h3 className="text-xl font-bold">Add Book</h3>
        
        <div>
          <label className="block font-medium mb-1">Type:</label>
          <div className="flex gap-4">
            <label><input type="radio" value="book" checked={formData.type === 'book'} onChange={(e) => setFormData({...formData, type: e.target.value})} /> Book</label>
            <label><input type="radio" value="movie" checked={formData.type === 'movie'} onChange={(e) => setFormData({...formData, type: e.target.value})} /> Movie</label>
          </div>
        </div>
        
        <div>
          <label className="block font-medium mb-1">Name:</label>
          <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full border px-3 py-2 rounded" />
        </div>
        
        <div>
          <label className="block font-medium mb-1">Author/Director:</label>
          <input type="text" value={formData.author} onChange={(e) => setFormData({...formData, author: e.target.value})} className="w-full border px-3 py-2 rounded" />
        </div>
        
        <div>
          <label className="block font-medium mb-1">Category:</label>
          <input type="text" value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className="w-full border px-3 py-2 rounded" />
        </div>
        
        <div>
          <label className="block font-medium mb-1">Serial Number:</label>
          <input type="text" value={formData.serialNo} onChange={(e) => setFormData({...formData, serialNo: e.target.value})} className="w-full border px-3 py-2 rounded" />
        </div>
        
        <button type="submit" className="bg-green-500 text-white px-6 py-2 rounded hover:bg-green-600">Add Book</button>
      </form>
    );
  };

  const UpdateBookForm = () => {
    const [selectedBook, setSelectedBook] = useState('');
    const [formData, setFormData] = useState({
      type: 'book',
      name: '',
      author: '',
      category: '',
      serialNo: ''
    });

    const handleBookSelect = (bookId) => {
      setSelectedBook(bookId);
      const book = books.find(b => b.id === parseInt(bookId));
      if (book) {
        setFormData({
          type: book.type,
          name: book.name,
          author: book.author,
          category: book.category,
          serialNo: book.serialNo
        });
      }
    };

    const handleSubmit = async (e) => {
      e.preventDefault();
      
      if (!formData.name || !formData.author || !formData.category || !formData.serialNo) {
        showMessage('error', 'All fields are mandatory');
        return;
      }

      try {
        const res = await fetch(`${API_URL}/books/${selectedBook}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        const data = await res.json();
        
        if (data.success) {
          showMessage('success', 'Book updated successfully');
          setCurrentForm(null);
          fetchBooks();
        } else {
          showMessage('error', data.message);
        }
      } catch (err) {
        showMessage('error', 'Failed to update book');
      }
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-4 mt-4">
        <h3 className="text-xl font-bold">Update Book</h3>
        
        <div>
          <label className="block font-medium mb-1">Select Book:</label>
          <select value={selectedBook} onChange={(e) => handleBookSelect(e.target.value)} className="w-full border px-3 py-2 rounded">
            <option value="">-- Select Book --</option>
            {books.map(book => (
              <option key={book.id} value={book.id}>{book.name} ({book.serialNo})</option>
            ))}
          </select>
        </div>
        
        {selectedBook && (
          <>
            <div>
              <label className="block font-medium mb-1">Type:</label>
              <div className="flex gap-4">
                <label><input type="radio" value="book" checked={formData.type === 'book'} onChange={(e) => setFormData({...formData, type: e.target.value})} /> Book</label>
                <label><input type="radio" value="movie" checked={formData.type === 'movie'} onChange={(e) => setFormData({...formData, type: e.target.value})} /> Movie</label>
              </div>
            </div>
            
            <div>
              <label className="block font-medium mb-1">Name:</label>
              <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full border px-3 py-2 rounded" />
            </div>
            
            <div>
              <label className="block font-medium mb-1">Author/Director:</label>
              <input type="text" value={formData.author} onChange={(e) => setFormData({...formData, author: e.target.value})} className="w-full border px-3 py-2 rounded" />
            </div>
            
            <div>
              <label className="block font-medium mb-1">Category:</label>
              <input type="text" value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className="w-full border px-3 py-2 rounded" />
            </div>
            
            <div>
              <label className="block font-medium mb-1">Serial Number:</label>
              <input type="text" value={formData.serialNo} onChange={(e) => setFormData({...formData, serialNo: e.target.value})} className="w-full border px-3 py-2 rounded" />
            </div>
            
            <button type="submit" className="bg-green-500 text-white px-6 py-2 rounded hover:bg-green-600">Update Book</button>
          </>
        )}
      </form>
    );
  };

  const AddMemberForm = () => {
    const [formData, setFormData] = useState({
      name: '',
      memberNo: '',
      membershipType: '6 months',
      startDate: new Date().toISOString().split('T')[0]
    });

    const handleSubmit = async (e) => {
      e.preventDefault();
      
      if (!formData.name || !formData.memberNo || !formData.startDate) {
        showMessage('error', 'All fields are mandatory');
        return;
      }

      try {
        const res = await fetch(`${API_URL}/members`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        const data = await res.json();
        
        if (data.success) {
          showMessage('success', 'Member added successfully');
          setCurrentForm(null);
          fetchMembers();
        } else {
          showMessage('error', data.message);
        }
      } catch (err) {
        showMessage('error', 'Failed to add member');
      }
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-4 mt-4">
        <h3 className="text-xl font-bold">Add Membership</h3>
        
        <div>
          <label className="block font-medium mb-1">Name:</label>
          <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full border px-3 py-2 rounded" />
        </div>
        
        <div>
          <label className="block font-medium mb-1">Member Number:</label>
          <input type="text" value={formData.memberNo} onChange={(e) => setFormData({...formData, memberNo: e.target.value})} className="w-full border px-3 py-2 rounded" />
        </div>
        
        <div>
          <label className="block font-medium mb-1">Membership Duration:</label>
          <div className="flex gap-4">
            <label><input type="radio" value="6 months" checked={formData.membershipType === '6 months'} onChange={(e) => setFormData({...formData, membershipType: e.target.value})} /> 6 Months</label>
            <label><input type="radio" value="1 year" checked={formData.membershipType === '1 year'} onChange={(e) => setFormData({...formData, membershipType: e.target.value})} /> 1 Year</label>
            <label><input type="radio" value="2 years" checked={formData.membershipType === '2 years'} onChange={(e) => setFormData({...formData, membershipType: e.target.value})} /> 2 Years</label>
          </div>
        </div>
        
        <div>
          <label className="block font-medium mb-1">Start Date:</label>
          <input type="date" value={formData.startDate} onChange={(e) => setFormData({...formData, startDate: e.target.value})} className="w-full border px-3 py-2 rounded" />
        </div>
        
        <button type="submit" className="bg-green-500 text-white px-6 py-2 rounded hover:bg-green-600">Add Membership</button>
      </form>
    );
  };

  const UpdateMemberForm = () => {
    const [selectedMember, setSelectedMember] = useState('');
    const [memberData, setMemberData] = useState(null);
    const [action, setAction] = useState('extend');
    const [extensionDuration, setExtensionDuration] = useState('6 months');

    const handleMemberSelect = (memberId) => {
      setSelectedMember(memberId);
      const member = members.find(m => m.id === parseInt(memberId));
      if (member) {
        setMemberData(member);
      }
    };

    const handleSubmit = async (e) => {
      e.preventDefault();

      try {
        const res = await fetch(`${API_URL}/members/${selectedMember}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action, extensionDuration })
        });
        const data = await res.json();
        
        if (data.success) {
          showMessage('success', 'Member updated successfully');
          setCurrentForm(null);
          fetchMembers();
        } else {
          showMessage('error', data.message);
        }
      } catch (err) {
        showMessage('error', 'Failed to update member');
      }
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-4 mt-4">
        <h3 className="text-xl font-bold">Update Membership</h3>
        
        <div>
          <label className="block font-medium mb-1">Select Member:</label>
          <select value={selectedMember} onChange={(e) => handleMemberSelect(e.target.value)} className="w-full border px-3 py-2 rounded">
            <option value="">-- Select Member --</option>
            {members.map(member => (
              <option key={member.id} value={member.id}>{member.memberNo} - {member.name}</option>
            ))}
          </select>
        </div>
        
        {memberData && (
          <>
            <div>
              <label className="block font-medium mb-1">Name:</label>
              <input type="text" value={memberData.name} readOnly className="w-full border px-3 py-2 rounded bg-gray-100" />
            </div>
            
            <div>
              <label className="block font-medium mb-1">Current End Date:</label>
              <input type="text" value={memberData.endDate} readOnly className="w-full border px-3 py-2 rounded bg-gray-100" />
            </div>
            
            <div>
              <label className="block font-medium mb-1">Action:</label>
              <div className="flex gap-4">
                <label><input type="radio" value="extend" checked={action === 'extend'} onChange={(e) => setAction(e.target.value)} /> Extend</label>
                <label><input type="radio" value="cancel" checked={action === 'cancel'} onChange={(e) => setAction(e.target.value)} /> Cancel</label>
              </div>
            </div>
            
            {action === 'extend' && (
              <div>
                <label className="block font-medium mb-1">Extension Duration:</label>
                <div className="flex gap-4">
                  <label><input type="radio" value="6 months" checked={extensionDuration === '6 months'} onChange={(e) => setExtensionDuration(e.target.value)} /> 6 Months</label>
                  <label><input type="radio" value="1 year" checked={extensionDuration === '1 year'} onChange={(e) => setExtensionDuration(e.target.value)} /> 1 Year</label>
                  <label><input type="radio" value="2 years" checked={extensionDuration === '2 years'} onChange={(e) => setExtensionDuration(e.target.value)} /> 2 Years</label>
                </div>
              </div>
            )}
            
            <button type="submit" className="bg-green-500 text-white px-6 py-2 rounded hover:bg-green-600">Update Membership</button>
          </>
        )}
      </form>
    );
  };

  const UserManagementForm = () => {
    const [formData, setFormData] = useState({
      userType: 'new',
      name: '',
      username: '',
      password: '',
      role: 'user'
    });

    const handleSubmit = async (e) => {
      e.preventDefault();
      
      if (!formData.name) {
        showMessage('error', 'Name is mandatory');
        return;
      }

      try {
        const res = await fetch(`${API_URL}/users`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        const data = await res.json();
        
        if (data.success) {
          showMessage('success', 'User added successfully');
          setCurrentForm(null);
        } else {
          showMessage('error', data.message);
        }
      } catch (err) {
        showMessage('error', 'Failed to add user');
      }
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-4 mt-4">
        <h3 className="text-xl font-bold">User Management</h3>
        
        <div>
          <label className="block font-medium mb-1">User Type:</label>
          <div className="flex gap-4">
            <label><input type="radio" value="new" checked={formData.userType === 'new'} onChange={(e) => setFormData({...formData, userType: e.target.value})} /> New User</label>
            <label><input type="radio" value="existing" checked={formData.userType === 'existing'} onChange={(e) => setFormData({...formData, userType: e.target.value})} /> Existing User</label>
          </div>
        </div>
        
        <div>
          <label className="block font-medium mb-1">Name:</label>
          <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full border px-3 py-2 rounded" />
        </div>
        
        <div>
          <label className="block font-medium mb-1">Username:</label>
          <input type="text" value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})} className="w-full border px-3 py-2 rounded" />
        </div>
        
        <div>
          <label className="block font-medium mb-1">Password:</label>
          <input type="password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} className="w-full border px-3 py-2 rounded" />
        </div>
        
        <div>
          <label className="block font-medium mb-1">Role:</label>
          <div className="flex gap-4">
            <label><input type="radio" value="admin" checked={formData.role === 'admin'} onChange={(e) => setFormData({...formData, role: e.target.value})} /> Admin</label>
            <label><input type="radio" value="user" checked={formData.role === 'user'} onChange={(e) => setFormData({...formData, role: e.target.value})} /> User</label>
          </div>
        </div>
        
        <button type="submit" className="bg-green-500 text-white px-6 py-2 rounded hover:bg-green-600">Save User</button>
      </form>
    );
  };

  const TransactionsModule = () => {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Transactions Module</h2>
        <div className="flex gap-4 mb-6">
          <button onClick={() => setCurrentForm('bookIssue')} className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600">Book Issue</button>
          <button onClick={() => setCurrentForm('returnBook')} className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600">Return Book</button>
        </div>
        
        {currentForm === 'bookIssue' && <BookIssueForm />}
        {currentForm === 'returnBook' && <ReturnBookForm />}
      </div>
    );
  };

  const BookIssueForm = () => {
    const availableBooks = books.filter(b => b.available);
    const [selectedBook, setSelectedBook] = useState('');
    const [formData, setFormData] = useState({
      memberName: '',
      issueDate: new Date().toISOString().split('T')[0],
      returnDate: '',
      remarks: ''
    });

    const handleBookSelect = (bookId) => {
      setSelectedBook(bookId);
      const issueDate = new Date(formData.issueDate);
      const returnDate = new Date(issueDate);
      returnDate.setDate(returnDate.getDate() + 15);
      setFormData({...formData, returnDate: returnDate.toISOString().split('T')[0]});
    };

    const handleIssueDateChange = (date) => {
      const issueDate = new Date(date);
      const returnDate = new Date(issueDate);
      returnDate.setDate(returnDate.getDate() + 15);
      setFormData({...formData, issueDate: date, returnDate: returnDate.toISOString().split('T')[0]});
    };

    const handleSubmit = async (e) => {
      e.preventDefault();
      
      if (!selectedBook) {
        showMessage('error', 'Please select a book');
        return;
      }
      
      if (!formData.memberName || !formData.issueDate || !formData.returnDate) {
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
        showMessage('error', 'Return date cannot be more than 15 days from issue date');
        return;
      }

      try {
        const res = await fetch(`${API_URL}/issue`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            bookId: parseInt(selectedBook),
            ...formData
          })
        });
        const data = await res.json();
        
        if (data.success) {
          showMessage('success', 'Book issued successfully');
          setCurrentForm(null);
          fetchBooks();
          fetchIssuedBooks();
        } else {
          showMessage('error', data.message);
        }
      } catch (err) {
        showMessage('error', 'Failed to issue book');
      }
    };

    const book = books.find(b => b.id === parseInt(selectedBook));

    return (
      <form onSubmit={handleSubmit} className="space-y-4 mt-4">
        <h3 className="text-xl font-bold">Book Issue</h3>
        
        <div>
          <label className="block font-medium mb-1">Select Book:</label>
          <select value={selectedBook} onChange={(e) => handleBookSelect(e.target.value)} className="w-full border px-3 py-2 rounded">
            <option value="">-- Select Book --</option>
            {availableBooks.map(b => (
              <option key={b.id} value={b.id}>{b.name} - {b.author}</option>
            ))}
          </select>
        </div>
        
        {selectedBook && (
          <>
            <div>
              <label className="block font-medium mb-1">Author/Director:</label>
              <input type="text" value={book?.author || ''} readOnly className="w-full border px-3 py-2 rounded bg-gray-100" />
            </div>
            
            <div>
              <label className="block font-medium mb-1">Member Name:</label>
              <input type="text" value={formData.memberName} onChange={(e) => setFormData({...formData, memberName: e.target.value})} className="w-full border px-3 py-2 rounded" />
            </div>
            
            <div>
              <label className="block font-medium mb-1">Issue Date:</label>
              <input type="date" value={formData.issueDate} onChange={(e) => handleIssueDateChange(e.target.value)} className="w-full border px-3 py-2 rounded" />
            </div>
            
            <div>
              <label className="block font-medium mb-1">Return Date (Max 15 days):</label>
              <input type="date" value={formData.returnDate} onChange={(e) => setFormData({...formData, returnDate: e.target.value})} className="w-full border px-3 py-2 rounded" />
            </div>
            
            <div>
              <label className="block font-medium mb-1">Remarks (Optional):</label>
              <textarea value={formData.remarks} onChange={(e) => setFormData({...formData, remarks: e.target.value})} className="w-full border px-3 py-2 rounded" rows="3"></textarea>
            </div>
            
            <button type="submit" className="bg-green-500 text-white px-6 py-2 rounded hover:bg-green-600">Issue Book</button>
          </>
        )}
      </form>
    );
  };

  const ReturnBookForm = () => {
    const [selectedIssue, setSelectedIssue] = useState('');
    const [issueData, setIssueData] = useState(null);
    const [fineData, setFineData] = useState(null);
    const [finePaid, setFinePaid] = useState(false);
    const [serialNo, setSerialNo] = useState('');

    const handleIssueSelect = (issueId) => {
      setSelectedIssue(issueId);
      const issue = issuedBooks.find(ib => ib.id === parseInt(issueId));
      if (issue) {
        setIssueData(issue);
        setSerialNo(issue.serialNo);
      }
    };

    const calculateFine = async () => {
      if (!serialNo) {
        showMessage('error', 'Serial number is mandatory');
        return;
      }

      try {
        const res = await fetch(`${API_URL}/return/${selectedIssue}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            serialNo,
            actualReturnDate: new Date().toISOString().split('T')[0]
          })
        });
        const data = await res.json();
        
        if (data.success) {
          setFineData(data);
        } else {
          showMessage('error', data.message);
        }
      } catch (err) {
        showMessage('error', 'Failed to calculate fine');
      }
    };

    const handleConfirmReturn = async () => {
      if (fineData.fine > 0 && !finePaid) {
        showMessage('error', 'Please pay the fine before returning the book');
        return;
      }

      try {
        const res = await fetch(`${API_URL}/return/${selectedIssue}/confirm`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            serialNo,
            actualReturnDate: new Date().toISOString().split('T')[0],
            fine: fineData.fine,
            finePaid
          })
        });
        const data = await res.json();
        
        if (data.success) {
          showMessage('success', 'Book returned successfully');
          setCurrentForm(null);
          fetchBooks();
          fetchIssuedBooks();
          setFineData(null);
          setFinePaid(false);
        } else {
          showMessage('error', data.message);
        }
      } catch (err) {
        showMessage('error', 'Failed to return book');
      }
    };

    return (
      <div className="space-y-4 mt-4">
        <h3 className="text-xl font-bold">Return Book</h3>
        
        <div>
          <label className="block font-medium mb-1">Select Book:</label>
          <select value={selectedIssue} onChange={(e) => handleIssueSelect(e.target.value)} className="w-full border px-3 py-2 rounded">
            <option value="">-- Select Book --</option>
            {issuedBooks.map(ib => (
              <option key={ib.id} value={ib.id}>{ib.bookName} - {ib.memberName}</option>
            ))}
          </select>
        </div>
        
        {issueData && !fineData && (
          <>
            <div>
              <label className="block font-medium mb-1">Author/Director:</label>
              <input type="text" value={issueData.author} readOnly className="w-full border px-3 py-2 rounded bg-gray-100" />
            </div>
            
            <div>
              <label className="block font-medium mb-1">Serial Number:</label>
              <input type="text" value={serialNo} onChange={(e) => setSerialNo(e.target.value)} className="w-full border px-3 py-2 rounded" />
            </div>
            
            <div>
              <label className="block font-medium mb-1">Issue Date:</label>
              <input type="text" value={issueData.issueDate} readOnly className="w-full border px-3 py-2 rounded bg-gray-100" />
            </div>
            
            <div>
              <label className="block font-medium mb-1">Expected Return Date:</label>
              <input type="text" value={issueData.returnDate} readOnly className="w-full border px-3 py-2 rounded bg-gray-100" />
            </div>
            
            <div>
              <label className="block font-medium mb-1">Member Name:</label>
              <input type="text" value={issueData.memberName} readOnly className="w-full border px-3 py-2 rounded bg-gray-100" />
            </div>
            
            <button onClick={calculateFine} className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600">Calculate Fine</button>
          </>
        )}
        
        {fineData && (
          <div className="bg-yellow-50 border border-yellow-300 p-4 rounded">
            <h4 className="font-bold text-lg mb-2">Fine Payment</h4>
            <p className="mb-2">Days Late: {fineData.daysLate}</p>
            <p className="mb-2 text-xl font-bold">Fine Amount: ${fineData.fine}</p>
            
            {fineData.fine > 0 ? (
              <div className="mb-4">
                <label className="flex items-center gap-2">
                  <input type="checkbox" checked={finePaid} onChange={(e) => setFinePaid(e.target.checked)} />
                  <span className="font-medium">Fine Paid</span>
                </label>
              </div>
            ) : (
              <p className="text-green-600 font-medium mb-4">No fine applicable!</p>
            )}
            
            <button onClick={handleConfirmReturn} className="bg-green-500 text-white px-6 py-2 rounded hover:bg-green-600">Confirm Return</button>
          </div>
        )}
      </div>
    );
  };

  const ReportsModule = () => {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Reports Module</h2>
        <button onClick={() => setCurrentForm('bookAvailable')} className="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600 mb-4">Book Available Search</button>
        
        {currentForm === 'bookAvailable' && <BookAvailableReport />}
      </div>
    );
  };

  const BookAvailableReport = () => {
    const [searchParams, setSearchParams] = useState({
      name: '',
      category: ''
    });
    const [searchResults, setSearchResults] = useState([]);
    const [selectedBook, setSelectedBook] = useState(null);

    const handleSearch = async (e) => {
      e.preventDefault();
      
      if (!searchParams.name && !searchParams.category) {
        showMessage('error', 'Please provide at least one search criteria');
        return;
      }

      try {
        const res = await fetch(`${API_URL}/books/search`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(searchParams)
        });
        const data = await res.json();
        
        if (data.success) {
          setSearchResults(data.books);
          if (data.books.length === 0) {
            showMessage('error', 'No books found matching your criteria');
          }
        } else {
          showMessage('error', data.message);
        }
      } catch (err) {
        showMessage('error', 'Search failed');
      }
    };

    return (
      <div className="space-y-4 mt-4">
        <h3 className="text-xl font-bold">Book Available Search</h3>
        
        <form onSubmit={handleSearch} className="space-y-4">
          <div>
            <label className="block font-medium mb-1">Search by Name:</label>
            <input
              type="text"
              value={searchParams.name}
              onChange={(e) => setSearchParams({...searchParams, name: e.target.value})}
              className="w-full border px-3 py-2 rounded"
              placeholder="Enter book name..."
            />
          </div>
          
          <div>
            <label className="block font-medium mb-1">Search by Category:</label>
            <select
              value={searchParams.category}
              onChange={(e) => setSearchParams({...searchParams, category: e.target.value})}
              className="w-full border px-3 py-2 rounded"
            >
              <option value="">-- Select Category --</option>
              <option value="Fiction">Fiction</option>
              <option value="Non-Fiction">Non-Fiction</option>
              <option value="Sci-Fi">Sci-Fi</option>
              <option value="Biography">Biography</option>
            </select>
          </div>
          
          <button type="submit" className="bg-purple-500 text-white px-6 py-2 rounded hover:bg-purple-600">Search</button>
        </form>
        
        {searchResults.length > 0 && (
          <div className="mt-6">
            <h4 className="font-bold text-lg mb-3">Search Results</h4>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border p-2">Type</th>
                    <th className="border p-2">Name</th>
                    <th className="border p-2">Author/Director</th>
                    <th className="border p-2">Category</th>
                    <th className="border p-2">Serial No</th>
                    <th className="border p-2">Status</th>
                    <th className="border p-2">Select</th>
                  </tr>
                </thead>
                <tbody>
                  {searchResults.map(book => (
                    <tr key={book.id}>
                      <td className="border p-2">{book.type}</td>
                      <td className="border p-2">{book.name}</td>
                      <td className="border p-2">{book.author}</td>
                      <td className="border p-2">{book.category}</td>
                      <td className="border p-2">{book.serialNo}</td>
                      <td className="border p-2">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${book.available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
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
                          />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div>
      {currentView === 'login' && <LoginForm />}
      {currentView === 'dashboard' && <Dashboard />}
      
      <button
        onClick={() => alert('Flow Chart: This link would show the system architecture and flow diagram')}
        className="fixed bottom-6 right-6 bg-green-500 text-white px-6 py-3 rounded-full shadow-lg hover:bg-green-600 flex items-center gap-2"
      >
        <FileText size={20} />
        View Chart
      </button>
    </div>
  );
}