async function request(path, options) {
  const res = await fetch("/api" + path, options);
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

export function sendMessage(conversationId, prompt) {
  return request("/tutor/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ conversationId, prompt }),
  });
}

export function clearConversation(conversationId) {
  return request(`/tutor/conversations/${conversationId}`, { method: "DELETE" });
}

export function listConversations() {
  return request("/conversations");
}

export function getMessages(conversationId) {
  return request(`/conversations/${conversationId}/messages`);
}
