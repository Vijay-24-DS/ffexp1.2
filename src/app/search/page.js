"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

export default function Search() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) setCurrentUser(JSON.parse(storedUser));
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const delayDebounceFn = setTimeout(() => {
      searchUsers();
    }, 300);
    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const searchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/users?q=${query}`);
      const data = await res.json();
      setResults(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '600px', margin: '0 auto', paddingTop: '40px' }}>
      <h2>Search</h2>
      <input
        type="text"
        placeholder="Search users..."
        className="input-field"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        style={{ width: '100%', marginBottom: '20px' }}
      />
      {loading && <p>Searching...</p>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {results.map(user => (
          <Link href={`/profile/${user.username}`} key={user.id} style={{ display: 'flex', alignItems: 'center', padding: '10px', border: '1px solid #efefef', borderRadius: '8px', textDecoration: 'none', color: 'inherit' }}>
            {user.profilePic ? (
              <img src={user.profilePic} alt={user.username} style={{ width: '40px', height: '40px', borderRadius: '50%', marginRight: '15px', objectFit: 'cover' }} />
            ) : (
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#dbdbdb', marginRight: '15px' }} />
            )}
            <div style={{ flex: 1 }}>
              <strong style={{ display: 'block' }}>{user.username}</strong>
              <span style={{ color: '#8e8e8e', fontSize: '14px' }}>{user.fullName}</span>
            </div>
            <FollowButton targetUser={user} currentUser={currentUser} />
          </Link>
        ))}
        {!loading && query && results.length === 0 && <p>No users found.</p>}
      </div>
    </div>
  );
}

function FollowButton({ targetUser, currentUser }) {
  const [isFollowing, setIsFollowing] = useState(targetUser.followers?.includes(currentUser?.username));
  const [loading, setLoading] = useState(false);

  const handleFollow = async (e) => {
    e.preventDefault(); // Prevent navigating to profile
    if (!currentUser || loading) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/users/${targetUser.username}/follow`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentUserId: currentUser.username })
      });
      if (res.ok) {
        const data = await res.json();
        setIsFollowing(data.isFollowing);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser || currentUser.username === targetUser.username) return null;

  return (
    <button 
      onClick={handleFollow}
      style={{
        marginLeft: 'auto',
        padding: '5px 15px',
        borderRadius: '8px',
        border: 'none',
        fontWeight: 'bold',
        cursor: 'pointer',
        backgroundColor: isFollowing ? '#efefef' : '#0095f6',
        color: isFollowing ? 'black' : 'white',
        opacity: loading ? 0.7 : 1
      }}
      disabled={loading}
    >
      {isFollowing ? 'Unfollow' : 'Follow'}
    </button>
  );
}
