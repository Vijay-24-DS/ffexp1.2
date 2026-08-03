"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import { fetchPosts, fetchStories, selectPostsByUser, selectStoriesByUser, selectPostsStatus } from "@/lib/features/posts/postsSlice";
import Link from "next/link";
import styles from "../profile.module.css";
import homeStyles from "../../page.module.css";

function timeAgo(dateStr) {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  const weeks = Math.floor(days / 7);
  return `${weeks}w`;
}

export default function PublicProfile() {
  const params = useParams();
  const router = useRouter();
  const dispatch = useDispatch();
  const username = params.username;
  
  const [profileUser, setProfileUser] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const posts = useSelector((state) => selectPostsByUser(state, username));
  const stories = useSelector((state) => selectStoriesByUser(state, username));
  const status = useSelector(selectPostsStatus);

  useEffect(() => {
    fetchProfileUser();
    dispatch(fetchPosts());
    dispatch(fetchStories());
    const storedUser = localStorage.getItem("user");
    if (storedUser) setCurrentUser(JSON.parse(storedUser));
  }, [username, dispatch]);

  const fetchProfileUser = async () => {
    try {
      const res = await fetch(`/api/users?q=${username}`);
      const users = await res.json();
      const match = users.find(u => u.username === username);
      if (match) {
        setProfileUser(match);
      } else {
        router.push("/404");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async () => {
    if (!currentUser || !profileUser) return;
    try {
      const res = await fetch(`/api/users/${profileUser.username}/follow`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentUserId: currentUser.username })
      });
      if (res.ok) {
        const data = await res.json();
        setProfileUser(prev => ({
          ...prev,
          followers: data.isFollowing
            ? [...(prev.followers || []), currentUser.username]
            : (prev.followers || []).filter(u => u !== currentUser.username)
        }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const isFollowing = profileUser?.followers?.includes(currentUser?.username);

  if (loading || status === 'loading') return <div className="loading">Loading...</div>;
  if (!profileUser) return <div className="loading">User not found</div>;

  return (
    <div className={`container ${styles.profileContainer}`}>
      <div className={styles.header}>
        <div className={styles.avatarSection}>
          <div className={styles.avatarWrapper}>
            {profileUser.profilePic ? (
              <img src={profileUser.profilePic} alt="Profile" className={styles.avatarImg} />
            ) : (
              <div className={styles.avatarPlaceholder}><span>📷</span></div>
            )}
          </div>
        </div>

        <div className={styles.infoSection}>
          <div className={styles.usernameRow}>
            <h2 className={styles.username}>{profileUser.username}</h2>
            {currentUser && currentUser.username !== profileUser.username && (
              <button 
                className={`${styles.editBtn} ${isFollowing ? styles.following : ''}`} 
                onClick={handleFollow}
                style={{ marginLeft: '10px', backgroundColor: isFollowing ? '#efefef' : '#0095f6', color: isFollowing ? 'black' : 'white', border: 'none' }}
              >
                {isFollowing ? 'Unfollow' : 'Follow'}
              </button>
            )}
            <Link href={`/messages?user=${profileUser.username}`} className={styles.editBtn} style={{ marginLeft: '10px' }}>Message</Link>
          </div>
          <div className={styles.statsRow}>
            <span><strong>{posts.length}</strong> posts</span>
            <span><strong>{stories.length}</strong> stories</span>
            <span><strong>{profileUser.followers?.length || 0}</strong> followers</span>
            <span><strong>{profileUser.following?.length || 0}</strong> following</span>
          </div>
          <div className={styles.bio}>
            <strong>{profileUser.fullName}</strong>
            {profileUser.bio && <p>{profileUser.bio}</p>}
          </div>
        </div>
      </div>

      <div className={styles.tabBar}>
        <button className={styles.activeTab}>📷 POSTS</button>
      </div>
      
      <div className={styles.postsGrid}>
        {posts.map((post, index) => (
          <div key={post.id} className={styles.postItem}>
            {post.imageUrl.match(/\.(mp4|webm)$/i) ? (
              <video src={post.imageUrl} className={styles.postImage} muted />
            ) : (
              <img src={post.imageUrl} alt="Post" className={styles.postImage} />
            )}
          </div>
        ))}
        {posts.length === 0 && (
          <div className={styles.noPosts}>
            <div style={{ fontSize: "48px", marginBottom: "16px" }}>📷</div>
            <h3>No Posts Yet</h3>
          </div>
        )}
      </div>
    </div>
  );
}
