"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";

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

export default function Home() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [likedPosts, setLikedPosts] = useState(new Set());
  const [savedPosts, setSavedPosts] = useState(new Set());
  const [viewingStory, setViewingStory] = useState(null);
  const [storyProgress, setStoryProgress] = useState(0);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      router.push("/login");
    } else {
      setUser(JSON.parse(storedUser));
      fetchData();
    }
  }, [router]);

  const fetchData = async () => {
    try {
      const [postsRes, storiesRes] = await Promise.all([
        fetch("/api/posts"),
        fetch("/api/stories"),
      ]);
      const postsData = await postsRes.json();
      const storiesData = await storiesRes.json();
      setPosts(postsData);
      setStories(storiesData);
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  };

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

  const toggleLike = (postId) => {
    setLikedPosts((prev) => {
      const next = new Set(prev);
      if (next.has(postId)) next.delete(postId);
      else next.add(postId);
      return next;
    });
  };

  const toggleSave = (postId) => {
    setSavedPosts((prev) => {
      const next = new Set(prev);
      if (next.has(postId)) next.delete(postId);
      else next.add(postId);
      return next;
    });
  };

  const getUserAvatar = (username) => {
    if (user && user.username === username && user.profilePic) {
      return user.profilePic;
    }
    return `https://ui-avatars.com/api/?name=${username}&background=random&color=fff&bold=true`;
  };

  const handleDoubleClickLike = (postId) => {
    if (!likedPosts.has(postId)) {
      setLikedPosts((prev) => new Set(prev).add(postId));
    }
  };

  const SkeletonLoader = () => (
    <div className={styles.mainContent}>
      <div className={styles.storiesBox}>
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className={styles.storyItem}>
            <div className={`${styles.skeleton} ${styles.skeletonStory}`} />
            <div className={`${styles.skeleton} ${styles.skeletonLabel}`} />
          </div>
        ))}
      </div>
      <div className={styles.postsList}>
        {[1, 2].map((i) => (
          <div key={i} className={styles.postCard} style={{ animation: "none" }}>
            <div className={styles.skeletonPostHeader}>
              <div className={`${styles.skeleton} ${styles.skeletonAvatar}`} />
              <div className={`${styles.skeleton} ${styles.skeletonText}`} />
            </div>
            <div className={`${styles.skeleton} ${styles.skeletonImage}`} />
          </div>
        ))}
      </div>
    </div>
  );

  if (!user) return null;

  return (
    <div className={`container ${styles.feedContainer}`}>
      {/* Story Viewer Modal */}
      {viewingStory && (
        <div className={styles.storyModal} onClick={() => setViewingStory(null)}>
          <div className={styles.storyModalContent} onClick={(e) => e.stopPropagation()}>
            {/* Progress bar */}
            <div className={styles.storyProgressBar}>
              <div className={styles.storyProgressFill} style={{ width: `${storyProgress}%` }} />
            </div>
            {/* Header */}
            <div className={styles.storyModalHeader}>
              <img src={getUserAvatar(viewingStory.userId)} alt="" className={styles.storyModalAvatar} />
              <span className={styles.storyModalUser}>{viewingStory.userId}</span>
              <span className={styles.storyModalTime}>{timeAgo(viewingStory.createdAt)}</span>
              <button className={styles.storyCloseBtn} onClick={() => setViewingStory(null)}>✕</button>
            </div>
            {/* Image */}
            <img src={viewingStory.imageUrl} alt="Story" className={styles.storyModalImage} />
          </div>
        </div>
      )}

      {loading ? (
        <SkeletonLoader />
      ) : (
        <div className={styles.mainContent}>
          {/* Stories */}
          {stories.length > 0 && (
            <div className={styles.storiesBox}>
              {stories.map((story) => (
                <div key={story.id} className={styles.storyItem} onClick={() => setViewingStory(story)}>
                  <div className={styles.storyRing}>
                    <img src={getUserAvatar(story.userId)} alt={story.userId} className={styles.storyImg} />
                  </div>
                  <span className={styles.storyUser}>{story.userId}</span>
                </div>
              ))}
            </div>
          )}

          {/* Posts */}
          <div className={styles.postsList}>
            {posts.map((post, index) => (
              <div key={post.id} className={styles.postCard} style={{ animationDelay: `${index * 0.1}s` }}>
                {/* Header */}
                <div className={styles.postHeader}>
                  <div className={styles.postHeaderLeft}>
                    <img src={getUserAvatar(post.userId)} alt={post.userId} className={styles.postAvatar} />
                    <div>
                      <span className={styles.postUser}>{post.userId}</span>
                      <span className={styles.postTime}>• {timeAgo(post.createdAt)}</span>
                    </div>
                  </div>
                  <button className={styles.moreBtn}>•••</button>
                </div>

                {/* Media */}
                <div className={styles.mediaContainer} onDoubleClick={() => handleDoubleClickLike(post.id)}>
                  {post.imageUrl.match(/\.(mp4|webm)$/i) ? (
                    <video src={post.imageUrl} controls className={styles.postImage} />
                  ) : (
                    <img
                      src={post.imageUrl}
                      alt="Post"
                      className={styles.postImage}
                      onError={(e) => { e.target.style.display = "none"; }}
                    />
                  )}
                </div>

                {/* Actions */}
                <div className={styles.postActions}>
                  <div className={styles.actionBtnGroup}>
                    <button
                      className={`${styles.actionBtn} ${likedPosts.has(post.id) ? styles.liked : ""}`}
                      onClick={() => toggleLike(post.id)}
                      title="Like"
                    >
                      {likedPosts.has(post.id) ? "❤️" : "🤍"}
                    </button>
                    <button className={styles.actionBtn} title="Comment">💬</button>
                    <button className={styles.actionBtn} title="Share">↗️</button>
                  </div>
                  <button
                    className={`${styles.actionBtn} ${savedPosts.has(post.id) ? styles.saved : ""}`}
                    onClick={() => toggleSave(post.id)}
                    title="Save"
                  >
                    {savedPosts.has(post.id) ? "🔖" : "🏷️"}
                  </button>
                </div>

                {/* Caption */}
                {post.caption && (
                  <div className={styles.postCaption}>
                    <strong>{post.userId}</strong> {post.caption}
                  </div>
                )}

                {/* Comment */}
                <div className={styles.addComment}>
                  <input type="text" placeholder="Add a comment..." className={styles.commentInput} />
                </div>
              </div>
            ))}
            {posts.length === 0 && (
              <div className={styles.emptyState}>
                <div className={styles.emptyIcon}>📷</div>
                <h3>No Posts Yet</h3>
                <p>Upload your first photo or video!</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
