import {
  CheckCircle2,
  CircleAlert,
  Clock,
  Construction,
  Droplets,
  HelpCircle,
  Lightbulb,
  Trash2,
} from 'lucide-react';

export const CATEGORY_ICONS = {
  pothole: Construction,
  streetlight: Lightbulb,
  garbage: Trash2,
  water: Droplets,
  other: HelpCircle,
};

export const STATUS_META = {
  Pending: {
    icon: CircleAlert,
    classes: 'border-[#4E7DB1]/40 bg-[#4E7DB1]/12 text-[#A7C4E5]',
  },
  'In Progress': {
    icon: Clock,
    classes: 'border-amber-500/35 bg-amber-500/10 text-amber-200',
  },
  Resolved: {
    icon: CheckCircle2,
    classes: 'border-[#3E8E87]/45 bg-[#3E8E87]/15 text-[#8DD1CA]',
  },
};
