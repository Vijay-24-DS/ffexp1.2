"use client";
import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchPosts, selectAllPosts, selectPostsStatus } from "@/lib/features/posts/postsSlice";
import Link from "next/link";

export default function Explore() {
  const dispatch = useDispatch();
  const posts = useSelector(selectAllPosts);
  const status = useSelector(selectPostsStatus);

  useEffect(() => {
    dispatch(fetchPosts());
  }, [dispatch]);

  if (status === 'loading') return <div className="loading">Loading explore...</div>;

  return (
    <div className="container" style={{ paddingTop: '40px' }}>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
        gap: '4px',
        width: '100%',
        maxWidth: '975px',
        margin: '0 auto'
      }}>
        {posts.map(post => (
          <div key={post.id} style={{ position: 'relative', width: '100%', paddingBottom: '100%', overflow: 'hidden' }}>
            {post.imageUrl.match(/\.(mp4|webm)$/i) ? (
              <video src={post.imageUrl} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }} muted />
            ) : (
              <img src={post.imageUrl} alt="Explore" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
            )}
            <Link href={`/profile/${post.userId}`} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }}>
               {/* Invisible overlay link to the user's profile who posted it */}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
