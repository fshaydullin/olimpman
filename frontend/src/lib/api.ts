import type {
  AdminUser,
  Dashboard,
  SchoolWorkspaceData,
  Profile,
  Subject,
  Task,
  TaskGroup,
  Teacher,
  User,
  UserJoinRequest,
  ChatMessage,
} from "../types";

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:4000/api";

type ApiOptions = RequestInit & {
  token?: string;
};

export async function apiRequest<T>(path: string, options: ApiOptions = {}) {
  const { token, headers, ...requestOptions } = options;
  const response = await fetch(`${API_BASE}${path}`, {
    ...requestOptions,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message ?? "Ошибка запроса");
  }

  return data as T;
}

export async function loadAppData(token: string) {
  const meData = await apiRequest<{ user: User }>("/me", { token });
  const dashboardData = await apiRequest<Dashboard>("/dashboard", { token });

  if (meData.user.role === "admin" || meData.user.role === "school") {
    return {
      user: meData.user,
      teachers: [],
      subjects: [],
      groups: [],
      tasks: [],
      dashboard: dashboardData,
    };
  }

  const [teachersData, subjectsData, groupsData, tasksData] = await Promise.all([
    apiRequest<{ teachers: Teacher[] }>("/teachers", { token }),
    apiRequest<{ subjects: Subject[] }>("/subjects", { token }),
    apiRequest<{ groups: TaskGroup[] }>("/task-groups", { token }),
    apiRequest<{ tasks: Task[] }>("/tasks", { token }),
  ]);

  return {
    user: meData.user,
    teachers: teachersData.teachers,
    subjects: subjectsData.subjects,
    groups: groupsData.groups,
    tasks: tasksData.tasks,
    dashboard: dashboardData,
  };
}

export async function loadAdminUsers(token: string) {
  const data = await apiRequest<{ users: AdminUser[] }>("/admin/users", { token });
  return data.users;
}

export async function loadSchoolWorkspace(token: string) {
  return apiRequest<SchoolWorkspaceData>("/school/dashboard", { token });
}

export async function loadProfile(token: string) {
  const data = await apiRequest<{ profile: Profile }>("/profile", { token });
  return data.profile;
}

export async function loadUserJoinRequests(token: string) {
  const data = await apiRequest<{ requests: UserJoinRequest[] }>("/school/join-requests", { token });
  return data.requests;
}

export async function loadAiMessages(token: string) {
  const data = await apiRequest<{ messages: ChatMessage[] }>("/ai/chat", { token });
  return data.messages;
}
