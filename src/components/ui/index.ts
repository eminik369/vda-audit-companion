// -----------------------------------------------------------------------------
// UI Primitives — barrel export
//
// Named exports only. Every component here is documented at its declaration
// site. Consumers should import types alongside the named component
// (e.g. `import { Button, type ButtonProps } from '@/components/ui'`).
// -----------------------------------------------------------------------------

// 1. Core primitives
export { Button, type ButtonProps, type ButtonSize, type ButtonVariant } from './Button';
export { IconButton, type IconButtonProps } from './IconButton';
export { Input, type InputProps } from './Input';
export { Textarea, type TextareaProps } from './Textarea';
export { Select, type SelectProps } from './Select';
export { Checkbox, type CheckboxProps } from './Checkbox';
export { Switch, type SwitchProps } from './Switch';
export { Radio, type RadioProps } from './Radio';
export { Label, type LabelProps } from './Label';
export { FormField, type FormFieldProps } from './FormField';

// 2. Surface / layout
export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  type CardProps,
} from './Card';
export { Panel, type PanelProps } from './Panel';
export { Separator, type SeparatorProps } from './Separator';
export { StencilDivider, type StencilDividerProps } from './StencilDivider';
export { EmptyState, type EmptyStateProps } from './EmptyState';
export { Skeleton, type SkeletonProps } from './Skeleton';
export { ProgressBar, type ProgressBarProps } from './ProgressBar';
export { ScrollArea, type ScrollAreaProps } from './ScrollArea';
export { Tooltip, type TooltipProps } from './Tooltip';
export { Popover, type PopoverProps } from './Popover';

// 3. Chips / badges / status
export { Chip, type ChipProps, type ChipVariant } from './Chip';
export { ClauseChip, type ClauseChipProps } from './ClauseChip';
export {
  SeverityChip,
  type SeverityChipProps,
  type DefectSeverity,
} from './SeverityChip';
export {
  StatusBadge,
  type StatusBadgeProps,
  type StatusBadgeTone,
} from './StatusBadge';
export { CountBadge, type CountBadgeProps } from './CountBadge';

// 4. Tables
export {
  DataTable,
  type Column,
  type DataTableProps,
  type SortState,
} from './DataTable';
export { TablePagination, type TablePaginationProps } from './TablePagination';
export { TableToolbar, type TableToolbarProps } from './TableToolbar';

// 5. KPIs & stats
export { KpiCard, type KpiCardProps, type KpiTrend } from './KpiCard';
export { StatRow, type StatRowProps } from './StatRow';
export { Sparkline, type SparklineProps } from './Sparkline';

// 6. Dialog / drawer / toast
export {
  Dialog,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  type DialogProps,
} from './Dialog';
export { Drawer, type DrawerProps } from './Drawer';
export { ConfirmDialog, type ConfirmDialogProps } from './ConfirmDialog';
export { Toast, type ToastProps, type ToastVariant } from './Toast';
export {
  ToastContext,
  ToastProvider,
  type ToastProviderProps,
  type ToastItem,
} from './ToastProvider';
export { useToast } from './useToast';

// 7. Navigation
export { NavItem, type NavItemProps } from './NavItem';
export { NavGroup, type NavGroupProps } from './NavGroup';
export { Breadcrumbs, type BreadcrumbsProps, type BreadcrumbEntry } from './Breadcrumbs';
export { Kbd, type KbdProps } from './Kbd';
export { LocaleSwitcher } from './LocaleSwitcher';

// 8. Charts
export { SpcChart, type SpcChartProps, type SpcPoint } from './SpcChart';
export {
  DistributionBars,
  type DistributionBarsProps,
  type DistributionRow,
  type DistributionSeverity,
} from './DistributionBars';
export { TrendLine, type TrendLineProps, type TrendSeries } from './TrendLine';
export { RadialKpi, type RadialKpiProps } from './RadialKpi';
export { chartTheme, type ChartTheme } from './chart-theme';

// 9. Domain widgets
export {
  EvidenceCard,
  type EvidenceCardProps,
  type EvidenceKind,
} from './EvidenceCard';
export { Hunk, type HunkProps, type HunkTone } from './Hunk';
export {
  AiSuggestionCard,
  type AiSuggestionCardProps,
  type AiSuggestionStatus,
  type AiSuggestionEvidence,
} from './AiSuggestionCard';
export { WormSeal, type WormSealProps } from './WormSeal';
export {
  ToolGuide,
  type ToolGuideProps,
  type ToolGuideBilingual,
  type ToolGuideText,
  type ToolGuideChecklistItem,
} from './ToolGuide';
