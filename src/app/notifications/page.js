"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

function timeAgo(dateStr) {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days}d`;
}

export default function Notifications() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      router.push("/login");
    } else {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      fetchNotifications(parsedUser.username);
    }
  }, [router]);

  const fetchNotifications = async (username) => {
    try {
      const res = await fetch(`/api/notifications?userId=${username}`);
      const data = await res.json();
      setNotifications(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!user || loading) return <div className="loading">Loading notifications...</div>;

  return (
    <div className="container" style={{ maxWidth: '600px', margin: '0 auto', paddingTop: '40px' }}>
      <h2>Notifications</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginTop: '20px' }}>
        {notifications.map(n => (
          <div key={n.id} style={{ display: 'flex', alignItems: 'center', padding: '10px', borderBottom: '1px solid #efefef' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#dbdbdb', marginRight: '15px', flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <Link href={`/profile/${n.fromUser}`} style={{ textDecoration: 'none', color: 'inherit', fontWeight: 'bold' }}>
                {n.fromUser}
              </Link>
              {n.type === 'like' ? ' liked your post. ' : ` commented on your post: "${n.text}". `}
              <span style={{ color: '#8e8e8e', fontSize: '14px' }}>{timeAgo(n.createdAt)}</span>
            </div>
          </div>
        ))}
        {notifications.length === 0 && <p>No notifications yet.</p>}
      </div>
    </div>
  );
}
