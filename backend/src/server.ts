import crypto from "crypto";
import path from "path";
import express, { type NextFunction, type Request, type Response } from "express";
import { open, type Database } from "sqlite";
import sqlite3 from "sqlite3";

type Role = "student" | "teacher" | "admin";

type User = {
  id: number;
  name: string;
  email: string;
  role: Role;
  password_hash: string;
  created_at: string;
};

type AuthRequest = Request & {
  user?: Omit<User, "password_hash">;
};

type AdminUserRow = {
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

type AdminAccount = {
  id: number;
  username: string;
  name: string;
  password_hash: string;
  created_at: string;
};

type SubjectRow = {
  id: number;
  title: string;
  description: string;
  teacher_id: number;
  teacher_name: string;
  task_count: number;
  group_count: number;
};

type TaskGroupRow = {
  id: number;
  subject_id: number;
  subject_title: string;
  teacher_id: number;
  title: string;
  description: string;
  task_count: number;
  created_at: string;
};

type TaskRow = {
  id: number;
  subject_id: number;
  subject_title: string;
  group_id: number | null;
  group_title: string | null;
  teacher_id: number;
  title: string;
  statement: string;
  difficulty: string;
  answer: string;
  solution: string;
  created_at: string;
};

const PORT = Number(process.env.PORT ?? 4000);
const DB_PATH = process.env.DB_PATH ?? path.join(process.cwd(), "olympiad.sqlite");

let db: Database;

const app = express();
app.use(express.json({ limit: "1mb" }));
app.use((req, res, next) => {
  const origin = req.headers.origin ?? "*";
  res.header("Access-Control-Allow-Origin", origin);
  res.header("Vary", "Origin");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  if (req.method === "OPTIONS") {
    res.sendStatus(204);
    return;
  }
  next();
});

function asyncHandler(
  handler: (req: Request, res: Response, next: NextFunction) => Promise<void>,
) {
  return (req: Request, res: Response, next: NextFunction) => {
    handler(req, res, next).catch(next);
  };
}

function isRole(value: unknown): value is Exclude<Role, "admin"> {
  return value === "student" || value === "teacher";
}

function isEmailLike(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function requiredString(value: unknown, field: string, minLength = 1) {
  if (typeof value !== "string" || value.trim().length < minLength) {
    const error = new Error(`Поле "${field}" заполнено неверно`);
    (error as Error & { status?: number }).status = 400;
    throw error;
  }

  return value.trim();
}

function normalizeAnswer(value: string) {
  return value.replace(/\s+/g, " ").trim().toLowerCase();
}

function optionalString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

async function hashPassword(password: string) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = await new Promise<string>((resolve, reject) => {
    crypto.scrypt(password, salt, 64, (error, key) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(key.toString("hex"));
    });
  });

  return `${salt}:${hash}`;
}

async function verifyPassword(password: string, storedHash: string) {
  const [salt, hash] = storedHash.split(":");
  if (!salt || !hash) {
    return false;
  }

  const candidate = await new Promise<Buffer>((resolve, reject) => {
    crypto.scrypt(password, salt, 64, (error, key) => {
      if (error) {
        reject(error);
        return;
      }
      resolve(key);
    });
  });

  return crypto.timingSafeEqual(Buffer.from(hash, "hex"), candidate);
}

async function createSession(userId: number) {
  const token = crypto.randomBytes(32).toString("hex");
  await db.run("INSERT INTO sessions (token, user_id) VALUES (?, ?)", token, userId);
  return token;
}

async function createAdminSession() {
  const token = crypto.randomBytes(32).toString("hex");
  await db.run("INSERT INTO admin_sessions (token) VALUES (?)", token);
  return token;
}

async function getStudentTeacherId(studentId: number) {
  const row = await db.get<{ teacher_id: number }>(
    "SELECT teacher_id FROM student_teacher WHERE student_id = ?",
    studentId,
  );
  return row?.teacher_id ?? null;
}

async function publicUser(user: User) {
  const { password_hash: _passwordHash, ...safeUser } = user;
  return safeUser;
}

