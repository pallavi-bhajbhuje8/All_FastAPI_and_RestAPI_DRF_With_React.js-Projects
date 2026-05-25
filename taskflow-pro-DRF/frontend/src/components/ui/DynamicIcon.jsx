import React, { memo } from 'react'

// ============================================================
// IMPORTS — Only verified safe exports for lucide-react@0.263.1
// Each icon below confirmed to exist. Zero duplicates.
// ============================================================
import {
  // Navigation
  LayoutDashboard,
  Kanban,
  ListTodo,
  Calendar,
  BarChart3,
  User,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  ArrowUpRight,
  ArrowDownRight,

  // Actions
  Plus,
  Minus,
  Pencil,
  Trash2,
  Save,
  Copy,
  Share2,
  Download,
  Upload,
  RefreshCw,
  RotateCw,
  RotateCcw,
  Search,
  Filter,
  SortAsc,
  SortDesc,
  MoreHorizontal,
  MoreVertical,
  Check,
  CheckCircle,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Info,
  Eye,
  EyeOff,
  ZoomIn,
  ZoomOut,

  // Tasks
  ListChecks,
  ClipboardList,
  Clipboard,
  FileText,
  File,
  FolderOpen,
  Folder,
  FolderPlus,
  Tag,
  Bookmark,
  Flag,
  Target,
  Zap,
  Rocket,
  Star,
  Heart,

  // Time
  Clock,
  Timer,
  AlarmClock,
  Hourglass,

  // Communication
  MessageSquare,
  MessageCircle,
  Mail,
  Bell,
  Send,
  Reply,
  Forward,

  // People
  Users,
  UserPlus,
  UserCheck,
  UserX,
  Crown,
  Award,
  Medal,

  // Analytics
  TrendingUp,
  TrendingDown,
  Activity,
  BarChart,
  BarChart2,
  PieChart,
  LineChart,
  AlertTriangle,
  Shield,
  ShieldCheck,

  // UI Controls
  Lock,
  Unlock,
  Key,
  Link,
  ExternalLink,
  Maximize,
  Minimize,
  Grid,
  Columns,
  Rows,
  Layout,
  Sidebar,
  ToggleLeft,
  ToggleRight,
  Power,
  Sliders,

  // Tech
  Sun,
  Moon,
  Laptop,
  Smartphone,
  Globe,
  Wifi,
  WifiOff,
  Database,
  Cloud,
  CloudOff,
  Code,
  Terminal,
  GitBranch,
  Cpu,
  HardDrive,
  Monitor,
  Keyboard,
  Bluetooth,
  Battery,

  // Creative
  Palette,
  Paintbrush,
  Brush,
  Wand2,
  Sparkles,
  Gem,

  // Objects
  Coffee,
  Music,
  Book,
  BookOpen,
  Briefcase,
  Building,
  Home,
  Map,
  MapPin,
  Navigation,
  Compass,
  Package,
  Box,
  Archive,
  Layers,
  Lightbulb,
  Flame,
  Snowflake,
  Leaf,
  Mountain,
  Umbrella,
  Wind,
  Droplets,
  Droplet,

  // Transport
  Car,
  Plane,
  Bike,
  Train,
  Ship,
  Anchor,
  Truck,
  Bus,

  // Media
  Camera,
  Image,
  Video,
  Mic,
  Headphones,
  Speaker,
  Volume,
  Volume1,
  Volume2,
  VolumeX,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Repeat,
  Shuffle,
  Radio,
  Tv,
  Newspaper,

  // Games
  Gamepad,
  Trophy,

  // Tools
  Wrench,
  Hammer,
  Scissors,
  Ruler,
  Gauge,

  // Education
  GraduationCap,
  School,
  Library,

  // Finance
  ShoppingCart,
  ShoppingBag,
  CreditCard,
  Wallet,
  DollarSign,
  Receipt,

  // Devices
  Phone,
  Printer,
  Tablet,
  Watch,

  // Social
  ThumbsUp,
  ThumbsDown,
  Smile,
  Frown,
  Meh,

  // Movement
  Move,
  FlipHorizontal,
  FlipVertical,

  // Text
  Type,
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Quote,
  Heading1,
  Heading2,
  Heading3,

  // Utilities
  HelpCircle,
  LifeBuoy,
  Inbox,
  MousePointer,

  // Shapes
  Circle,
  Square,
  Triangle,
  Hexagon,
  Octagon,
} from 'lucide-react'

