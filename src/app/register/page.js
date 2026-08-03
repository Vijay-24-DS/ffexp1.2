"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from '../login/login.module.css';

export default function Register() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);

  const handleNextStep = (e) => {
    e.preventDefault();
    if (!identifier || !password) {
      setError("Please enter email/phone and password.");
      return;
    }
    setError('');
    setStep(2);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, fullName, username, password }),
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem('user', JSON.stringify(data.user));
        router.push('/');
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.authContainer}>
      <div className={styles.authBox}>
        <h1 className={styles.logo}>Spicy</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '20px', fontWeight: '600' }}>
          Sign up to see photos and videos from your friends.
        </p>
        {step === 1 ? (
          <form onSubmit={handleNextStep} className={styles.form}>
            <input
              type="text"
              placeholder="Mobile Number or Email"
              className="input-field"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              required
            />
            <input
              type="text"
              placeholder="Full Name"
              className="input-field"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            <div className={styles.passwordContainer}>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                className={styles.passwordInput}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className={styles.toggleBtn}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            <button type="submit" className="btn-primary" style={{ marginTop: '10px' }}>
              Next
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className={styles.form}>
            <p style={{ fontSize: '14px', marginBottom: '10px' }}>Set your username to complete registration.</p>
            <input
              type="text"
              placeholder="Username"
              className="input-field"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            <button type="button" onClick={() => setStep(1)} style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '5px', textAlign: 'left' }}>
              &larr; Back
            </button>
            <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: '10px' }}>
              {loading ? 'Signing up...' : 'Sign up'}
            </button>
          </form>
        )}
        {error && <p className={styles.error}>{error}</p>}
      </div>
      <div className={styles.authBox}>
        <p>
          Have an account? <Link href="/login" className={styles.link}>Log in</Link>
        </p>
      </div>
    </div>
  );
}
