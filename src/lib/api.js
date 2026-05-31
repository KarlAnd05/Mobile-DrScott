const LOCALHOST_HOSTS = new Set(["localhost", "127.0.0.1", "::1"]);
const FRONTEND_DEV_PORTS = new Set(["3000", "3001", "5173"]);
const AUTH_TOKEN_KEY = "askdrscott.auth_token";

const isPrivateIpv4 = (host) => {
  const match = /^(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(host);

  if (!match) {
    return false;
  }

  const first = Number(match[1]);
  const second = Number(match[2]);

  return first === 10
    || (first === 172 && second >= 16 && second <= 31)
    || (first === 192 && second === 168);
};

const getBrowserApiBaseUrl = () => {
  if (typeof window === "undefined") {
    return null;
  }

  const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL;

  if (!configuredBaseUrl) {
    return `${window.location.protocol}//${window.location.hostname}:7122`;
  }

  try {
    const parsed = new URL(configuredBaseUrl, window.location.origin);
    const currentHost = window.location.hostname;
    const currentPort = window.location.port;
    const configuredHost = parsed.hostname;
    const configuredIsLocalAddress = LOCALHOST_HOSTS.has(configuredHost) || isPrivateIpv4(configuredHost);
    const currentIsLocalAddress = LOCALHOST_HOSTS.has(currentHost) || isPrivateIpv4(currentHost);

    if (configuredIsLocalAddress && !FRONTEND_DEV_PORTS.has(currentPort)) {
      // When running through an HTTPS tunnel, use the tunnel origin and let the dev server proxy API calls.
      return window.location.origin;
    }

    if (!configuredIsLocalAddress || currentIsLocalAddress) {
      return parsed.toString().replace(/\/$/, "");
    }

    // When the app is opened from another device on local Wi-Fi, rewrite the backend host to the current host.
    parsed.hostname = currentHost;
    return parsed.toString().replace(/\/$/, "");
  } catch {
    return configuredBaseUrl.replace(/\/$/, "");
  }
};

const API_BASE_URL = getBrowserApiBaseUrl() ?? import.meta.env.VITE_API_BASE_URL ?? "http://localhost:7191";

const getAuthToken = () => {
  if (typeof window === "undefined") {
    return "";
  }

  try {
    return window.localStorage.getItem(AUTH_TOKEN_KEY) ?? "";
  } catch {
    return "";
  }
};

const setAuthToken = (token) => {
  if (typeof window === "undefined") {
    return;
  }

  try {
    if (typeof token === "string" && token.trim()) {
      window.localStorage.setItem(AUTH_TOKEN_KEY, token.trim());
    }
  } catch {
    // Ignore storage errors and continue without persisted auth.
  }
};

const clearAuthToken = () => {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.removeItem(AUTH_TOKEN_KEY);
  } catch {
    // Ignore storage errors and continue.
  }
};

class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

async function request(path, init) {
  const authToken = getAuthToken();
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...init?.headers ?? {}
    },
    ...init
  });

  if (!response.ok) {
    const errorText = await response.text();
    let errorData = null;
    let errorMessage = errorText || `Request failed with status ${response.status}`;

    if (errorText) {
      try {
        errorData = JSON.parse(errorText);
        if (typeof errorData?.message === "string" && errorData.message.trim()) {
          errorMessage = errorData.message;
        }
      } catch {
        errorData = errorText;
      }
    }

    throw new ApiError(errorMessage, response.status, errorData);
  }

  if (response.status === 204) {
    return void 0;
  }

  const responseText = await response.text();

  if (!responseText.trim()) {
    return void 0;
  }

  const contentType = response.headers.get("Content-Type") ?? "";

  if (contentType.includes("application/json")) {
    return JSON.parse(responseText);
  }

  try {
    return JSON.parse(responseText);
  } catch {
    return responseText;
  }
}

const api = {
  register(payload) {
    return request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },
  verifyEmailCode(payload) {
    return request("/api/auth/verify-email-code", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },
  resendEmailVerificationCode(payload) {
    return request("/api/auth/resend-email-verification-code", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },
  login(payload) {
    return request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },
  requestPasswordReset(payload) {
    return request("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },
  resetPassword(payload) {
    return request("/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },
  updateProfile(userId, payload) {
    const normalizedPayload = {
      userId,
      fullName: payload?.fullName,
      email: payload?.email,
      displayName: payload?.displayName,
      password: payload?.password,
      confirmPassword: payload?.confirmPassword
    };

    return request("/api/auth/update-profile", {
      method: "POST",
      body: JSON.stringify(normalizedPayload)
    });
  },
  deleteAccount(payload) {
    const normalizedPayload = {
      userId: payload?.userId
    };

    return request("/api/auth/delete-account", {
      method: "POST",
      body: JSON.stringify(normalizedPayload)
    });
  },
  listCoaches() {
    return request("/api/bot/list-coaches?activeOnly=true");
  },
  startChatSession(payload) {
    return request("/api/chat/start-chat-session", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },
  loadChat(userId, coachId, conversationId) {
    const params = new URLSearchParams();
    if (userId !== undefined && userId !== null) {
      params.set("userId", String(userId));
    }
    if (coachId !== undefined && coachId !== null) {
      params.set("coachId", String(coachId));
    }
    if (conversationId !== undefined && conversationId !== null) {
      params.set("conversationId", String(conversationId));
    }

    return request(`/api/chat/load-chat?${params.toString()}`);
  },
  sendMessage(payload) {
    return request("/api/chat/send-message", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  },
  history(userId) {
    return request(`/api/chat/history-conversation/${userId}`);
  },
  renameConversation(payload) {
    return request("/api/chat/rename-conversation", {
      method: "PUT",
      body: JSON.stringify(payload)
    });
  },
  deleteConversation(payload) {
    return request("/api/chat/delete-conversation", {
      method: "DELETE",
      body: JSON.stringify(payload)
    });
  }
};

export {
  api,
  clearAuthToken,
  setAuthToken
};
