import {
  Camera,
  Clapperboard,
  Code2,
  Film,
  Globe,
  LayoutTemplate,
  Megaphone,
  Palette,
  Server,
  Smartphone,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react";

/** Icons the admin can choose for a service. Keys are stored in the database. */
export const SERVICE_ICONS: Record<string, { icon: LucideIcon; label: string }> = {
  code: { icon: Code2, label: "Code" },
  globe: { icon: Globe, label: "Website" },
  smartphone: { icon: Smartphone, label: "Mobile app" },
  server: { icon: Server, label: "Backend / API" },
  layout: { icon: LayoutTemplate, label: "Interface design" },
  film: { icon: Film, label: "Video editing" },
  camera: { icon: Camera, label: "Videography" },
  clapperboard: { icon: Clapperboard, label: "Production" },
  megaphone: { icon: Megaphone, label: "Social media" },
  palette: { icon: Palette, label: "Branding" },
  users: { icon: Users, label: "Collaboration" },
  sparkles: { icon: Sparkles, label: "Other" },
};

export const SERVICE_ICON_KEYS = Object.keys(SERVICE_ICONS) as [string, ...string[]];

export function serviceIcon(key: string): LucideIcon {
  return (SERVICE_ICONS[key] ?? SERVICE_ICONS.sparkles).icon;
}