const requireAuth = asyncHandler(async (req: AuthRequest, res, next) => {
  const header = req.header("Authorization");
  const token = header?.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) {
    res.status(401).json({ message: "Нужна авторизация" });
    return;
  }

  const adminSession = await db.get<{ token: string; created_at: string }>(
    "SELECT token, created_at FROM admin_sessions WHERE token = ?",
    token,
  );

  if (adminSession) {
    req.user = {
      id: 0,
      name: "Администратор",
      email: "admin",
      role: "admin",
      created_at: adminSession.created_at,
    };
    next();
    return;
  }

  const user = await db.get<Omit<User, "password_hash">>(
    `SELECT users.id, users.name, users.email, users.role, users.created_at
     FROM sessions
     JOIN users ON users.id = sessions.user_id
     WHERE sessions.token = ?`,
    token,
  );

  if (!user) {
    res.status(401).json({ message: "Сессия не найдена" });
    return;
  }

  req.user = user;
  next();
});

function requireRole(role: Role) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (req.user?.role !== role) {
      res.status(403).json({ message: "Недостаточно прав" });
      return;
    }
    next();
  };
}

async function initDb() {
  db = await open({
    filename: DB_PATH,
    driver: sqlite3.Database,
  });

  await db.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('student', 'teacher')),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS admin_sessions (
      token TEXT PRIMARY KEY,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS student_teacher (
      student_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      teacher_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS subjects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      teacher_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS task_groups (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
      teacher_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subject_id INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
      group_id INTEGER,
      teacher_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      statement TEXT NOT NULL,
      difficulty TEXT NOT NULL DEFAULT 'средняя',
      answer TEXT NOT NULL,
      solution TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      task_id INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
      student_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      answer TEXT NOT NULL,
      is_correct INTEGER NOT NULL,
      score INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await migrateTaskGroups();
  await ensureAdminAccount();
  await seedDb();
}

async function migrateTaskGroups() {
  const columns = await db.all<{ name: string }[]>("PRAGMA table_info(tasks)");
  const hasGroupId = columns.some((column) => column.name === "group_id");
  if (!hasGroupId) {
    await db.exec("ALTER TABLE tasks ADD COLUMN group_id INTEGER");
  }

  const subjects = await db.all<{ id: number; teacher_id: number }[]>(
    "SELECT id, teacher_id FROM subjects",
  );

  for (const subject of subjects) {
    const group = await db.get<{ id: number }>(
      "SELECT id FROM task_groups WHERE subject_id = ? ORDER BY id LIMIT 1",
      subject.id,
    );
    const groupId = group?.id ?? (await db.run(
      "INSERT INTO task_groups (subject_id, teacher_id, title, description) VALUES (?, ?, ?, ?)",
      subject.id,
      subject.teacher_id,
      "Основная группа задач",
      "Автоматически созданная группа для существующих задач.",
    )).lastID;

    await db.run(
      "UPDATE tasks SET group_id = ? WHERE subject_id = ? AND group_id IS NULL",
      groupId,
      subject.id,
    );
  }
}

async function ensureAdminAccount() {
  const admin = await db.get<AdminAccount>("SELECT * FROM admins WHERE username = ?", "admin");
  if (admin) {
    return;
  }

  await db.run(
    "INSERT INTO admins (username, name, password_hash) VALUES (?, ?, ?)",
    "admin",
    "Администратор",
    await hashPassword("admin12345"),
  );
}

async function seedDb() {
  const usersCount = await db.get<{ count: number }>("SELECT COUNT(*) as count FROM users");
  if ((usersCount?.count ?? 0) > 0) {
    return;
  }

  const teacherPassword = await hashPassword("teacher123");
  const studentPassword = await hashPassword("student123");

  const teacher = await db.run(
    "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)",
    "Анна Петровна",
    "teacher@demo.ru",
    teacherPassword,
    "teacher",
  );

  const student = await db.run(
    "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)",
    "Иван Соколов",
    "student@demo.ru",
    studentPassword,
    "student",
  );

  const teacherId = teacher.lastID;
  const studentId = student.lastID;
  if (!teacherId || !studentId) {
    return;
  }

  await db.run(
    "INSERT INTO student_teacher (student_id, teacher_id) VALUES (?, ?)",
    studentId,
    teacherId,
  );

  const math = await db.run(
    "INSERT INTO subjects (title, description, teacher_id) VALUES (?, ?, ?)",
    "Математика",
    "Комбинаторика, теория чисел и нестандартные олимпиадные задачи.",
    teacherId,
  );
  const informatics = await db.run(
    "INSERT INTO subjects (title, description, teacher_id) VALUES (?, ?, ?)",
    "Информатика",
    "Алгоритмы, структуры данных и задачи на внимательную декомпозицию.",
    teacherId,
  );
  const mathGroup = await db.run(
    "INSERT INTO task_groups (subject_id, teacher_id, title, description) VALUES (?, ?, ?, ?)",
    math.lastID,
    teacherId,
    "Задача 1. Олимпиада МФИ",
    "Варианты по арифметике, комбинаторике и аккуратному подсчёту.",
  );
  const informaticsGroup = await db.run(
    "INSERT INTO task_groups (subject_id, teacher_id, title, description) VALUES (?, ?, ?, ?)",
    informatics.lastID,
    teacherId,
    "Задача 1. Алгоритмическая разминка",
    "Варианты задач на базовые оценки и сравнения.",
  );

  await db.run(
    `INSERT INTO tasks (subject_id, group_id, teacher_id, title, statement, difficulty, answer, solution)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    math.lastID,
    mathGroup.lastID,
    teacherId,
    "Сумма делителей",
    "Найдите сумму всех положительных делителей числа 84.",
    "базовая",
    "224",
    "Разложите 84 = 2^2 * 3 * 7. Сумма делителей равна (1+2+4)(1+3)(1+7)=224.",
  );
  await db.run(
    `INSERT INTO tasks (subject_id, group_id, teacher_id, title, statement, difficulty, answer, solution)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    math.lastID,
    mathGroup.lastID,
    teacherId,
    "Раскраска вершин",
    "Сколько существует способов раскрасить 4 различные вершины квадрата в красный или синий цвет, если ровно две вершины должны быть красными?",
    "средняя",
    "6",
    "Нужно выбрать 2 красные вершины из 4, порядок выбора не важен: C(4,2)=6.",
  );
  await db.run(
    `INSERT INTO tasks (subject_id, group_id, teacher_id, title, statement, difficulty, answer, solution)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    informatics.lastID,
    informaticsGroup.lastID,
    teacherId,
    "Минимум сравнений",
    "Сколько сравнений в худшем случае нужно, чтобы найти минимум среди 9 различных чисел?",
    "базовая",
    "8",
    "Каждый элемент, кроме минимума, должен хотя бы один раз проиграть сравнение. Значит, нужно 8 сравнений.",
  );
}

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post(
  "/api/auth/register",
  asyncHandler(async (req, res) => {
    const name = requiredString(req.body.name, "name", 2);
    const email = requiredString(req.body.email, "email", 5).toLowerCase();
    const password = requiredString(req.body.password, "password", 6);
    const role = req.body.role;
    if (!isEmailLike(email)) {
      res.status(400).json({ message: "Введите почту в формате name@example.com" });
      return;
    }
    if (!isRole(role)) {
      res.status(400).json({ message: "Выберите роль ученика или учителя" });
      return;
    }

    const passwordHash = await hashPassword(password);
    try {
      const result = await db.run(
        "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)",
        name,
        email,
        passwordHash,
        role,
      );
      const user = await db.get<User>("SELECT * FROM users WHERE id = ?", result.lastID);
      if (!user) {
        res.status(500).json({ message: "Не удалось создать пользователя" });
        return;
      }

      const token = await createSession(user.id);
      res.status(201).json({ token, user: await publicUser(user) });
    } catch (error) {
      if (String(error).includes("UNIQUE")) {
        res.status(409).json({ message: "Пользователь с такой почтой уже есть" });
        return;
      }
      throw error;
    }
  }),
);

app.post(
  "/api/auth/login",
  asyncHandler(async (req, res) => {
    const login = requiredString(req.body.email ?? req.body.login, "login", 3).toLowerCase();
    const password = requiredString(req.body.password, "password", 1);
    if (login === "admin") {
      const admin = await db.get<AdminAccount>("SELECT * FROM admins WHERE username = ?", login);
      if (!admin || !(await verifyPassword(password, admin.password_hash))) {
        res.status(401).json({ message: "Неверный логин или пароль" });
        return;
      }

      const token = await createAdminSession();
      res.json({
        token,
        user: {
          id: 0,
          name: admin.name,
          email: admin.username,
          role: "admin",
          created_at: admin.created_at,
        },
      });
      return;
    }

    if (!isEmailLike(login)) {
      res.status(400).json({ message: "Для учеников и учителей нужен email с доменом" });
      return;
    }

    const user = await db.get<User>("SELECT * FROM users WHERE email = ?", login);

    if (!user || !(await verifyPassword(password, user.password_hash))) {
      res.status(401).json({ message: "Неверная почта или пароль" });
      return;
    }

    const token = await createSession(user.id);
    res.json({ token, user: await publicUser(user) });
  }),
);

app.get("/api/me", requireAuth, (req: AuthRequest, res) => {
  res.json({ user: req.user });
});

app.get(
  "/api/admin/users",
  requireAuth,
  requireRole("admin"),
  asyncHandler(async (_req, res) => {
    const users = await db.all<AdminUserRow[]>(
      `SELECT users.id,
              users.name,
              users.email,
              users.role,
              users.created_at,
              COUNT(DISTINCT subjects.id) as subjects_count,
              COUNT(DISTINCT tasks.id) as tasks_count,
              COUNT(DISTINCT attempts.id) as attempts_count,
              teacher.name as teacher_name
       FROM users
       LEFT JOIN subjects ON subjects.teacher_id = users.id
       LEFT JOIN tasks ON tasks.teacher_id = users.id
       LEFT JOIN attempts ON attempts.student_id = users.id
       LEFT JOIN student_teacher ON student_teacher.student_id = users.id
       LEFT JOIN users teacher ON teacher.id = student_teacher.teacher_id
       GROUP BY users.id
       ORDER BY users.role, users.name`,
    );

    res.json({ users });
  }),
);

app.delete(
  "/api/admin/users/:id",
  requireAuth,
  requireRole("admin"),
  asyncHandler(async (req, res) => {
    const userId = Number(req.params.id);
    if (!Number.isInteger(userId) || userId <= 0) {
      res.status(400).json({ message: "Некорректный пользователь" });
      return;
    }

    const result = await db.run("DELETE FROM users WHERE id = ?", userId);
    if (!result.changes) {
      res.status(404).json({ message: "Пользователь не найден" });
      return;
    }

    res.json({ ok: true });
  }),
);

app.get(
  "/api/teachers",
  requireAuth,
  asyncHandler(async (_req, res) => {
    const teachers = await db.all(
      `SELECT id, name, email
       FROM users
       WHERE role = 'teacher'
       ORDER BY name`,
    );
    res.json({ teachers });
  }),
);

app.post(
  "/api/students/teacher",
  requireAuth,
  requireRole("student"),
  asyncHandler(async (req: AuthRequest, res) => {
    const teacherId = Number(req.body.teacherId);
    const teacher = await db.get("SELECT id FROM users WHERE id = ? AND role = 'teacher'", teacherId);
    if (!teacher) {
      res.status(404).json({ message: "Учитель не найден" });
      return;
    }

    await db.run(
      `INSERT INTO student_teacher (student_id, teacher_id)
       VALUES (?, ?)
       ON CONFLICT(student_id) DO UPDATE SET teacher_id = excluded.teacher_id`,
      req.user?.id,
      teacherId,
    );
    res.json({ ok: true });
  }),
);

app.get(
  "/api/subjects",
  requireAuth,
  asyncHandler(async (req: AuthRequest, res) => {
    let teacherId: number | null = null;
    if (req.user?.role === "teacher") {
      teacherId = req.user.id;
    }
    if (req.user?.role === "student") {
      teacherId = await getStudentTeacherId(req.user.id);
      if (!teacherId) {
        res.json({ subjects: [] });
        return;
      }
    }

    const subjects = await db.all<SubjectRow[]>(
      `SELECT subjects.id,
              subjects.title,
              subjects.description,
              subjects.teacher_id,
              users.name as teacher_name,
              COUNT(DISTINCT tasks.id) as task_count,
              COUNT(DISTINCT task_groups.id) as group_count
       FROM subjects
       JOIN users ON users.id = subjects.teacher_id
       LEFT JOIN tasks ON tasks.subject_id = subjects.id
       LEFT JOIN task_groups ON task_groups.subject_id = subjects.id
       WHERE (? IS NULL OR subjects.teacher_id = ?)
       GROUP BY subjects.id
       ORDER BY subjects.created_at DESC`,
      teacherId,
      teacherId,
    );
    res.json({ subjects });
  }),
);

app.post(
  "/api/subjects",
  requireAuth,
  requireRole("teacher"),
  asyncHandler(async (req: AuthRequest, res) => {
    const title = requiredString(req.body.title, "title", 2);
    const description = typeof req.body.description === "string" ? req.body.description.trim() : "";
    const result = await db.run(
      "INSERT INTO subjects (title, description, teacher_id) VALUES (?, ?, ?)",
      title,
      description,
      req.user?.id,
    );
    const subject = await db.get("SELECT * FROM subjects WHERE id = ?", result.lastID);
    res.status(201).json({ subject });
  }),
);

app.put(
  "/api/subjects/:id",
  requireAuth,
  requireRole("teacher"),
  asyncHandler(async (req: AuthRequest, res) => {
    const subjectId = Number(req.params.id);
    const title = requiredString(req.body.title, "title", 2);
    const description = optionalString(req.body.description);
    const result = await db.run(
      "UPDATE subjects SET title = ?, description = ? WHERE id = ? AND teacher_id = ?",
      title,
      description,
      subjectId,
      req.user?.id,
    );
    if (!result.changes) {
      res.status(404).json({ message: "Предмет не найден" });
      return;
    }
    res.json({ ok: true });
  }),
);

app.delete(
  "/api/subjects/:id",
  requireAuth,
  requireRole("teacher"),
  asyncHandler(async (req: AuthRequest, res) => {
    const subjectId = Number(req.params.id);
    const result = await db.run(
      "DELETE FROM subjects WHERE id = ? AND teacher_id = ?",
      subjectId,
      req.user?.id,
    );
    if (!result.changes) {
      res.status(404).json({ message: "Предмет не найден" });
      return;
    }
    res.json({ ok: true });
  }),
);

app.get(
  "/api/task-groups",
  requireAuth,
  asyncHandler(async (req: AuthRequest, res) => {
    let teacherId: number | null = null;
    if (req.user?.role === "teacher") {
      teacherId = req.user.id;
    }
    if (req.user?.role === "student") {
      teacherId = await getStudentTeacherId(req.user.id);
      if (!teacherId) {
        res.json({ groups: [] });
        return;
      }
    }

    const groups = await db.all<TaskGroupRow[]>(
      `SELECT task_groups.id,
              task_groups.subject_id,
              subjects.title as subject_title,
              task_groups.teacher_id,
              task_groups.title,
              task_groups.description,
              task_groups.created_at,
              COUNT(tasks.id) as task_count
       FROM task_groups
       JOIN subjects ON subjects.id = task_groups.subject_id
       LEFT JOIN tasks ON tasks.group_id = task_groups.id
       WHERE (? IS NULL OR task_groups.teacher_id = ?)
       GROUP BY task_groups.id
       ORDER BY subjects.title, task_groups.created_at DESC`,
      teacherId,
      teacherId,
    );

    res.json({ groups });
  }),
);

app.post(
  "/api/task-groups",
  requireAuth,
  requireRole("teacher"),
  asyncHandler(async (req: AuthRequest, res) => {
    const subjectId = Number(req.body.subjectId);
    const title = requiredString(req.body.title, "title", 2);
    const description = optionalString(req.body.description);
    const subject = await db.get(
      "SELECT id FROM subjects WHERE id = ? AND teacher_id = ?",
      subjectId,
      req.user?.id,
    );
    if (!subject) {
      res.status(404).json({ message: "Предмет не найден среди ваших предметов" });
      return;
    }

    const result = await db.run(
      "INSERT INTO task_groups (subject_id, teacher_id, title, description) VALUES (?, ?, ?, ?)",
      subjectId,
      req.user?.id,
      title,
      description,
    );
    const group = await db.get("SELECT * FROM task_groups WHERE id = ?", result.lastID);
    res.status(201).json({ group });
  }),
);

app.put(
  "/api/task-groups/:id",
  requireAuth,
  requireRole("teacher"),
  asyncHandler(async (req: AuthRequest, res) => {
    const groupId = Number(req.params.id);
    const subjectId = Number(req.body.subjectId);
    const title = requiredString(req.body.title, "title", 2);
    const description = optionalString(req.body.description);
    const subject = await db.get(
      "SELECT id FROM subjects WHERE id = ? AND teacher_id = ?",
      subjectId,
      req.user?.id,
    );
    if (!subject) {
      res.status(404).json({ message: "Предмет не найден среди ваших предметов" });
      return;
    }

    const result = await db.run(
      `UPDATE task_groups
       SET subject_id = ?, title = ?, description = ?
       WHERE id = ? AND teacher_id = ?`,
      subjectId,
      title,
      description,
      groupId,
      req.user?.id,
    );
    if (!result.changes) {
      res.status(404).json({ message: "Группа задач не найдена" });
      return;
    }
    await db.run("UPDATE tasks SET subject_id = ? WHERE group_id = ? AND teacher_id = ?", subjectId, groupId, req.user?.id);
    res.json({ ok: true });
  }),
);

app.delete(
  "/api/task-groups/:id",
  requireAuth,
  requireRole("teacher"),
  asyncHandler(async (req: AuthRequest, res) => {
    const groupId = Number(req.params.id);
    await db.run("DELETE FROM tasks WHERE group_id = ? AND teacher_id = ?", groupId, req.user?.id);
    const result = await db.run(
      "DELETE FROM task_groups WHERE id = ? AND teacher_id = ?",
      groupId,
      req.user?.id,
    );
    if (!result.changes) {
      res.status(404).json({ message: "Группа задач не найдена" });
      return;
    }
    res.json({ ok: true });
  }),
);

app.get(
  "/api/tasks",
  requireAuth,
  asyncHandler(async (req: AuthRequest, res) => {
    const subjectId = req.query.subjectId ? Number(req.query.subjectId) : undefined;
    let teacherId: number | null = null;
    if (req.user?.role === "teacher") {
      teacherId = req.user.id;
    }
    if (req.user?.role === "student") {
      teacherId = await getStudentTeacherId(req.user.id);
      if (!teacherId) {
        res.json({ tasks: [] });
        return;
      }
    }

    const tasks = await db.all<TaskRow[]>(
      `SELECT tasks.*,
              subjects.title as subject_title,
              task_groups.title as group_title
       FROM tasks
       JOIN subjects ON subjects.id = tasks.subject_id
       LEFT JOIN task_groups ON task_groups.id = tasks.group_id
       WHERE (? IS NULL OR tasks.subject_id = ?)
         AND (? IS NULL OR tasks.teacher_id = ?)
       ORDER BY tasks.created_at DESC`,
      subjectId ?? null,
      subjectId ?? null,
      teacherId,
      teacherId,
    );
    if (req.user?.role === "student") {
      res.json({
        tasks: tasks.map(({ answer: _answer, solution: _solution, ...task }) => task),
      });
      return;
    }

    res.json({ tasks });
  }),
);

app.post(
  "/api/tasks",
  requireAuth,
  requireRole("teacher"),
  asyncHandler(async (req: AuthRequest, res) => {
    const subjectId = Number(req.body.subjectId);
    const groupId = Number(req.body.groupId);
    const title = requiredString(req.body.title, "title", 2);
    const statement = requiredString(req.body.statement, "statement", 10);
    const difficulty = requiredString(req.body.difficulty ?? "средняя", "difficulty", 2);
    const answer = requiredString(req.body.answer, "answer", 1);
    const solution = typeof req.body.solution === "string" ? req.body.solution.trim() : "";
    const group = await db.get<{ id: number; subject_id: number }>(
      `SELECT task_groups.id, task_groups.subject_id
       FROM task_groups
       JOIN subjects ON subjects.id = task_groups.subject_id
       WHERE task_groups.id = ?
         AND task_groups.subject_id = ?
         AND task_groups.teacher_id = ?
         AND subjects.teacher_id = ?`,
      groupId,
      subjectId,
      req.user?.id,
      req.user?.id,
    );

    if (!group) {
      res.status(404).json({ message: "Группа задач не найдена среди ваших предметов" });
      return;
    }

    const result = await db.run(
      `INSERT INTO tasks (subject_id, group_id, teacher_id, title, statement, difficulty, answer, solution)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      subjectId,
      groupId,
      req.user?.id,
      title,
      statement,
      difficulty,
      answer,
      solution,
    );
    const task = await db.get("SELECT * FROM tasks WHERE id = ?", result.lastID);
    res.status(201).json({ task });
  }),
);

