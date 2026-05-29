import type {
  AsyncFormHandler,
  AttemptResult,
  ChatMessage,
  StudentDashboard,
  Subject,
  SubjectFilter,
  Task,
  Teacher,
} from "../../types";
import { AttemptHistory } from "./AttemptHistory";
import { ChatPanel } from "./ChatPanel";
import { StudentOverview } from "./StudentOverview";
import { StudentSidePanel } from "./StudentSidePanel";
import { TaskSolver } from "./TaskSolver";

type StudentWorkspaceProps = {
  dashboard: StudentDashboard;
  teachers: Teacher[];
  subjects: Subject[];
  tasks: Task[];
  allTasks: Task[];
  selectedSubjectId: SubjectFilter;
  selectedTask: Task | null;
  answer: string;
  attemptResult: AttemptResult | null;
  chatMessages: ChatMessage[];
  chatInput: string;
  onSelectSubject: (id: SubjectFilter) => void;
  onSelectTask: (id: number) => void;
  onAttachTeacher: (id: number) => Promise<void>;
  onAnswerChange: (value: string) => void;
  onSubmitAnswer: AsyncFormHandler;
  onChatInputChange: (value: string) => void;
  onSendChatMessage: AsyncFormHandler;
};

export function StudentWorkspace({
  dashboard,
  teachers,
  subjects,
  tasks,
  allTasks,
  selectedSubjectId,
  selectedTask,
  answer,
  attemptResult,
  chatMessages,
  chatInput,
  onSelectSubject,
  onSelectTask,
  onAttachTeacher,
  onAnswerChange,
  onSubmitAnswer,
  onChatInputChange,
  onSendChatMessage,
}: StudentWorkspaceProps) {
  return (
    <div className="workspace">
      <StudentOverview dashboard={dashboard} />
      <section className="student-layout">
        <StudentSidePanel
          dashboard={dashboard}
          teachers={teachers}
          subjects={subjects}
          allTasks={allTasks}
          selectedSubjectId={selectedSubjectId}
          onSelectSubject={onSelectSubject}
          onAttachTeacher={onAttachTeacher}
        />
        <TaskSolver
          tasks={tasks}
          selectedTask={selectedTask}
          answer={answer}
          attemptResult={attemptResult}
          onSelectTask={onSelectTask}
          onAnswerChange={onAnswerChange}
          onSubmitAnswer={onSubmitAnswer}
        />
        <ChatPanel
          messages={chatMessages}
          input={chatInput}
          onInputChange={onChatInputChange}
          onSendMessage={onSendChatMessage}
        />
      </section>
      <AttemptHistory attempts={dashboard.recentAttempts} />
    </div>
  );
}
