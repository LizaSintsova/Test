const API_URL = '/api';

export async function fetchArticles(page = 1, limit = 10) {
  const res = await fetch(`${API_URL}/articles?page=${page}&limit=${limit}`);
  const data = await res.json();
  return Array.isArray(data) ? data : data.items || [];
}

export async function fetchArticle(slug: string) {
  const res = await fetch(`${API_URL}/articles/${slug}`);
  return res.json();
}

export async function fetchForumTopics(page = 1, limit = 10) {
  const res = await fetch(`${API_URL}/forum/topics?page=${page}&limit=${limit}`);
  const data = await res.json();
  return Array.isArray(data) ? data : data.items || [];
}

export async function fetchForumTopic(slug: string) {
  const res = await fetch(`${API_URL}/forum/topics/${slug}`);
  return res.json();
}

export async function fetchMemes(page = 1, limit = 10) {
  const res = await fetch(`${API_URL}/memes?page=${page}&limit=${limit}`);
  const data = await res.json();
  return Array.isArray(data) ? data : data.items || [];
}

export async function fetchComments(articleId: string) {
  const res = await fetch(`${API_URL}/comments?articleId=${articleId}`);
  return res.json();
}

export async function postComment(articleId: string, content: string) {
  const res = await fetch(`${API_URL}/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ articleId, content }),
  });
  return res.json();
}

export async function vote(entityType: string, entityId: string, value: number) {
  const res = await fetch(`${API_URL}/reactions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ [entityType]: entityId, type: value > 0 ? 'LIKE' : 'DISLIKE' }),
  });
  return res.json();
}