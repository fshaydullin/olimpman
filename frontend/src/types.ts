import type { FormEvent } from "react";

export type Role = "student" | "teacher" | "admin" | "school";
export type AuthMode = "login" | "register";
export type SubjectFilter = number | "all";

export type User = {
  id: number;
  name: string;
  email: string;
  role: Role;
  avatar_url?: string;
  birth_date?: string;
  phone?: string;
  bio?: string;
  created_at: string;
};

export type Teacher = {
  id: number;
  name: string;
  email: string;
};

export type School = {
  id: number;
  name: string;
  email: string;
  code: string;
  avatar_url?: string;
  phone?: string;
  address?: string;
  description?: string;
  created_at: string;
};

export type SchoolMember = {
  id: number;
  name: string;
  email: string;
  created_at: string;
};

export type SchoolJoinRequest = {
  id: number;
  school_id: number;
  user_id: number;
  user_name: string;
  user_email: string;
  user_role: "student" | "teacher";
  user_avatar_url: string;
  user_birth_date: string;
  user_phone: string;
  user_bio: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};

export type UserJoinRequest = {
  id: number;
  school_id: number;
  school_name: string;
  school_email: string;
  school_code: string;
  school_avatar_url: string;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};

export type Profile = {
  id: number;
  name: string;
  email: string;
  role?: Role;
  code?: string;
  school_id?: number | null;
  school_name?: string | null;
  avatar_url?: string;
  birth_date?: string;
  phone?: string;
  bio?: string;
  address?: string;
  description?: string;
  created_at: string;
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
  school?: Pick<School, "id" | "name" | "email" | "code"> | null;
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
  school?: Pick<School, "id" | "name" | "email" | "code"> | null;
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

export type SchoolDashboard = {
  role: "school";
  school: School;
  totals: {
    teachers: number;
    students: number;
    pending: number;
  };
};

export type AdminDashboard = {
  role: "admin";
  totals: {
    users: number;
    teachers: number;
    students: number;
  };
};

export type Dashboard = StudentDashboard | TeacherDashboard | AdminDashboard | SchoolDashboard;

export type SchoolWorkspaceData = {
  school: School;
  teacherRequests: SchoolJoinRequest[];
  studentRequests: SchoolJoinRequest[];
  teachers: SchoolMember[];
  students: SchoolMember[];
};

export type AdminUser = {
  id: number;
  name: string;
  email: string;
  role: Exclude<Role, "admin" | "school">;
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
  task_id?: number | null;
  created_at?: string;
  isPending?: boolean;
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
