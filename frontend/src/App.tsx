import { type FormEvent, useEffect, useMemo, useState } from "react";
import { AdminWorkspace } from "./components/admin/AdminWorkspace";
import { AuthPage } from "./components/auth/AuthPage";
import { TopBar } from "./components/layout/TopBar";
import { StudentWorkspace } from "./components/student/StudentWorkspace";
import { TeacherWorkspace } from "./components/teacher/TeacherWorkspace";
import { apiRequest, loadAdminUsers, loadAppData } from "./lib/api";
import type {
  AdminUser,
  AuthMode,
  AuthPayload,
  AttemptResult,
  ChatMessage,
  Dashboard,
  Subject,
  SubjectFilter,
  SubjectFormState,
  Task,
  TaskFormState,
  Teacher,
  User,
} from "./types";
import "./App.css";

const initialChatMessages: ChatMessage[] = [
  {
    id: 1,
    role: "assistant",
    text: "Выбери задачу и опиши, где застрял. Я буду подсказывать ход рассуждения, но не отдам готовый ответ.",
  },
];

const emptySubjectForm: SubjectFormState = {
  title: "",
  description: "",
};

const emptyTaskForm: TaskFormState = {
  subjectId: "",
  title: "",
  difficulty: "средняя",
  statement: "",
  answer: "",
  solution: "",
};

