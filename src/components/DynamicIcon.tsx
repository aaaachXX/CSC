import {
  Lock, Network, Bug, Cpu, Shield, Code2, Terminal, Zap, Eye, Server, Database, Wifi,
  Target, GraduationCap, Users, Award, Crown, Wrench, User, HelpCircle,
  type LucideIcon,
} from "lucide-react";

const map: Record<string, LucideIcon> = {
  Lock, Network, Bug, Cpu, Shield, Code2, Terminal, Zap, Eye, Server, Database, Wifi,
  Target, GraduationCap, Users, Award, Crown, Wrench, User, HelpCircle,
};

export const DynamicIcon = ({ name, className, strokeWidth }: { name?: string; className?: string; strokeWidth?: number }) => {
  const Icon = (name && map[name]) || Shield;
  return <Icon className={className} strokeWidth={strokeWidth} />;
};
