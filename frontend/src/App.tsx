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
  TaskGroup,
  TaskGroupFormState,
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

const emptyGroupForm: TaskGroupFormState = {
  subjectId: "",
  title: "",
  description: "",
};

const emptyTaskForm: TaskFormState = {
  subjectId: "",
  groupId: "",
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
  const [groups, setGroups] = useState<TaskGroup[]>([]);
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
  const [groupForm, setGroupForm] = useState<TaskGroupFormState>(emptyGroupForm);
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
    setGroups(data.groups);
    setTasks(data.tasks);
    setDashboard(data.dashboard);
    setAdminUsers(data.user.role === "admin" ? await loadAdminUsers(nextToken) : []);
    setTaskForm((current) => ({
      ...current,
      subjectId: current.subjectId || String(data.subjects[0]?.id ?? ""),
      groupId: current.groupId || String(data.groups[0]?.id ?? ""),
    }));
    setGroupForm((current) => ({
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
    setGroups([]);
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
    await apiRequest(subjectForm.id ? `/subjects/${subjectForm.id}` : "/subjects", {
      token,
      method: subjectForm.id ? "PUT" : "POST",
      body: JSON.stringify(subjectForm),
    });
    setSubjectForm(emptySubjectForm);
    await refreshData();
  }

  async function deleteSubject(subjectId: number) {
    setAppError("");
    if (!window.confirm("Удалить предмет вместе со всеми группами и задачами?")) {
      return;
    }
    await apiRequest(`/subjects/${subjectId}`, { token, method: "DELETE" });
    setSubjectForm(emptySubjectForm);
    await refreshData();
  }

  async function createGroup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppError("");
    await apiRequest(groupForm.id ? `/task-groups/${groupForm.id}` : "/task-groups", {
      token,
      method: groupForm.id ? "PUT" : "POST",
      body: JSON.stringify({
        ...groupForm,
        subjectId: Number(groupForm.subjectId),
      }),
    });
    setGroupForm({ ...emptyGroupForm, subjectId: groupForm.subjectId });
    await refreshData();
  }

  async function deleteGroup(groupId: number) {
    setAppError("");
    if (!window.confirm("Удалить группу вместе со всеми задачами внутри?")) {
      return;
    }
    await apiRequest(`/task-groups/${groupId}`, { token, method: "DELETE" });
    setGroupForm(emptyGroupForm);
    await refreshData();
  }

  async function createTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAppError("");
    await apiRequest(taskForm.id ? `/tasks/${taskForm.id}` : "/tasks", {
      token,
      method: taskForm.id ? "PUT" : "POST",
      body: JSON.stringify({
        ...taskForm,
        subjectId: Number(taskForm.subjectId),
        groupId: Number(taskForm.groupId),
      }),
    });
    setTaskForm((current) => ({
      ...emptyTaskForm,
      subjectId: current.subjectId,
      groupId: current.groupId,
    }));
    await refreshData();
  }

  async function deleteTask(taskId: number) {
    setAppError("");
    if (!window.confirm("Удалить задачу?")) {
      return;
    }
    await apiRequest(`/tasks/${taskId}`, { token, method: "DELETE" });
    setTaskForm(emptyTaskForm);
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
          groups={groups}
          tasks={tasks}
          subjectForm={subjectForm}
          groupForm={groupForm}
          taskForm={taskForm}
          onSubjectFormChange={setSubjectForm}
          onGroupFormChange={setGroupForm}
          onTaskFormChange={setTaskForm}
          onCreateSubject={createSubject}
          onCreateGroup={createGroup}
          onCreateTask={createTask}
          onResetSubjectForm={() => setSubjectForm(emptySubjectForm)}
          onResetGroupForm={() => setGroupForm({ ...emptyGroupForm, subjectId: subjects[0] ? String(subjects[0].id) : "" })}
          onResetTaskForm={() => setTaskForm({
            ...emptyTaskForm,
            subjectId: subjects[0] ? String(subjects[0].id) : "",
            groupId: groups[0] ? String(groups[0].id) : "",
          })}
          onEditSubject={(subject) => setSubjectForm({
            id: subject.id,
            title: subject.title,
            description: subject.description,
          })}
          onDeleteSubject={deleteSubject}
          onEditGroup={(group) => setGroupForm({
            id: group.id,
            subjectId: String(group.subject_id),
            title: group.title,
            description: group.description,
          })}
          onDeleteGroup={deleteGroup}
          onEditTask={(task) => setTaskForm({
            id: task.id,
            subjectId: String(task.subject_id),
            groupId: String(task.group_id ?? ""),
            title: task.title,
            difficulty: task.difficulty,
            statement: task.statement,
            answer: task.answer ?? "",
            solution: task.solution ?? "",
          })}
          onDeleteTask={deleteTask}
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
