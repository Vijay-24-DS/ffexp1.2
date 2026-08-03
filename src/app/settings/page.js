"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './settings.module.css';

export default function Settings() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [archivedPosts, setArchivedPosts] = useState([]);
  const [archivedStories, setArchivedStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('posts'); // posts or stories

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      router.push('/login');
    } else {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      fetchArchivedData(parsedUser.username);
    }
  }, [router]);

  const fetchArchivedData = async (username) => {
    try {
      const [postsRes, storiesRes] = await Promise.all([
        fetch('/api/posts?archived=true'),
        fetch('/api/stories?archived=true')
      ]);
      
      const postsData = await postsRes.json();
      const storiesData = await storiesRes.json();
      
      setArchivedPosts(postsData.filter(p => p.userId === username));
      setArchivedStories(storiesData.filter(s => s.userId === username));
    } catch (error) {
      console.error("Failed to fetch archived data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleUnarchive = async (id, type) => {
    try {
      const endpoint = type === 'post' ? `/api/posts/${id}/archive` : `/api/stories/${id}/archive`;
      const res = await fetch(endpoint, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isArchived: false }),
      });

      if (res.ok) {
        if (type === 'post') {
          setArchivedPosts(archivedPosts.filter(p => p.id !== id));
        } else {
          setArchivedStories(archivedStories.filter(s => s.id !== id));
        }
      }
    } catch (error) {
      console.error(`Failed to unarchive ${type}`, error);
    }
  };

  if (!user || loading) return <div className="loading">Loading...</div>;

  return (
    <div className={`container ${styles.settingsContainer}`}>
      <div className={styles.sidebar}>
        <h3>Settings</h3>
        <ul className={styles.menu}>
          <li className={styles.activeMenuItem}>Archive</li>
          {/* Add more settings here in future */}
        </ul>
      </div>
      
      <div className={styles.content}>
        <h2>Your Archive</h2>
        
        <div className={styles.tabs}>
          <button 
            className={activeTab === 'posts' ? styles.activeTab : styles.tab} 
            onClick={() => setActiveTab('posts')}
          >
            Posts
          </button>
          <button 
            className={activeTab === 'stories' ? styles.activeTab : styles.tab} 
            onClick={() => setActiveTab('stories')}
          >
            Stories
          </button>
        </div>

        <div className={styles.grid}>
          {activeTab === 'posts' && archivedPosts.length === 0 && <p className={styles.empty}>No archived posts.</p>}
          {activeTab === 'stories' && archivedStories.length === 0 && <p className={styles.empty}>No archived stories.</p>}

          {(activeTab === 'posts' ? archivedPosts : archivedStories).map(item => (
            <div key={item.id} className={styles.gridItem}>
              {item.imageUrl.includes('.mp4') || item.imageUrl.includes('.webm') ? (
                <video src={item.imageUrl} className={styles.image} muted />
              ) : (
                <img src={item.imageUrl} alt="Archived" className={styles.image} />
              )}
              <div className={styles.overlay}>
                <button 
                  className="btn-primary" 
                  onClick={() => handleUnarchive(item.id, activeTab === 'posts' ? 'post' : 'story')}
                >
                  Unarchive
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
