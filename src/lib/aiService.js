const getAiServiceBaseUrl = () => {
  if (typeof window === "undefined") {
    return process.env.VITE_AI_SERVICE_BASE_URL ?? "http://localhost:4300";
  }

  const configured = import.meta.env.VITE_AI_SERVICE_BASE_URL;

  if (!configured) {
    return "http://localhost:4300";
  }

  return configured.replace(/\/$/, "");
};

const AI_SERVICE_BASE_URL = getAiServiceBaseUrl();

export async function checkAiServiceHealth() {
  const response = await fetch(`${AI_SERVICE_BASE_URL}/health`);

  if (!response.ok) {
    throw new Error(`AI service health check failed (${response.status})`);
  }

  return response.json();
}

export async function requestAiReply({ coachName, message, history = [] }) {
  const response = await fetch(`${AI_SERVICE_BASE_URL}/api/chat/reply`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      coachName,
      message,
      history,
    }),
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    throw new Error(data?.error ?? `AI service request failed (${response.status})`);
  }

  return data;
}

export async function rebuildAiServiceIndex() {
  const response = await fetch(`${AI_SERVICE_BASE_URL}/api/index/rebuild`, {
    method: "POST",
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    throw new Error(data?.error ?? `AI index rebuild failed (${response.status})`);
  }

  return data;
}
