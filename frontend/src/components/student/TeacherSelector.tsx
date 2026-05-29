import type { Teacher } from "../../types";

type TeacherSelectorProps = {
  activeTeacher?: Teacher;
  teachers: Teacher[];
  onAttachTeacher: (id: number) => Promise<void>;
};

export function TeacherSelector({ activeTeacher, teachers, onAttachTeacher }: TeacherSelectorProps) {
  return (
    <div className="teacher-box">
      <span>Наставник</span>
      <strong>{activeTeacher?.name ?? "Не выбран"}</strong>
      <select
        value={activeTeacher?.id ?? ""}
        onChange={(event) => onAttachTeacher(Number(event.target.value))}
      >
        <option value="" disabled>Выбрать учителя</option>
        {teachers.map((teacher) => (
          <option key={teacher.id} value={teacher.id}>{teacher.name}</option>
        ))}
      </select>
    </div>
  );
}
