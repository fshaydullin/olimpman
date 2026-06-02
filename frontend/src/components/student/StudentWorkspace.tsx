import type {
  AsyncFormHandler,
  AttemptResult,
  ChatMessage,
  Profile,
  StudentDashboard,
  Subject,
  SubjectFilter,
  Task,
  Teacher,
  UserJoinRequest,
} from "../../types";
import { AttemptHistory } from "./AttemptHistory";
import { ChatPanel } from "./ChatPanel";
import { CommunicationCenter } from "../communications/CommunicationCenter";
import { ProfilePanel } from "../profile/ProfilePanel";
import { StudentOverview } from "./StudentOverview";
import { StudentSidePanel } from "./StudentSidePanel";
import { TaskSolver } from "./TaskSolver";

type StudentWorkspaceProps = {
  dashboard: StudentDashboard;
  profile: Profile | null;
  userJoinRequests: UserJoinRequest[];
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
  isAiTyping: boolean;
  onSelectSubject: (id: SubjectFilter) => void;
  onSelectTask: (id: number) => void;
  onAttachTeacher: (id: number) => Promise<void>;
  schoolCode: string;
  onSchoolCodeChange: (value: string) => void;
  onSchoolJoinSubmit: AsyncFormHandler;
  onAnswerChange: (value: string) => void;
  onSubmitAnswer: AsyncFormHandler;
  onChatInputChange: (value: string) => void;
  onSendChatMessage: AsyncFormHandler;
  onSaveProfile: (profile: Partial<Profile>) => Promise<void>;
};

export function StudentWorkspace({
  dashboard,
  profile,
  userJoinRequests,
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
  isAiTyping,
  onSelectSubject,
  onSelectTask,
  onAttachTeacher,
  schoolCode,
  onSchoolCodeChange,
  onSchoolJoinSubmit,
  onAnswerChange,
  onSubmitAnswer,
  onChatInputChange,
  onSendChatMessage,
  onSaveProfile,
}: StudentWorkspaceProps) {
  return (
    <div className="workspace">
      <StudentOverview dashboard={dashboard} />
      <ProfilePanel profile={profile} role="student" onSave={onSaveProfile} />
      <CommunicationCenter mode="user" userRequests={userJoinRequests} />
      <section className="student-layout">
        <StudentSidePanel
          dashboard={dashboard}
          teachers={teachers}
          subjects={subjects}
          allTasks={allTasks}
          selectedSubjectId={selectedSubjectId}
          onSelectSubject={onSelectSubject}
          onAttachTeacher={onAttachTeacher}
          schoolCode={schoolCode}
          onSchoolCodeChange={onSchoolCodeChange}
          onSchoolJoinSubmit={onSchoolJoinSubmit}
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
          disabled={isAiTyping}
          onInputChange={onChatInputChange}
          onSendMessage={onSendChatMessage}
        />
      </section>
      <AttemptHistory attempts={dashboard.recentAttempts} />
    </div>
  );
}
