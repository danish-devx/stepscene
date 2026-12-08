/* ------------------------------------------------------------------ */
/* Shared topic icon map — single source of truth for topic icons.     */
/* Used by: TopicCard, Sidebar, SearchDialog.                          */
/* ------------------------------------------------------------------ */
import {
  Sparkles,
  RefreshCw,
  ArrowUpToLine,
  Layers,
  Package,
  Globe,
  Crosshair,
  Network,
  Shuffle,
  PackageOpen,
  Maximize2,
  Link2,
  Route,
  Database,
  Recycle,
  Workflow,
  GitBranch,
  Boxes,
  Hourglass,
  Timer,
} from 'lucide-react';

export const topicIcons = {
  RefreshCw,
  ArrowUpToLine,
  Layers,
  Package,
  PromiseChip: Globe,
  Crosshair,
  Network,
  Shuffle,
  Unpack: PackageOpen,
  Expand: Maximize2,
  Link2,
  ForkRight: Route,
  Database,
  Recycle,
  Workflow,
  GitBranch,
  Boxes,
  Hourglass,
  Timer,
};

export const getTopicIcon = (name) => topicIcons[name] || Sparkles;
