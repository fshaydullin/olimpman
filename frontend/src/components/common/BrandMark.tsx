import { GraduationCap } from "lucide-react";

type BrandMarkProps = {
  compact?: boolean;
};

export function BrandMark({ compact = false }: BrandMarkProps) {
  return (
    <div className={compact ? "brand-mark compact" : "brand-mark"}>
      <GraduationCap size={compact ? 20 : 22} />
      Олимпийский трек
    </div>
  );
}
