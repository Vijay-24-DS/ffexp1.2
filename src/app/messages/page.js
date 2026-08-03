"use client";
import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function Messages() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeChatUserId = searchParams.get('user');

  const [user, setUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      router.push("/login");
    } else {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      fetchInitialData(parsedUser.username);
    }
  }, [router]);

  useEffect(() => {
    if (user) {
      fetchMessages(user.username);
    }
  }, [activeChatUserId, user]);

  const fetchInitialData = async (username) => {
    try {
      const [usersRes, messagesRes] = await Promise.all([
        fetch('/api/users'),
        fetch(`/api/messages?userId=${username}`)
      ]);
      const usersData = await usersRes.json();
      const messagesData = await messagesRes.json();
      
      setAllUsers(usersData.filter(u => u.username !== username));
      setMessages(messagesData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (username) => {
    try {
      const res = await fetch(`/api/messages?userId=${username}`);
      const data = await res.json();
      setMessages(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || !activeChatUserId) return;

    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: user.username,
          receiverId: activeChatUserId,
          text: inputText
        })
      });

      if (res.ok) {
        const newMessage = await res.json();
        setMessages([...messages, newMessage]);
        setInputText("");
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (!user || loading) return <div className="loading">Loading messages...</div>;

  // Filter messages for active chat
  const activeMessages = messages.filter(m => 
    (m.senderId === user.username && m.receiverId === activeChatUserId) ||
    (m.senderId === activeChatUserId && m.receiverId === user.username)
  );

  return (
    <div className="container" style={{ display: 'flex', height: '100vh', paddingTop: '0' }}>
      {/* Sidebar: Users List */}
      <div style={{ width: '350px', borderRight: '1px solid #efefef', padding: '20px', overflowY: 'auto' }}>
        <h3 style={{ marginBottom: '20px' }}>{user.username}</h3>
        <h4 style={{ color: '#8e8e8e', marginBottom: '10px' }}>Messages</h4>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {allUsers.map(u => (
            <Link 
              key={u.id} 
              href={`/messages?user=${u.username}`} 
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                padding: '10px', 
                borderRadius: '8px', 
                textDecoration: 'none', 
                color: 'inherit',
                backgroundColor: activeChatUserId === u.username ? '#efefef' : 'transparent'
              }}
            >
              {u.profilePic ? (
                <img src={u.profilePic} alt={u.username} style={{ width: '50px', height: '50px', borderRadius: '50%', marginRight: '15px', objectFit: 'cover' }} />
              ) : (
                <div style={{ width: '50px', height: '50px', borderRadius: '50%', backgroundColor: '#dbdbdb', marginRight: '15px' }} />
              )}
              <div>
                <strong>{u.username}</strong>
                <div style={{ color: '#8e8e8e', fontSize: '14px' }}>Tap to chat</div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {activeChatUserId ? (
          <>
            <div style={{ padding: '20px', borderBottom: '1px solid #efefef', fontWeight: 'bold', fontSize: '18px' }}>
              {activeChatUserId}
            </div>
            
            <div style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {activeMessages.map(m => (
                <div key={m.id} style={{
                  alignSelf: m.senderId === user.username ? 'flex-end' : 'flex-start',
                  backgroundColor: m.senderId === user.username ? '#0095f6' : '#efefef',
                  color: m.senderId === user.username ? 'white' : 'black',
                  padding: '10px 15px',
                  borderRadius: '20px',
                  maxWidth: '60%'
                }}>
                  {m.text}
                </div>
              ))}
              {activeMessages.length === 0 && (
                <div style={{ textAlign: 'center', color: '#8e8e8e', marginTop: 'auto', marginBottom: 'auto' }}>
                  No messages yet. Send a message to start the conversation!
                </div>
              )}
            </div>

            <div style={{ padding: '20px' }}>
              <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '10px' }}>
                <input 
                  type="text" 
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Message..."
                  className="input-field"
                  style={{ flex: 1, borderRadius: '30px' }}
                />
                <button type="submit" className="btn-primary" style={{ borderRadius: '30px', padding: '0 20px' }} disabled={!inputText.trim()}>
                  Send
                </button>
              </form>
            </div>
          </>
        ) : (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
            <div style={{ fontSize: '64px', marginBottom: '20px' }}>💬</div>
            <h3>Your Messages</h3>
            <p style={{ color: '#8e8e8e' }}>Send private photos and messages to a friend.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<div className="loading">Loading messages...</div>}>
      <Messages />
    </Suspense>
  );
}
