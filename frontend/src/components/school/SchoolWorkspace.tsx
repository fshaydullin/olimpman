import type { Profile, SchoolDashboard, SchoolWorkspaceData } from "../../types";
import { CommunicationCenter } from "../communications/CommunicationCenter";
import { ProfilePanel } from "../profile/ProfilePanel";
import { MembersPanel } from "./MembersPanel";
import { SchoolOverview } from "./SchoolOverview";

type SchoolWorkspaceProps = {
  dashboard: SchoolDashboard;
  data: SchoolWorkspaceData;
  profile: Profile | null;
  onSaveProfile: (profile: Partial<Profile>) => Promise<void>;
  onApproveRequest: (requestId: number) => Promise<void>;
  onRejectRequest: (requestId: number) => Promise<void>;
  onRemoveMember: (memberId: number) => Promise<void>;
};

export function SchoolWorkspace({
  dashboard,
  data,
  profile,
  onSaveProfile,
  onApproveRequest,
  onRejectRequest,
  onRemoveMember,
}: SchoolWorkspaceProps) {
  return (
    <div className="workspace school-grid">
      <SchoolOverview dashboard={dashboard} />
      <ProfilePanel profile={profile} role="school" onSave={onSaveProfile} />
      <CommunicationCenter
        mode="school"
        schoolRequests={[...data.teacherRequests, ...data.studentRequests]}
        onApproveRequest={onApproveRequest}
        onRejectRequest={onRejectRequest}
      />
      <MembersPanel title="Учителя учреждения" members={data.teachers} onRemove={onRemoveMember} />
      <MembersPanel title="Ученики учреждения" members={data.students} onRemove={onRemoveMember} />
    </div>
  );
}
