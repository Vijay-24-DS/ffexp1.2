import { createSlice, createAsyncThunk, createSelector } from '@reduxjs/toolkit';

// Async thunks
export const fetchPosts = createAsyncThunk('posts/fetchPosts', async (archived = false) => {
  const url = archived ? '/api/posts?archived=true' : '/api/posts';
  const response = await fetch(url);
  return response.json();
});

export const fetchStories = createAsyncThunk('posts/fetchStories', async (archived = false) => {
  const url = archived ? '/api/stories?archived=true' : '/api/stories';
  const response = await fetch(url);
  return response.json();
});

export const addNotification = createAsyncThunk('posts/addNotification', async (notificationData) => {
  const response = await fetch('/api/notifications', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(notificationData),
  });
  return response.json();
});

export const addComment = createAsyncThunk('posts/addComment', async ({ postId, userId, text }) => {
  const response = await fetch(`/api/posts/${postId}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, text }),
  });
  if (response.ok) {
    const newComment = await response.json();
    return { postId, comment: newComment };
  }
  throw new Error('Failed to add comment');
});

export const archivePost = createAsyncThunk('posts/archivePost', async (postId) => {
  const response = await fetch(`/api/posts/${postId}/archive`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ isArchived: true }),
  });
  if (response.ok) {
    return postId;
  }
  throw new Error('Failed to archive post');
});

export const unarchivePost = createAsyncThunk('posts/unarchivePost', async (postId) => {
  const response = await fetch(`/api/posts/${postId}/archive`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ isArchived: false }),
  });
  if (response.ok) {
    return postId;
  }
  throw new Error('Failed to unarchive post');
});

export const deletePost = createAsyncThunk('posts/deletePost', async (postId) => {
  const response = await fetch(`/api/posts/${postId}`, {
    method: 'DELETE',
  });
  if (response.ok) {
    return postId;
  }
  throw new Error('Failed to delete post');
});

const postsSlice = createSlice({
  name: 'posts',
  initialState: {
    posts: [],
    stories: [],
    archivedPosts: [],
    archivedStories: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
  },
  reducers: {
    toggleLikeLocal: (state, action) => {
      // Optioanl: Handle local toggles if needed, though they aren't persisted in API right now
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPosts.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchPosts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        // We can check if it was archived based on what was requested, but fetchPosts
        // is generally for active posts. If we need archived, we can store them separately.
        // For simplicity, let's just assume this fetches active ones unless handled otherwise.
        state.posts = action.payload;
      })
      .addCase(fetchPosts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      })
      .addCase(fetchStories.fulfilled, (state, action) => {
        state.stories = action.payload;
      })
      .addCase(archivePost.fulfilled, (state, action) => {
        state.posts = state.posts.filter((post) => post.id !== action.payload);
      })
      .addCase(deletePost.fulfilled, (state, action) => {
        state.posts = state.posts.filter((post) => post.id !== action.payload);
      })
      .addCase(addComment.fulfilled, (state, action) => {
        const { postId, comment } = action.payload;
        const post = state.posts.find((p) => p.id === postId);
        if (post) {
          if (!post.comments) post.comments = [];
          post.comments.push(comment);
        }
      });
  },
});

export const { toggleLikeLocal } = postsSlice.actions;

export default postsSlice.reducer;

// Basic Selectors
export const selectAllPosts = (state) => state.posts.posts;
export const selectAllStories = (state) => state.posts.stories;
export const selectPostsStatus = (state) => state.posts.status;
export const selectPostsError = (state) => state.posts.error;

// Memoized Selectors (Experiment 1.2.2)
export const selectPostsByUser = createSelector(
  [selectAllPosts, (state, username) => username],
  (posts, username) => posts.filter((post) => post.userId === username)
);

export const selectStoriesByUser = createSelector(
  [selectAllStories, (state, username) => username],
  (stories, username) => stories.filter((story) => story.userId === username)
);