app.put(
  "/api/tasks/:id",
  requireAuth,
  requireRole("teacher"),
  asyncHandler(async (req: AuthRequest, res) => {
    const taskId = Number(req.params.id);
    const subjectId = Number(req.body.subjectId);
    const groupId = Number(req.body.groupId);
    const title = requiredString(req.body.title, "title", 2);
    const statement = requiredString(req.body.statement, "statement", 10);
    const difficulty = requiredString(req.body.difficulty ?? "средняя", "difficulty", 2);
    const answer = requiredString(req.body.answer, "answer", 1);
    const solution = optionalString(req.body.solution);
    const group = await db.get(
      `SELECT task_groups.id
       FROM task_groups
       JOIN subjects ON subjects.id = task_groups.subject_id
       WHERE task_groups.id = ?
         AND task_groups.subject_id = ?
         AND task_groups.teacher_id = ?
         AND subjects.teacher_id = ?`,
      groupId,
      subjectId,
      req.user?.id,
      req.user?.id,
    );
    if (!group) {
      res.status(404).json({ message: "Группа задач не найдена среди ваших предметов" });
      return;
    }

    const result = await db.run(
      `UPDATE tasks
       SET subject_id = ?, group_id = ?, title = ?, statement = ?, difficulty = ?, answer = ?, solution = ?
       WHERE id = ? AND teacher_id = ?`,
      subjectId,
      groupId,
      title,
      statement,
      difficulty,
      answer,
      solution,
      taskId,
      req.user?.id,
    );
    if (!result.changes) {
      res.status(404).json({ message: "Задача не найдена" });
      return;
    }
    res.json({ ok: true });
  }),
);

