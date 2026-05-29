import type { ReactNode } from "react";

type PanelHeadingProps = {
  title: string;
  icon: ReactNode;
};

export function PanelHeading({ title, icon }: PanelHeadingProps) {
  return (
    <div className="panel-heading">
      <h2>{title}</h2>
      {icon}
    </div>
  );
}
