"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import { fetchPosts, fetchStories, selectAllPosts, selectAllStories, selectPostsStatus, addComment, addNotification } from "@/lib/features/posts/postsSlice";
import Link from "next/link";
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
  const dispatch = useDispatch();
  const [user, setUser] = useState(null);
  const posts = useSelector(selectAllPosts);
  const stories = useSelector(selectAllStories);
  const status = useSelector(selectPostsStatus);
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
      dispatch(fetchPosts());
      dispatch(fetchStories());
      setLoading(false);
    }
  }, [router, dispatch]);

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

  const toggleLike = (post) => {
    setLikedPosts((prev) => {
      const next = new Set(prev);
      const isLiked = next.has(post.id);
      if (isLiked) {
        next.delete(post.id);
      } else {
        next.add(post.id);
        // Send notification
        if (user.username !== post.userId) {
          dispatch(addNotification({
            userId: post.userId,
            type: 'like',
            fromUser: user.username,
            postId: post.id
          }));
        }
      }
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

      {loading || status === 'loading' ? (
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
                  <Link href={`/profile/${story.userId}`} onClick={(e) => e.stopPropagation()} style={{textDecoration: 'none', color: 'inherit'}}>
                    <span className={styles.storyUser}>{story.userId}</span>
                  </Link>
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
                    <Link href={`/profile/${post.userId}`}>
                      <img src={getUserAvatar(post.userId)} alt={post.userId} className={styles.postAvatar} />
                    </Link>
                    <div>
                      <Link href={`/profile/${post.userId}`} style={{textDecoration: 'none', color: 'inherit'}}>
                        <span className={styles.postUser}>{post.userId}</span>
                      </Link>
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
                      onClick={() => toggleLike(post)}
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

                {/* Comments List */}
                {post.comments && post.comments.length > 0 && (
                  <div className={styles.postComments} style={{ padding: "0 16px 8px", fontSize: "14px" }}>
                    {post.comments.map(c => (
                      <div key={c.id} style={{ marginBottom: "4px" }}>
                        <Link href={`/profile/${c.userId}`} style={{textDecoration: 'none', color: 'inherit'}}>
                          <strong>{c.userId}</strong>
                        </Link>{" "}
                        {c.text}
                      </div>
                    ))}
                  </div>
                )}

                {/* Comment Input */}
                <form 
                  className={styles.addComment} 
                  onSubmit={(e) => {
                    e.preventDefault();
                    const text = e.target.elements.comment.value.trim();
                    if (text) {
                      dispatch(addComment({ postId: post.id, userId: user.username, text }));
                      if (user.username !== post.userId) {
                        dispatch(addNotification({
                          userId: post.userId,
                          type: 'comment',
                          fromUser: user.username,
                          postId: post.id,
                          text
                        }));
                      }
                      e.target.reset();
                    }
                  }}
                >
                  <input name="comment" type="text" placeholder="Add a comment..." className={styles.commentInput} />
                  <button type="submit" style={{ background: 'none', border: 'none', color: '#0095f6', fontWeight: 'bold', cursor: 'pointer', padding: '0 8px' }}>Post</button>
                </form>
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
