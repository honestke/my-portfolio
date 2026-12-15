import {
  BarChart3,
  Bot,
  Brain,
  Code2,
  Database,
  Globe,
  Blocks,
  LineChart,
  type LucideIcon,
} from "lucide-react";

export const SERVICE_ICONS: Record<string, { label: string; icon: LucideIcon }> = {
  code: { label: "Code / Web", icon: Code2 },
  chart: { label: "Analytics / Dashboards", icon: BarChart3 },
  trend: { label: "Statistics / Trends", icon: LineChart },
  data: { label: "Data", icon: Database },
  ai: { label: "AI", icon: Brain },
  bot: { label: "Bots / Automation", icon: Bot },
  blockchain: { label: "Blockchain", icon: Blocks },
  globe: { label: "Global / Online", icon: Globe },
};

export function serviceIcon(name: string): LucideIcon {
  return SERVICE_ICONS[name]?.icon ?? Code2;
}
