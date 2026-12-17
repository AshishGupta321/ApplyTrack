
import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Sun, Moon } from 'lucide-react';
import '../App.css';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';

function Auth() {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const [darkMode, setDarkMode] = useState(
    () => localStorage.getItem('applytrack-theme') === 'dark'
  );

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('applytrack-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setMessage('');
  };

  const switchMode = (loginMode) => {
    setIsLogin(loginMode);
    setMessage('');
    setShowPassword(false);
    setForm((prev) => ({
      ...prev,
      password: '',
      confirmPassword: '',
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    const email = form.email.trim().toLowerCase();
    const { password, confirmPassword } = form;

    if (!isLogin) {
      if (password.length < 8) {
        setMessage('Password must be at least 8 characters');
        return;
      }

      if (password !== confirmPassword) {
        setMessage('Passwords do not match. Please enter them again.');
        return;
      }
    }

    setLoading(true);

    try {
      if (isLogin) {
        await login(email, password);
        navigate('/dashboard');
      } else {
        await register({
          name: form.name.trim(),
          email,
          password,
          confirmPassword,
        });

        setMessage('Account created successfully! Please log in.');
        setIsLogin(true);
        setForm({
          name: '',
          email,
          password: '',
          confirmPassword: '',
        });
      }
    } catch (error) {
      setMessage(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <div className={`auth-page ${darkMode ? 'auth-dark' : ''}`}>
      <nav className="navbar">
        <div className="brand">
          <span className="brand-icon">A</span>
          ApplyTrack
        </div>

        <div className="auth-nav-right">
          <span className="nav-text">Your career journey, organized.</span>

          <button
            type="button"
            className="auth-theme-toggle"
            onClick={() => setDarkMode((previous) => !previous)}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            title={darkMode ? 'Light mode' : 'Dark mode'}
          >
            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </nav>

      <main className="auth-container">
        <section className="welcome-section">
          <span className="eyebrow">YOUR CAREER COMPANION</span>

          <h1>
            Stay organized.
            <br />
            Get hired.
          </h1>

          <p>
            Track applications, manage interviews and keep
            your career goals moving forward.
          </p>

          <div className="feature-list">
            <div>✓ Track all your job applications</div>
            <div>✓ Never miss an interview</div>
            <div>✓ Monitor your application progress</div>
          </div>
        </section>

        <section className="auth-card">
          <div className="tabs">
            <button
              type="button"
              className={isLogin ? 'active' : ''}
              onClick={() => switchMode(true)}
            >
              Login
            </button>

            <button
              type="button"
              className={!isLogin ? 'active' : ''}
              onClick={() => switchMode(false)}
            >
              Register
            </button>
          </div>

          <h2>{isLogin ? 'Welcome back!' : 'Create your account'}</h2>

          <p className="card-subtitle">
            {isLogin
              ? 'Enter your details to access your account.'
              : 'Start organizing your job search today.'}
          </p>

          <form onSubmit={handleSubmit}>
            {!isLogin && (
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  placeholder="Your name"
                  value={form.name}
                  onChange={handleChange}
                  autoComplete="name"
                  required
                />
              </div>
            )}

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>

              <div className="password-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((previous) => !previous)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {!isLogin && (
              <div className="form-group">
                <label>Confirm Password</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />
              </div>
            )}

            {message && (
              <div className="message" role="alert">
                {message}
              </div>
            )}

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading
                ? 'Please wait...'
                : isLogin
                  ? 'Login to ApplyTrack'
                  : 'Create Account'}
            </button>
          </form>

          <p className="switch-text">
            {isLogin ? "Don't have an account?" : 'Already registered?'}
            <button
              type="button"
              onClick={() => switchMode(!isLogin)}
            >
              {isLogin ? ' Register' : ' Login'}
            </button>
          </p>
        </section>
      </main>

      <footer>© 2026 ApplyTrack. Built for your next opportunity.</footer>
    </div>
  );
}

export default Auth;