app.delete(
  "/api/tasks/:id",
  requireAuth,
  requireRole("teacher"),
  asyncHandler(async (req: AuthRequest, res) => {
    const taskId = Number(req.params.id);
    const result = await db.run(
      "DELETE FROM tasks WHERE id = ? AND teacher_id = ?",
      taskId,
      req.user?.id,
    );
    if (!result.changes) {
      res.status(404).json({ message: "Задача не найдена" });
      return;
    }
    res.json({ ok: true });
  }),
);

app.post(
  "/api/tasks/:id/attempt",
  requireAuth,
  requireRole("student"),
  asyncHandler(async (req: AuthRequest, res) => {
    const taskId = Number(req.params.id);
    const answer = requiredString(req.body.answer, "answer", 1);
    const teacherId = await getStudentTeacherId(req.user?.id ?? 0);
    if (!teacherId) {
      res.status(400).json({ message: "Сначала выберите учителя" });
      return;
    }

    const task = await db.get<TaskRow>("SELECT * FROM tasks WHERE id = ?", taskId);
    if (!task) {
      res.status(404).json({ message: "Задача не найдена" });
      return;
    }
    if (task.teacher_id !== teacherId) {
      res.status(403).json({ message: "Эта задача относится к другому учителю" });
      return;
    }

    const isCorrect = normalizeAnswer(answer) === normalizeAnswer(task.answer);
    const score = isCorrect ? 100 : 0;
    const result = await db.run(
      "INSERT INTO attempts (task_id, student_id, answer, is_correct, score) VALUES (?, ?, ?, ?, ?)",
      taskId,
      req.user?.id,
      answer,
      isCorrect ? 1 : 0,
      score,
    );

    res.status(201).json({
      attempt: {
        id: result.lastID,
        taskId,
        answer,
        isCorrect,
        score,
        solution: task.solution,
      },
    });
  }),
);

