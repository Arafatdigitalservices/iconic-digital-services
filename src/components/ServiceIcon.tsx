import {
  Calendar,
  Cpu,
  Globe,
  Megaphone,
  PenTool,
  Search,
  ShoppingBag,
  TrendingUp,
  Video,
  Workflow,
} from 'lucide-react';

interface ServiceIconProps {
  iconKey: string;
  className?: string;
}

export function ServiceIcon({ iconKey, className = 'h-5 w-5' }: ServiceIconProps) {
  switch (iconKey) {
    case 'shopping-bag':
      return <ShoppingBag className={className} aria-hidden="true" />;
    case 'cpu':
      return <Cpu className={className} aria-hidden="true" />;
    case 'trending-up':
      return <TrendingUp className={className} aria-hidden="true" />;
    case 'search':
      return <Search className={className} aria-hidden="true" />;
    case 'megaphone':
      return <Megaphone className={className} aria-hidden="true" />;
    case 'pen-tool':
      return <PenTool className={className} aria-hidden="true" />;
    case 'video':
      return <Video className={className} aria-hidden="true" />;
    case 'calendar':
      return <Calendar className={className} aria-hidden="true" />;
    case 'workflow':
      return <Workflow className={className} aria-hidden="true" />;
    default:
      return <Globe className={className} aria-hidden="true" />;
  }
}
