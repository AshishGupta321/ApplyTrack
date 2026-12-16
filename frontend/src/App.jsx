
import { useState } from 'react';
import './App.css';

const API = 'http://localhost:5001/api/auth';

function App() {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  // Update form fields
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setMessage('');
  };

  // Switch between Login and Register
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

  // Submit form
    // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    const email = form.email.trim().toLowerCase();
    const password = form.password;
    const confirmPassword = form.confirmPassword;

    // Registration validation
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
      const endpoint = isLogin ? '/login' : '/register';

      const body = isLogin
        ? {
            email,
            password,
          }
        : {
            name: form.name.trim(),
            email,
            password,
            confirmPassword, // the backend validator requires this field
          };

      const response = await fetch(`${API}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
      }

      if (isLogin) {
        setMessage(`Welcome back, ${data.user.name}! Login successful.`);
      } else {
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
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="auth-page">
      <nav className="navbar">
        <div className="brand">
          <span className="brand-icon">A</span>
          ApplyTrack
        </div>

        <span className="nav-text">
          Your career journey, organized.
        </span>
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

          <h2>
            {isLogin ? 'Welcome back!' : 'Create your account'}
          </h2>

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
                  onClick={() => setShowPassword((prev) => !prev)}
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

            <button
              type="submit"
              className="submit-btn"
              disabled={loading}
            >
              {loading
                ? 'Please wait...'
                : isLogin
                  ? 'Login to ApplyTrack'
                  : 'Create Account'}
            </button>
          </form>

          <p className="switch-text">
            {isLogin
              ? "Don't have an account?"
              : 'Already registered?'}

            <button
              type="button"
              onClick={() => switchMode(!isLogin)}
            >
              {isLogin ? ' Register' : ' Login'}
            </button>
          </p>
        </section>
      </main>

      <footer>
        © 2026 ApplyTrack. Built for your next opportunity.
      </footer>
    </div>
  );
}

export default App;