app.get(
  "/api/dashboard",
  requireAuth,
  asyncHandler(async (req: AuthRequest, res) => {
    if (req.user?.role === "admin") {
      const totals = await db.get(
        `SELECT COUNT(*) as users,
                COALESCE(SUM(CASE WHEN role = 'teacher' THEN 1 ELSE 0 END), 0) as teachers,
                COALESCE(SUM(CASE WHEN role = 'student' THEN 1 ELSE 0 END), 0) as students
         FROM users`,
      );
      res.json({ role: "admin", totals });
      return;
    }

    if (req.user?.role === "teacher") {
      const students = await db.all(
        `SELECT users.id,
                users.name,
                users.email,
                COUNT(attempt_tasks.id) as attempts,
                ROUND(AVG(CASE WHEN attempt_tasks.id IS NOT NULL THEN attempts.score END), 0) as average_score
         FROM student_teacher
         JOIN users ON users.id = student_teacher.student_id
         LEFT JOIN attempts ON attempts.student_id = users.id
         LEFT JOIN tasks attempt_tasks ON attempt_tasks.id = attempts.task_id AND attempt_tasks.teacher_id = ?
         WHERE student_teacher.teacher_id = ?
         GROUP BY users.id
         ORDER BY users.name`,
        req.user.id,
        req.user.id,
      );
      const weakTasks = await db.all(
        `SELECT tasks.id,
                tasks.title,
                subjects.title as subject_title,
                COUNT(attempts.id) as attempts,
                ROUND(AVG(attempts.score), 0) as average_score
         FROM tasks
         JOIN subjects ON subjects.id = tasks.subject_id
         LEFT JOIN attempts ON attempts.task_id = tasks.id
         WHERE tasks.teacher_id = ?
         GROUP BY tasks.id
         ORDER BY COALESCE(AVG(attempts.score), 100), attempts DESC
         LIMIT 5`,
        req.user.id,
      );
      const totals = await db.get(
        `SELECT COUNT(DISTINCT subjects.id) as subjects,
                COUNT(DISTINCT task_groups.id) as groups,
                COUNT(DISTINCT tasks.id) as tasks,
                COUNT(DISTINCT student_teacher.student_id) as students
         FROM users
         LEFT JOIN subjects ON subjects.teacher_id = users.id
         LEFT JOIN task_groups ON task_groups.teacher_id = users.id
         LEFT JOIN tasks ON tasks.teacher_id = users.id
         LEFT JOIN student_teacher ON student_teacher.teacher_id = users.id
         WHERE users.id = ?`,
        req.user.id,
      );
      res.json({ role: "teacher", totals, students, weakTasks });
      return;
    }

    const teacher = await db.get<{ id: number; name: string; email: string }>(
      `SELECT users.id, users.name, users.email
       FROM student_teacher
       JOIN users ON users.id = student_teacher.teacher_id
       WHERE student_teacher.student_id = ?`,
      req.user?.id,
    );
    if (!teacher) {
      res.json({
        role: "student",
        teacher: null,
        subjectStats: [],
        recentAttempts: [],
        weakTasks: [],
        totals: { attempts: 0, average_score: 0, correct: 0 },
      });
      return;
    }

    const subjectStats = await db.all(
      `SELECT subjects.id,
              subjects.title,
              COUNT(attempts.id) as attempts,
              ROUND(AVG(attempts.score), 0) as average_score
       FROM subjects
       LEFT JOIN tasks ON tasks.subject_id = subjects.id
       LEFT JOIN attempts ON attempts.task_id = tasks.id AND attempts.student_id = ?
       WHERE subjects.teacher_id = ?
       GROUP BY subjects.id
       ORDER BY subjects.title`,
      req.user?.id,
      teacher.id,
    );
    const recentAttempts = await db.all(
      `SELECT attempts.id,
              attempts.answer,
              attempts.is_correct,
              attempts.score,
              attempts.created_at,
              tasks.title as task_title,
              subjects.title as subject_title
       FROM attempts
       JOIN tasks ON tasks.id = attempts.task_id
       JOIN subjects ON subjects.id = tasks.subject_id
       WHERE attempts.student_id = ? AND tasks.teacher_id = ?
       ORDER BY attempts.created_at DESC
       LIMIT 8`,
      req.user?.id,
      teacher.id,
    );
    const weakTasks = await db.all(
      `SELECT tasks.id,
              tasks.title,
              subjects.title as subject_title,
              attempts.score
       FROM attempts
       JOIN tasks ON tasks.id = attempts.task_id
       JOIN subjects ON subjects.id = tasks.subject_id
       WHERE attempts.student_id = ? AND attempts.is_correct = 0 AND tasks.teacher_id = ?
       ORDER BY attempts.created_at DESC
       LIMIT 5`,
      req.user?.id,
      teacher.id,
    );
    const totals = await db.get(
      `SELECT COUNT(attempts.id) as attempts,
              COALESCE(ROUND(AVG(attempts.score), 0), 0) as average_score,
              SUM(CASE WHEN attempts.is_correct = 1 THEN 1 ELSE 0 END) as correct
       FROM attempts
       JOIN tasks ON tasks.id = attempts.task_id
       WHERE attempts.student_id = ? AND tasks.teacher_id = ?`,
      req.user?.id,
      teacher.id,
    );
    res.json({ role: "student", teacher, subjectStats, recentAttempts, weakTasks, totals });
  }),
);

