"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import { fetchPosts, fetchStories, deletePost, archivePost, selectPostsByUser, selectStoriesByUser, selectPostsStatus } from "@/lib/features/posts/postsSlice";
import Link from "next/link";
import styles from "./profile.module.css";
import homeStyles from "../page.module.css"; // Reuse story modal CSS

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

export default function Profile() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [user, setUser] = useState(null);
  
  // Use memoized selectors (Exp 1.2.2)
  const posts = useSelector((state) => selectPostsByUser(state, user?.username));
  const stories = useSelector((state) => selectStoriesByUser(state, user?.username));
  const status = useSelector(selectPostsStatus);
  
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(null); // post id of open menu
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [viewingStory, setViewingStory] = useState(null);
  const [storyProgress, setStoryProgress] = useState(0);
  const [viewingPost, setViewingPost] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      router.push("/login");
    } else {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      fetchUserData(parsedUser.id, parsedUser.username);
    }
  }, [router]);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = () => setMenuOpen(null);
    if (menuOpen) {
      document.addEventListener("click", handleClickOutside);
      return () => document.removeEventListener("click", handleClickOutside);
    }
  }, [menuOpen]);

  // Story viewer auto-close
  useEffect(() => {
    if (!viewingStory) {
      setStoryProgress(0);
      return;
    }
    setStoryProgress(0);
    const interval = setInterval(() => {
      setStoryProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setViewingStory(null);
          return 0;
        }
        return prev + 2;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [viewingStory]);

  const fetchUserData = async (userId, username) => {
    try {
      const userRes = await fetch(`/api/users/${userId}`);
      const userData = await userRes.json();

      setUser(userData);
      localStorage.setItem("user", JSON.stringify(userData));
      
      // Dispatch Redux actions instead of local fetch
      dispatch(fetchPosts());
      dispatch(fetchStories());
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(`/api/users/${user.id}/photo`, {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        fetchUserData(user.id, user.username);
      }
    } catch (error) {
      console.error("Failed to upload photo", error);
    }
  };

  const handleDeletePost = async (postId) => {
    if (!confirm("Are you sure you want to delete this post?")) return;

    try {
      await dispatch(deletePost(postId)).unwrap();
    } catch (error) {
      console.error("Failed to delete post", error);
    }
    setMenuOpen(null);
  };

  const handleArchivePost = async (postId) => {
    try {
      await dispatch(archivePost(postId)).unwrap();
    } catch (error) {
      console.error("Failed to archive post", error);
    }
    setMenuOpen(null);
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    router.push("/login");
  };

  if (!user || loading || status === 'loading') return <div className="loading">Loading...</div>;

  return (
    <div className={`container ${styles.profileContainer}`}>
      {/* Avatar View Modal */}
      {showAvatarModal && (
        <div className={styles.avatarModal} onClick={() => setShowAvatarModal(false)}>
          <div className={styles.avatarModalContent} onClick={(e) => e.stopPropagation()}>
            <button className={styles.avatarModalClose} onClick={() => setShowAvatarModal(false)}>✕</button>
            <div className={styles.avatarModalRing}>
              {user.profilePic ? (
                <img src={user.profilePic} alt="Profile" className={styles.avatarModalImg} />
              ) : (
                <div className={styles.avatarModalPlaceholder}>📷</div>
              )}
            </div>
            <p className={styles.avatarModalName}>{user.username}</p>
            <button
              className={styles.avatarModalEditBtn}
              onClick={() => {
                setShowAvatarModal(false);
                fileInputRef.current.click();
              }}
            >
              Change profile photo
            </button>
          </div>
        </div>
      )}

      {/* Story Viewer Modal */}
      {viewingStory && (
        <div className={homeStyles.storyModal} onClick={() => setViewingStory(null)}>
          <div className={homeStyles.storyModalContent} onClick={(e) => e.stopPropagation()}>
            <div className={homeStyles.storyProgressBar}>
              <div className={homeStyles.storyProgressFill} style={{ width: `${storyProgress}%` }} />
            </div>
            <div className={homeStyles.storyModalHeader}>
              {user.profilePic ? (
                <img src={user.profilePic} alt="Profile" className={homeStyles.storyModalAvatar} />
              ) : (
                <div className={homeStyles.storyModalAvatar} style={{ background: '#333' }} />
              )}
              <span className={homeStyles.storyModalUser}>{viewingStory.userId}</span>
              <span className={homeStyles.storyModalTime}>{timeAgo(viewingStory.createdAt)}</span>
              <button className={homeStyles.storyCloseBtn} onClick={() => setViewingStory(null)}>✕</button>
            </div>
            <img src={viewingStory.imageUrl} alt="Story" className={homeStyles.storyModalImage} />
          </div>
        </div>
      )}

      {/* Post Viewer Modal */}
      {viewingPost && (
        <div className={homeStyles.storyModal} onClick={() => setViewingPost(null)}>
          <div className={homeStyles.storyModalContent} onClick={(e) => e.stopPropagation()} style={{ height: 'auto', maxHeight: '90vh' }}>
            <div className={homeStyles.storyModalHeader}>
              <button className={homeStyles.storyCloseBtn} onClick={() => setViewingPost(null)}>✕</button>
            </div>
            {viewingPost.imageUrl.match(/\.(mp4|webm)$/i) ? (
              <video src={viewingPost.imageUrl} controls autoPlay className={homeStyles.storyModalImage} />
            ) : (
              <img src={viewingPost.imageUrl} alt="Post" className={homeStyles.storyModalImage} />
            )}
          </div>
        </div>
      )}

      {/* Header */}
      <div className={styles.header}>
        <div className={styles.avatarSection}>
          <div
            className={styles.avatarWrapper}
            onClick={() => setShowAvatarModal(true)}
          >
            {user.profilePic ? (
              <img src={user.profilePic} alt="Profile" className={styles.avatarImg} />
            ) : (
              <div className={styles.avatarPlaceholder}>
                <span>📷</span>
              </div>
            )}
          </div>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            ref={fileInputRef}
            style={{ display: "none" }}
            onChange={handlePhotoUpload}
          />
        </div>

        <div className={styles.infoSection}>
          <div className={styles.usernameRow}>
            <h2 className={styles.username}>{user.username}</h2>
            <Link href="/profile/edit" className={styles.editBtn}>Edit profile</Link>
            <Link href="/settings" className={styles.editBtn}>Settings</Link>
            <button className={styles.logoutBtn} onClick={handleLogout}>Log out</button>
          </div>
          <div className={styles.statsRow}>
            <span><strong>{posts.length}</strong> posts</span>
            <span><strong>{stories.length}</strong> stories</span>
            <span><strong>{user.followers?.length || 0}</strong> followers</span>
            <span><strong>{user.following?.length || 0}</strong> following</span>
          </div>
          <div className={styles.bio}>
            <strong>{user.fullName}</strong>
            {user.bio && <p>{user.bio}</p>}
          </div>
        </div>
      </div>

      {/* Stories (Highlights) */}
      {stories.length > 0 && (
        <div className={homeStyles.storiesBox} style={{ borderBottom: "none", marginBottom: 0, paddingLeft: 20 }}>
          {stories.map((story) => (
            <div key={story.id} className={homeStyles.storyItem} onClick={() => setViewingStory(story)}>
              <div className={homeStyles.storyRing}>
                {user.profilePic ? (
                  <img src={user.profilePic} alt={story.userId} className={homeStyles.storyImg} />
                ) : (
                  <div className={homeStyles.storyImg} style={{ background: '#efefef' }} />
                )}
              </div>
              <span className={homeStyles.storyUser}>{timeAgo(story.createdAt)}</span>
            </div>
          ))}
        </div>
      )}

      {/* Posts Grid */}
      <div className={styles.tabBar}>
        <button className={styles.activeTab}>📷 POSTS</button>
      </div>
      <div className={styles.postsGrid}>
        {posts.map((post, index) => (
          <div
            key={post.id}
            className={styles.postItem}
            style={{ animationDelay: `${index * 0.05}s`, cursor: "pointer" }}
            onClick={() => setViewingPost(post)}
          >
            {post.imageUrl.match(/\.(mp4|webm)$/i) ? (
              <video src={post.imageUrl} className={styles.postImage} muted />
            ) : (
              <img
                src={post.imageUrl}
                alt="Post"
                className={styles.postImage}
                onError={(e) => {
                  e.target.src = "https://ui-avatars.com/api/?name=Error&background=333&color=fff&size=300";
                }}
              />
            )}

            {/* 3-dot menu button */}
            <button
              className={styles.postMenuBtn}
              onClick={(e) => {
                e.stopPropagation();
                setMenuOpen(menuOpen === post.id ? null : post.id);
              }}
            >
              •••
            </button>

            {/* Dropdown menu */}
            {menuOpen === post.id && (
              <div className={styles.postDropdown} onClick={(e) => e.stopPropagation()}>
                <button
                  className={styles.dropdownItem}
                  onClick={() => handleArchivePost(post.id)}
                >
                  📦 Archive
                </button>
                <button
                  className={`${styles.dropdownItem} ${styles.dropdownItemDanger}`}
                  onClick={() => handleDeletePost(post.id)}
                >
                  🗑️ Delete
                </button>
              </div>
            )}
          </div>
        ))}
        {posts.length === 0 && (
          <div className={styles.noPosts}>
            <div style={{ fontSize: "48px", marginBottom: "16px" }}>📷</div>
            <h3>Share Photos</h3>
            <p>When you share photos, they will appear on your profile.</p>
          </div>
        )}
      </div>
    </div>
  );
}
