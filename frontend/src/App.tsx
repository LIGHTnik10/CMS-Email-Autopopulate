import { Routes, Route, Link, useLocation } from 'react-router-dom';
import AdList from './components/AdList';
import AdForm from './components/AdForm';
import EmailParser from './components/EmailParser';
import Settings from './components/Settings';

function App() {
  const location = useLocation();

  const navLinks = [
    { path: '/', label: 'Advertisements' },
    { path: '/new', label: 'New Ad' },
    { path: '/parse', label: 'Email Parser' },
    { path: '/settings', label: 'Settings' }
  ];

  return (
    <div className="min-h-screen">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <h1 className="text-xl font-bold text-indigo-600">Ad CMS</h1>
              </div>
              <div className="hidden sm:ml-8 sm:flex sm:space-x-4">
                {navLinks.map(link => (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`inline-flex items-center px-3 py-2 text-sm font-medium rounded-md ${
                      location.pathname === link.path
                        ? 'bg-indigo-100 text-indigo-700'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Routes>
          <Route path="/" element={<AdList />} />
          <Route path="/new" element={<AdForm />} />
          <Route path="/edit/:id" element={<AdForm />} />
          <Route path="/parse" element={<EmailParser />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