app.post(
  "/api/ai/chat",
  requireAuth,
  asyncHandler(async (req, res) => {
    const message = requiredString(req.body.message, "message", 1);
    const taskTitle = typeof req.body.taskTitle === "string" ? req.body.taskTitle : "текущей задаче";
    const hints = [
      "Попробуй сначала выписать, что именно известно и что требуется доказать или найти.",
      "Разбей условие на маленькие утверждения. Часто первый шаг прячется в ограничениях.",
      "Не спеши считать до конца: выбери метод и проверь его на маленьком примере.",
      "Сформулируй промежуточный вопрос: какой факт приблизит тебя к ответу на один шаг?",
    ];
    const hint = hints[Math.abs(message.length + taskTitle.length) % hints.length];
    res.json({
      reply: `Я не буду выдавать готовый ответ по задаче "${taskTitle}". ${hint} Напиши, какой шаг уже пробовал, и я помогу проверить ход рассуждения.`,
    });
  }),
);

app.use((error: Error & { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
  const status = error.status ?? 500;
  res.status(status).json({
    message: status >= 500 ? "Внутренняя ошибка сервера" : error.message,
  });
});

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Olympiad API started on http://localhost:${PORT}`);
      console.log(`SQLite database: ${DB_PATH}`);
    });
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
