import { createElement, useId, useState } from 'react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { chevronDownIcon } from './icons';
import { CountBadge } from './record-patterns';
import { withClass } from './with-class';

export type PageHeaderProps = Omit<ComponentPropsWithoutRef<'header'>, 'children' | 'title'> & {
  title: ReactNode;
  /** Shown beside the title, for example a status Badge. */
  titleAdornment?: ReactNode;
  description?: ReactNode;
  eyebrow?: ReactNode;
  actions?: ReactNode;
};

/** Page-level identity and commands; the surrounding application shell remains consumer-owned. */
export function PageHeader({ title, titleAdornment, description, eyebrow, actions, className, ...props }: PageHeaderProps) {
  const heading = createElement('h1', { className: 'nidec-ui-page-header__title' }, title);
  return createElement('header', { ...props, className: withClass('nidec-ui-page-header', className) },
    createElement('div', { className: 'nidec-ui-page-header__copy' },
      eyebrow === undefined ? null : createElement('div', { className: 'nidec-ui-page-header__eyebrow' }, eyebrow),
      titleAdornment === undefined ? heading : createElement('div', { className: 'nidec-ui-page-header__heading' },
        heading, createElement('div', { className: 'nidec-ui-page-header__adornment' }, titleAdornment)),
      description === undefined ? null : createElement('div', { className: 'nidec-ui-page-header__description' }, description)),
    actions === undefined ? null : createElement('div', { className: 'nidec-ui-page-header__actions' }, actions));
}

export type RecordManagementWorkspaceProps = Omit<ComponentPropsWithoutRef<'section'>, 'children'> & {
  'aria-label': string;
  header: ReactNode;
  primary: ReactNode;
  contextRail?: ReactNode;
  contextRailLabel?: string;
};

/**
 * Neutral record-management page composition. The rail precedes the controlled
 * content in DOM order, appears on the right at wide widths, and moves above it
 * on constrained widths. Data, selection, routing and commands remain consumer-owned.
 */
export function RecordManagementWorkspace({
  'aria-label': ariaLabel,
  header,
  primary,
  contextRail,
  contextRailLabel,
  className,
  ...props
}: RecordManagementWorkspaceProps) {
  if (!ariaLabel.trim()) throw new Error('RecordManagementWorkspace requires a non-empty aria-label.');
  if (contextRail !== undefined && !contextRailLabel?.trim()) {
    throw new Error('RecordManagementWorkspace requires contextRailLabel when contextRail is provided.');
  }
  const hasRail = contextRail !== undefined;
  return createElement('section', {
    ...props,
    'aria-label': ariaLabel,
    className: withClass(`nidec-ui-record-workspace${hasRail ? ' nidec-ui-record-workspace--with-rail' : ''}`, className),
  },
  header,
  createElement('div', { className: 'nidec-ui-record-workspace__body' },
    hasRail ? createElement('aside', {
      'aria-label': contextRailLabel,
      className: 'nidec-ui-record-workspace__rail',
    }, contextRail) : null,
    createElement('div', { className: 'nidec-ui-record-workspace__primary' }, primary)));
}

export type WorkspaceSectionProps = Omit<ComponentPropsWithoutRef<'section'>, 'children' | 'title'> & {
  title: ReactNode;
  /** Number of items in the module, shown after the title as a CountBadge; zero is shown too. */
  count?: number;
  /** Accessible name for the count when the title alone does not say what is counted. */
  countLabel?: string;
  description?: ReactNode;
  /**
   * Controls that belong in the title row, such as a version selector and a
   * status badge. The title then uses body text size so the row reads as one
   * line of controls; commands still go in `actions`.
   */
  headerContent?: ReactNode;
  actions?: ReactNode;
  /** Enables disclosure toggle on the module heading while keeping actions and header controls visible. */
  collapsible?: boolean;
  /** Controlled expanded state when `collapsible` is true. */
  expanded?: boolean;
  /** Initial expanded state when `collapsible` is true and uncontrolled. Default true. */
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** Optional accessible label for the section disclosure button when `title` is non-textual. */
  toggleLabel?: string;
  children: ReactNode;
};

/** Standard white bordered module for one workspace region; nested content must not add a redundant surface. */
export function WorkspaceSection({
  title, count, countLabel, description, headerContent, actions,
  collapsible = false, expanded, defaultExpanded = true, onExpandedChange, toggleLabel,
  children, className, ...props
}: WorkspaceSectionProps) {
  const contentId = useId();
  const [ownExpanded, setOwnExpanded] = useState(defaultExpanded);
  const isExpanded = expanded ?? ownExpanded;
  const toggle = () => {
    const next = !isExpanded;
    if (expanded === undefined) setOwnExpanded(next);
    onExpandedChange?.(next);
  };
  const countNode = count === undefined ? null : createElement(CountBadge, {
    count, className: 'nidec-ui-workspace-section__count', ...(countLabel ? { 'aria-label': countLabel } : {}),
  });
  const heading = createElement('h2', { className: 'nidec-ui-workspace-section__title' },
    ...(collapsible
      ? [createElement('button', {
        type: 'button',
        className: 'nidec-ui-workspace-section__toggle',
        'aria-expanded': isExpanded,
        'aria-controls': contentId,
        ...(toggleLabel ? { 'aria-label': toggleLabel } : {}),
        onClick: toggle,
      },
      createElement('span', { className: 'nidec-ui-workspace-section__toggle-icon', 'aria-hidden': true }, chevronDownIcon()),
      createElement('span', { className: 'nidec-ui-workspace-section__toggle-label' }, title),
      countNode)]
      : [title, countNode]));
  const toolbarHeader = headerContent !== undefined;
  return createElement('section', {
    ...props,
    ...(collapsible ? { 'data-collapsible': 'true', ...(!isExpanded ? { 'data-collapsed': 'true' } : {}) } : {}),
    className: withClass(`nidec-ui-workspace-section${toolbarHeader ? ' nidec-ui-workspace-section--toolbar-header' : ''}`, className),
  },
  createElement('header', { className: 'nidec-ui-workspace-section__header' },
    createElement('div', { className: 'nidec-ui-workspace-section__copy' },
      toolbarHeader ? createElement('div', { className: 'nidec-ui-workspace-section__heading' }, heading,
        createElement('div', { className: 'nidec-ui-workspace-section__header-content' }, headerContent)) : heading,
      description === undefined ? null : createElement('div', { className: 'nidec-ui-workspace-section__description' }, description)),
    actions === undefined ? null : createElement('div', { className: 'nidec-ui-workspace-section__actions' }, actions)),
  createElement('div', {
    ...(collapsible ? { id: contentId, hidden: !isExpanded } : {}),
    className: 'nidec-ui-workspace-section__content',
  }, children));
}

export type WorkspaceStackProps = Omit<ComponentPropsWithoutRef<'div'>, 'children'> & {
  children: ReactNode;
};

/**
 * Vertical stack of page modules (PageHeader, page-level MessageBar, section
 * navigation, WorkspaceSection) with the shared module gap, so pages do not
 * add their own margins between modules.
 */
export function WorkspaceStack({ children, className, ...props }: WorkspaceStackProps) {
  return createElement('div', { ...props, className: withClass('nidec-ui-workspace-stack', className) }, children);
}