// ============================================================
// ICON REGISTRY — Zero duplicate keys
// ============================================================
export const ICON_REGISTRY = {
  // Navigation & Layout
  LayoutDashboard,
  Kanban,
  ListTodo,
  Calendar,
  BarChart3,
  User,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  ArrowUpRight,
  ArrowDownRight,

  // Actions
  Plus,
  Minus,
  Pencil,
  Trash2,
  Save,
  Copy,
  Share2,
  Download,
  Upload,
  RefreshCw,
  RotateCw,
  RotateCcw,
  Search,
  Filter,
  SortAsc,
  SortDesc,
  MoreHorizontal,
  MoreVertical,
  Check,
  CheckCircle,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Info,
  Eye,
  EyeOff,
  ZoomIn,
  ZoomOut,

  // Tasks & Projects
  ListChecks,
  ClipboardList,
  Clipboard,
  FileText,
  File,
  FolderOpen,
  Folder,
  FolderPlus,
  Tag,
  Bookmark,
  Flag,
  Target,
  Zap,
  Rocket,
  Star,
  Heart,

  // Time & Date
  Clock,
  Timer,
  AlarmClock,
  Hourglass,

  // Communication
  MessageSquare,
  MessageCircle,
  Mail,
  Bell,
  Send,
  Reply,
  Forward,

  // People & Team
  Users,
  UserPlus,
  UserCheck,
  UserX,
  Crown,
  Award,
  Medal,

  // Analytics & Status
  TrendingUp,
  TrendingDown,
  Activity,
  BarChart,
  BarChart2,
  PieChart,
  LineChart,
  AlertTriangle,
  Shield,
  ShieldCheck,
  Gauge,

  // UI Controls
  Lock,
  Unlock,
  Key,
  Link,
  ExternalLink,
  Maximize,
  Minimize,
  Grid,
  Columns,
  Rows,
  Layout,
  Sidebar,
  ToggleLeft,
  ToggleRight,
  Power,
  Sliders,

  // Tech & Dev
  Sun,
  Moon,
  Laptop,
  Smartphone,
  Globe,
  Wifi,
  WifiOff,
  Database,
  Cloud,
  CloudOff,
  Code,
  Terminal,
  GitBranch,
  Cpu,
  HardDrive,
  Monitor,
  Keyboard,
  Bluetooth,
  Battery,

  // Creative
  Palette,
  Paintbrush,
  Brush,
  Wand2,
  Sparkles,
  Gem,

  // Lifestyle & Objects
  Coffee,
  Music,
  Book,
  BookOpen,
  Briefcase,
  Building,
  Home,
  Map,
  MapPin,
  Navigation,
  Compass,
  Package,
  Box,
  Archive,
  Layers,
  Lightbulb,
  Flame,
  Snowflake,
  Leaf,
  Mountain,
  Umbrella,
  Wind,
  Droplets,
  Droplet,

  // Transport
  Car,
  Plane,
  Bike,
  Train,
  Ship,
  Anchor,
  Truck,
  Bus,

  // Media
  Camera,
  Image,
  Video,
  Mic,
  Headphones,
  Speaker,
  Volume,
  Volume1,
  Volume2,
  VolumeX,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Repeat,
  Shuffle,
  Radio,
  Tv,
  Newspaper,

  // Games
  Gamepad,
  Trophy,

  // Tools
  Wrench,
  Hammer,
  Scissors,
  Ruler,

  // Education
  GraduationCap,
  School,
  Library,

  // Finance
  ShoppingCart,
  ShoppingBag,
  CreditCard,
  Wallet,
  DollarSign,
  Receipt,

  // Devices
  Phone,
  Printer,
  Tablet,
  Watch,

  // Social & Emoji
  ThumbsUp,
  ThumbsDown,
  Smile,
  Frown,
  Meh,

  // Movement
  Move,
  FlipHorizontal,
  FlipVertical,

  // Text & Formatting
  Type,
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Quote,
  Heading1,
  Heading2,
  Heading3,

  // Utilities
  HelpCircle,
  LifeBuoy,
  Inbox,
  MousePointer,

  // Shapes
  Circle,
  Square,
  Triangle,
  Hexagon,
  Octagon,
}

