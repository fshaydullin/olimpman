import type { FormEvent } from "react";

export type Role = "student" | "teacher" | "admin";
export type AuthMode = "login" | "register";
export type SubjectFilter = number | "all";

export type User = {
  id: number;
  name: string;
  email: string;
  role: Role;
  created_at: string;
};

export type Teacher = {
  id: number;
  name: string;
  email: string;
};

export type Subject = {
  id: number;
  title: string;
  description: string;
  teacher_id: number;
  teacher_name: string;
  task_count: number;
  group_count: number;
};

export type TaskGroup = {
  id: number;
  subject_id: number;
  subject_title: string;
  teacher_id: number;
  title: string;
  description: string;
  task_count: number;
  created_at: string;
};

export type Task = {
  id: number;
  subject_id: number;
  subject_title: string;
  group_id: number | null;
  group_title: string | null;
  teacher_id: number;
  title: string;
  statement: string;
  difficulty: string;
  answer?: string;
  solution?: string;
  created_at: string;
};

export type Attempt = {
  id: number;
  answer: string;
  is_correct: number;
  score: number;
  created_at: string;
  task_title: string;
  subject_title: string;
};

export type StudentDashboard = {
  role: "student";
  teacher?: Teacher;
  subjectStats: Array<{
    id: number;
    title: string;
    attempts: number;
    average_score: number | null;
  }>;
  recentAttempts: Attempt[];
  weakTasks: Array<{
    id: number;
    title: string;
    subject_title: string;
    score: number;
  }>;
  totals: {
    attempts: number;
    average_score: number;
    correct: number | null;
  };
};

export type TeacherDashboard = {
  role: "teacher";
  totals: {
    subjects: number;
    groups: number;
    tasks: number;
    students: number;
  };
  students: Array<{
    id: number;
    name: string;
    email: string;
    attempts: number;
    average_score: number | null;
  }>;
  weakTasks: Array<{
    id: number;
    title: string;
    subject_title: string;
    attempts: number;
    average_score: number | null;
  }>;
};

export type AdminDashboard = {
  role: "admin";
  totals: {
    users: number;
    teachers: number;
    students: number;
  };
};

export type Dashboard = StudentDashboard | TeacherDashboard | AdminDashboard;

export type AdminUser = {
  id: number;
  name: string;
  email: string;
  role: Exclude<Role, "admin">;
  created_at: string;
  subjects_count: number;
  tasks_count: number;
  attempts_count: number;
  teacher_name: string | null;
};

export type ChatMessage = {
  id: number;
  role: "student" | "assistant";
  text: string;
};

export type AuthPayload = {
  name: string;
  email: string;
  password: string;
  role: Role;
};

export type SubjectFormState = {
  id?: number;
  title: string;
  description: string;
};

export type TaskGroupFormState = {
  id?: number;
  subjectId: string;
  title: string;
  description: string;
};

export type TaskFormState = {
  id?: number;
  subjectId: string;
  groupId: string;
  title: string;
  difficulty: string;
  statement: string;
  answer: string;
  solution: string;
};

export type AttemptResult = {
  isCorrect: boolean;
  solution: string;
};

export type AsyncFormHandler = (event: FormEvent<HTMLFormElement>) => Promise<void>;