function App() {
  const [token, setToken] = useState(() => localStorage.getItem("olympiad-token") ?? "");
  const [user, setUser] = useState<User | null>(null);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState<SubjectFilter>("all");
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);
  const [authError, setAuthError] = useState("");
  const [appError, setAppError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [answer, setAnswer] = useState("");
  const [attemptResult, setAttemptResult] = useState<AttemptResult | null>(null);
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(initialChatMessages);
  const [subjectForm, setSubjectForm] = useState<SubjectFormState>(emptySubjectForm);
  const [taskForm, setTaskForm] = useState<TaskFormState>(emptyTaskForm);

  const visibleTasks = useMemo(() => {
    if (selectedSubjectId === "all") {
      return tasks;
    }

    return tasks.filter((task) => task.subject_id === selectedSubjectId);
  }, [selectedSubjectId, tasks]);

  const selectedTask = useMemo(
    () => visibleTasks.find((task) => task.id === selectedTaskId) ?? visibleTasks[0] ?? null,
    [selectedTaskId, visibleTasks],
  );

  async function refreshData(nextToken = token) {
    if (!nextToken) {
      return;
    }

    const data = await loadAppData(nextToken);
    setUser(data.user);
    setTeachers(data.teachers);
    setSubjects(data.subjects);
    setTasks(data.tasks);
    setDashboard(data.dashboard);
    setAdminUsers(data.user.role === "admin" ? await loadAdminUsers(nextToken) : []);
    setTaskForm((current) => ({
      ...current,
      subjectId: current.subjectId || String(data.subjects[0]?.id ?? ""),
    }));
    if (!selectedTaskId && data.tasks[0]) {
      setSelectedTaskId(data.tasks[0].id);
    }
  }

  useEffect(() => {
    if (!token) {
      return;
    }

    refreshData().catch((error: Error) => {
      setAppError(error.message);
      setToken("");
      localStorage.removeItem("olympiad-token");
    });
  }, [token]);

  async function handleAuth(mode: AuthMode, payload: AuthPayload) {
    setAuthError("");
    setIsLoading(true);

    try {
      const authBody = mode === "login"
        ? { email: payload.email, password: payload.password }
        : payload;
      const data = await apiRequest<{ token: string; user: User }>(
        mode === "login" ? "/auth/login" : "/auth/register",
        {
          method: "POST",
          body: JSON.stringify(authBody),
        },
      );

      localStorage.setItem("olympiad-token", data.token);
      setToken(data.token);
      setUser(data.user);
      await refreshData(data.token);
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "Не удалось войти");
    } finally {
      setIsLoading(false);
    }
  }

  function logout() {
    localStorage.removeItem("olympiad-token");
    setToken("");
    setUser(null);
    setDashboard(null);
    setAdminUsers([]);
    setAttemptResult(null);
    setChatMessages(initialChatMessages);
  }

  async function attachTeacher(teacherId: number) {
    setAppError("");
    await apiRequest("/students/teacher", {
      token,
      method: "POST",
      body: JSON.stringify({ teacherId }),
    });
    await refreshData();
  }

  async function createSubject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppError("");
    await apiRequest("/subjects", {
      token,
      method: "POST",
      body: JSON.stringify(subjectForm),
    });
    setSubjectForm(emptySubjectForm);
    await refreshData();
  }

  async function createTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppError("");
    await apiRequest("/tasks", {
      token,
      method: "POST",
      body: JSON.stringify({
        ...taskForm,
        subjectId: Number(taskForm.subjectId),
      }),
    });
    setTaskForm((current) => ({
      ...emptyTaskForm,
      subjectId: current.subjectId,
    }));
    await refreshData();
  }

  async function submitAnswer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedTask || !answer.trim()) {
      return;
    }

    const data = await apiRequest<{
      attempt: AttemptResult;
    }>(`/tasks/${selectedTask.id}/attempt`, {
      token,
      method: "POST",
      body: JSON.stringify({ answer }),
    });
    setAttemptResult(data.attempt);
    setAnswer("");
    await refreshData();
  }

  async function sendChatMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!chatInput.trim()) {
      return;
    }

    const userMessage: ChatMessage = {
      id: Date.now(),
      role: "student",
      text: chatInput.trim(),
    };
    setChatMessages((messages) => [...messages, userMessage]);
    setChatInput("");

    const data = await apiRequest<{ reply: string }>("/ai/chat", {
      token,
      method: "POST",
      body: JSON.stringify({
        message: userMessage.text,
        taskTitle: selectedTask?.title,
      }),
    });
    setChatMessages((messages) => [
      ...messages,
      { id: Date.now() + 1, role: "assistant", text: data.reply },
    ]);
  }

  async function deleteUser(userId: number) {
    setAppError("");
    await apiRequest(`/admin/users/${userId}`, {
      token,
      method: "DELETE",
    });
    await refreshData();
  }

  if (!user) {
    return <AuthPage error={authError} isLoading={isLoading} onSubmit={handleAuth} />;
  }

  return (
    <main className="app-shell">
      <TopBar user={user} onLogout={logout} />

      {appError && <div className="app-error">{appError}</div>}

      {user.role === "admin" && dashboard?.role === "admin" ? (
        <AdminWorkspace
          dashboard={dashboard}
          users={adminUsers}
          onDeleteUser={deleteUser}
        />
      ) : null}

      {user.role === "teacher" && dashboard?.role === "teacher" ? (
        <TeacherWorkspace
          dashboard={dashboard}
          subjects={subjects}
          tasks={tasks}
          subjectForm={subjectForm}
          taskForm={taskForm}
          onSubjectFormChange={setSubjectForm}
          onTaskFormChange={setTaskForm}
          onCreateSubject={createSubject}
          onCreateTask={createTask}
        />
      ) : null}

      {user.role === "student" && dashboard?.role === "student" ? (
        <StudentWorkspace
          dashboard={dashboard}
          teachers={teachers}
          subjects={subjects}
          tasks={visibleTasks}
          allTasks={tasks}
          selectedSubjectId={selectedSubjectId}
          selectedTask={selectedTask}
          answer={answer}
          attemptResult={attemptResult}
          chatMessages={chatMessages}
          chatInput={chatInput}
          onSelectSubject={(subjectId) => {
            setSelectedSubjectId(subjectId);
            setAttemptResult(null);
          }}
          onSelectTask={(taskId) => {
            setSelectedTaskId(taskId);
            setAttemptResult(null);
          }}
          onAttachTeacher={attachTeacher}
          onAnswerChange={setAnswer}
          onSubmitAnswer={submitAnswer}
          onChatInputChange={setChatInput}
          onSendChatMessage={sendChatMessage}
        />
      ) : null}
    </main>
  );
}

export default App;