// ============================================================
// ICON CATEGORIES for IconPicker UI
// ============================================================
export const ICON_CATEGORIES = {
  Popular: [
    'ListTodo', 'Zap', 'Star', 'Rocket', 'Target',
    'Flag', 'Bookmark', 'CheckCircle2', 'Heart', 'Crown',
    'Trophy', 'Award', 'Sparkles', 'Flame', 'Gem',
  ],
  Work: [
    'Briefcase', 'Building', 'Clipboard', 'FileText',
    'FolderOpen', 'Users', 'Calendar', 'Clock',
    'ListChecks', 'ClipboardList', 'Mail', 'Send',
    'Archive', 'Tag', 'Flag',
  ],
  Creative: [
    'Palette', 'Paintbrush', 'Brush', 'Wand2',
    'Camera', 'Image', 'Music', 'Headphones',
    'Video', 'Gem', 'Sparkles', 'Star',
  ],
  Finance: [
    'DollarSign', 'CreditCard', 'Wallet', 'ShoppingCart',
    'TrendingUp', 'BarChart3', 'PieChart', 'Award',
    'Receipt', 'ShoppingBag', 'Target', 'Activity',
  ],
  Tech: [
    'Code', 'Terminal', 'Database', 'Cloud',
    'Globe', 'Wifi', 'Monitor', 'Smartphone',
    'GitBranch', 'Cpu', 'HardDrive', 'Laptop',
  ],
  Nature: [
    'Leaf', 'Flame', 'Sun', 'Moon',
    'Snowflake', 'Droplets', 'Wind', 'Mountain',
    'Umbrella', 'Compass', 'Droplet', 'Cloud',
  ],
  Transport: [
    'Car', 'Plane', 'Bike', 'Train',
    'Ship', 'Rocket', 'Anchor', 'Compass',
    'Truck', 'Bus', 'Navigation', 'MapPin',
  ],
  Education: [
    'GraduationCap', 'BookOpen', 'School', 'Library',
    'Book', 'Pencil', 'Search', 'Info',
    'Lightbulb', 'HelpCircle', 'Clipboard', 'FileText',
  ],
  Social: [
    'MessageSquare', 'Mail', 'Bell', 'Heart',
    'Share2', 'Users', 'UserPlus', 'Crown',
    'ThumbsUp', 'Smile', 'MessageCircle', 'Send',
  ],
  Tools: [
    'Wrench', 'Hammer', 'Scissors', 'Settings',
    'Key', 'Lock', 'Shield', 'Sparkles',
    'Sliders', 'Gauge', 'Ruler', 'Filter',
  ],
  Media: [
    'Camera', 'Video', 'Mic', 'Speaker',
    'Headphones', 'Play', 'Pause', 'Music',
    'Image', 'Radio', 'Tv', 'Volume2',
  ],
  Status: [
    'CheckCircle2', 'XCircle', 'AlertCircle', 'Info',
    'AlertTriangle', 'ShieldCheck', 'Activity', 'TrendingUp',
    'TrendingDown', 'Gauge', 'Target', 'Flag',
  ],
}

// ============================================================
// PRIORITY → ICON MAPPING
// ============================================================
export const PRIORITY_ICONS = {
  low:    'ArrowDown',
  medium: 'Minus',
  high:   'ArrowUp',
  urgent: 'Flame',
}

// ============================================================
// STATUS → ICON MAPPING
// ============================================================
export const STATUS_ICONS = {
  pending:     'Clock',
  in_progress: 'Activity',
  completed:   'CheckCircle2',
  cancelled:   'XCircle',
}

// ============================================================
// CATEGORY → DEFAULT ICON MAPPING
// ============================================================
export const CATEGORY_DEFAULT_ICONS = {
  work:     'Briefcase',
  personal: 'User',
  health:   'Heart',
  finance:  'DollarSign',
  study:    'GraduationCap',
  creative: 'Palette',
  tech:     'Code',
  fitness:  'Activity',
  travel:   'Plane',
  food:     'Coffee',
  shopping: 'ShoppingCart',
  social:   'Users',
}

// ============================================================
// DynamicIcon Component — Always safe, never crashes
// ============================================================
const DynamicIcon = memo(({
  name        = 'ListTodo',
  size        = 18,
  color,
  className   = '',
  strokeWidth = 1.8,
  style,
  ...props
}) => {
  const IconComponent = ICON_REGISTRY[name] ?? ICON_REGISTRY['ListTodo']

  return (
    <IconComponent
      size={size}
      color={color}
      className={className}
      strokeWidth={strokeWidth}
      style={style}
      {...props}
    />
  )
})

DynamicIcon.displayName = 'DynamicIcon'

export default DynamicIcon