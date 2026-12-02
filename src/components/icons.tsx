import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Clapperboard,
  Code2,
  Cpu,
  Github,
  Instagram,
  Linkedin,
  MessageCircle,
  Palette,
  Rocket,
  Send,
  type LucideProps,
} from "lucide-react";

const map = {
  code: Code2,
  palette: Palette,
  rocket: Rocket,
  clapperboard: Clapperboard,
  cpu: Cpu,
  whatsapp: MessageCircle,
  instagram: Instagram,
  telegram: Send,
  github: Github,
  linkedin: Linkedin,
  arrowDown: ArrowDown,
  arrowLeft: ArrowLeft,
  arrowRight: ArrowRight,
  arrowUpRight: ArrowUpRight,
} as const;

export type IconName = keyof typeof map;

export function Icon({ name, ...props }: { name: IconName } & LucideProps) {
  const Cmp = map[name];
  return <Cmp aria-hidden="true" {...props} />;
}
