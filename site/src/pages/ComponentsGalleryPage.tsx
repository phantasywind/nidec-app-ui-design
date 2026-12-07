import { useState, type ReactNode } from 'react';
import {
  AddRegular,
  ChevronDownRegular,
  EditRegular,
  GridRegular,
  TextBulletListLtrRegular,
} from '@fluentui/react-icons';
import {
  ActiveBadge,
  BusinessNumberInput,
  BusinessProcessFlow,
  Button,
  Checkbox,
  CountBadge,
  FactList,
  Field,
  FormGrid,
  GroupedTableSectionRow,
  IconButton,
  InfoLabel,
  Input,
  LiteEditableGrid,
  LiteRowEditGrid,
  Lookup,
  MessageBar,
  MessageBarBody,
  MoreActionsMenu,
  PageHeader,
  Pagination,
  RecordLink,
  RecordTableHeader,
  SegmentedControl,
  SingleSelectDropdown,
  StageNavigator,
  StatCard,
  StepStatusIcon,
  Switch,
  Table,
  TableActionIconButton,
  TableBody,
  TableCell,
  TableHeaderCell,
  TableRow,
  ViewModeToggle,
  WorkspaceSection,
  formatCurrency,
  numericColumnClassName,
  type LookupColumn,
  type ViewMode,
} from '@phantasywind/nidec-app-ui-design';
import { BusinessDatePicker } from '@phantasywind/nidec-app-ui-design/date-picker';

type GalleryCardDef = Readonly<{
  route: string;
  title: string;
  description: string;
  preview: ReactNode;
}>;

type GallerySectionDef = Readonly<{
  group: string;
  description: string;
  cards: readonly GalleryCardDef[];
}>;

type MiniLookupPart = Readonly<{ code: string; name: string }>;
type MiniGridRow = Readonly<{ id: string; code: string; name: string; status: string }>;

const MINI_LOOKUP_COLUMNS: readonly LookupColumn<MiniLookupPart>[] = [
  { key: 'code', header: 'Part', width: '7rem', getValue: (item) => item.code },
  { key: 'name', header: 'Description', getValue: (item) => item.name },
];

const MINI_LOOKUP_ITEMS: readonly MiniLookupPart[] = [
  { code: 'M0111001', name: 'Permanent magnet drive 400V' },
  { code: 'M0241002', name: 'Vector inverter unit IP54' },
];

export function ComponentsGalleryPage({ onNavigate }: { onNavigate: (route: string) => void }) {
  const [segMode, setSegMode] = useState('all');
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [plant, setPlant] = useState('sh');
  const [lookupCode, setLookupCode] = useState<string | null>('M0111001');
  const [lookupQuery, setLookupQuery] = useState('');
  const [switched, setSwitched] = useState(true);
  const [dateValue, setDateValue] = useState<string | null>('2026-10-26');
  const [numValue, setNumValue] = useState<number | null>(1240.5);
  const [gridRows, setGridRows] = useState<MiniGridRow[]>([
    { id: '1', code: 'DRV-10', name: 'Traction drive', status: 'active' },
    { id: '2', code: 'BRK-20', name: 'Brake coil', status: 'hold' },
  ]);
  const [selectedStageId, setSelectedStageId] = useState('s2');

  const filteredLookup = MINI_LOOKUP_ITEMS.filter((item) =>
    `${item.code} ${item.name}`.toLowerCase().includes(lookupQuery.trim().toLowerCase()),
  );
  const currentLookup = MINI_LOOKUP_ITEMS.find((item) => item.code === lookupCode);

  const sections: readonly GallerySectionDef[] = [
    {
      group: 'Actions & Modes',
      description: 'Three governed button types, icon actions, overflow menus, and compact mode switches.',
      cards: [
        {
          route: 'components/button',
          title: 'Button',
          description: 'Primary, attention (amber), and secondary text-only commands.',
          preview: (
            <div className="demo-row">
              <Button appearance="primary">Save</Button>
              <Button appearance="attention">Return</Button>
              <Button>Cancel</Button>
            </div>
          ),
        },
        {
          route: 'components/icon-actions',
          title: 'Icon Actions & Menus',
          description: 'Tooltip-paired icon targets, row action buttons, and MoreActionsMenu.',
          preview: (
            <div className="demo-row">
              <IconButton icon={<EditRegular />} aria-label="Edit item" />
              <TableActionIconButton icon={<AddRegular />} aria-label="Add line" />
              <MoreActionsMenu
                items={[
                  { id: 'dup', label: 'Duplicate', onClick: () => undefined },
                  { id: 'arch', label: 'Archive', onClick: () => undefined },
                ]}
              />
            </div>
          ),
        },
        {
          route: 'components/modes',
          title: 'Mode & View Switches',
          description: 'Mutually exclusive SegmentedControl and List/Card ViewModeToggle.',
          preview: (
            <div className="demo-row--spread">
              <SegmentedControl
                aria-label="Gallery mode filter"
                size="small"
                value={segMode}
                onValueChange={(_, v) => setSegMode(v)}
                options={[
                  { value: 'all', label: 'All' },
                  { value: 'comm', label: 'Commercial' },
                ]}
              />
              <ViewModeToggle
                aria-label="Gallery view toggle"
                value={viewMode}
                onValueChange={(_, v) => setViewMode(v)}
                listIcon={<TextBulletListLtrRegular />}
                cardIcon={<GridRegular />}
              />
            </div>
          ),
        },
      ],
    },
    {
      group: 'Form Controls',
      description: 'Bounded inputs, searchable single/multi dropdowns, anchored lookups, numbers, and ISO dates.',
      cards: [
        {
          route: 'components/text-fields',
          title: 'Text Inputs & FormGrid',
          description: 'Aligned multi-column fields with inline labels and validation states.',
          preview: (
            <FormGrid columns={1}>
              <Field label="Drive specification" required>
                <Input value="Traction Drive M400" readOnly />
              </Field>
            </FormGrid>
          ),
        },
        {
          route: 'components/selects',
          title: 'Dropdowns & Selection',
          description: 'Auto-upgrading SingleSelectDropdown, MultiSelectDropdown, and Option lists.',
          preview: (
            <SingleSelectDropdown
              aria-label="Gallery plant selection"
              selectedOption={plant}
              onOptionSelect={(_, d) => setPlant(d.optionValue)}
              options={[
                { value: 'sh', text: 'Plant 01 — Shanghai' },
                { value: 'os', text: 'Plant 03 — Osaka' },
                { value: 'mu', text: 'Plant 06 — Munich' },
              ]}
            />
          ),
        },
        {
          route: 'components/lookup',
          title: 'Lookup & Search Window',
          description: 'Anchored searchable multi-column picker for large enterprise catalogs.',
          preview: (
            <Lookup<MiniLookupPart>
              aria-label="Gallery lookup"
              title="Choose component"
              value={lookupCode}
              displayValue={currentLookup ? `${currentLookup.code}  ${currentLookup.name}` : ''}
              columns={MINI_LOOKUP_COLUMNS}
              items={filteredLookup}
              totalCount={filteredLookup.length}
              getItemKey={(item) => item.code}
              onQueryChange={setLookupQuery}
              onSelect={(item) => setLookupCode(item.code)}
              onClear={() => setLookupCode(null)}
            />
          ),
        },
        {
          route: 'components/numbers',
          title: 'Numbers & Currency',
          description: 'Focus-safe empty drafts, thousands formatting, units, and formatCurrency.',
          preview: (
            <div className="demo-row">
              <BusinessNumberInput
                aria-label="Gallery rated weight"
                value={numValue}
                onValueChange={setNumValue}
                unit="kg"
                style={{ width: '9.5rem' }}
              />
              <strong>{formatCurrency(18450, 'USD')}</strong>
            </div>
          ),
        },
        {
          route: 'components/date-picker',
          title: 'BusinessDatePicker & DatePicker',
          description: 'ISO YYYY-MM-DD value contract exported from /date-picker.',
          preview: (
            <Field label="Effective date">
              <BusinessDatePicker
                aria-label="Gallery effective date"
                value={dateValue}
                onValueChange={setDateValue}
              />
            </Field>
          ),
        },
        {
          route: 'components/choices',
          title: 'Choices & Switches',
          description: 'Mixed-state batch Checkbox, exclusive RadioGroup, and instant Switch.',
          preview: (
            <div className="demo-row">
              <Checkbox checked="mixed" label="Checks" onChange={() => undefined} />
              <Switch
                checked={switched}
                label="Published"
                onChange={(_, d) => setSwitched(Boolean(d.checked))}
              />
            </div>
          ),
        },
      ],
    },
    {
      group: 'Tables & Grids',
      description: 'Lightweight editable grids, frozen scroll viewports, grouped sections, and whole-row selectors.',
      cards: [
        {
          route: 'components/lite-editable-grid',
          title: 'LiteEditableGrid',
          description: 'Cell edit with single-click opt-in, lookup delegation, tones, renderCell, and row selection.',
          preview: (
            <LiteEditableGrid<MiniGridRow>
              aria-label="Gallery lite editable grid"
              editOn="click"
              height={112}
              rowHeight={32}
              getRowId={(r) => r.id}
              getRowTone={(r) => (r.status === 'active' ? 'success' : 'warning')}
              rows={gridRows}
              columns={[
                { key: 'code', header: 'Code', editor: 'none', width: 88 },
                { key: 'name', header: 'Component', editor: 'text', width: 150 },
                {
                  key: 'status',
                  header: 'Status',
                  editor: 'none',
                  width: 98,
                  renderCell: (val) => (
                    <ActiveBadge active={val === 'active'} activeLabel="Ready" inactiveLabel="Hold" />
                  ),
                },
              ]}
              onCellChange={({ rowIndex, columnKey, value }) => {
                setGridRows((prev) => prev.map((row, idx) => (idx === rowIndex ? { ...row, [columnKey]: value } : row)));
              }}
            />
          ),
        },
        {
          route: 'components/lite-row-edit-grid',
          title: 'LiteRowEditGrid',
          description: 'High-density virtualized whole-row editor for uniform master tables.',
          preview: (
            <LiteRowEditGrid<MiniGridRow>
              aria-label="Gallery row edit grid"
              height={108}
              rowHeight={32}
              getRowId={(r) => r.id}
              rows={gridRows}
              columns={[
                { key: 'code', header: 'Code', editor: 'none', width: 96 },
                { key: 'name', header: 'Name', editor: 'text', width: 190 },
              ]}
              onRowChange={({ rowIndex, values }) => {
                setGridRows((prev) => prev.map((row, idx) => (idx === rowIndex ? { ...row, name: values.name ?? row.name } : row)));
              }}
            />
          ),
        },
        {
          route: 'components/editable-grid',
          title: 'EditableGrid & Grouped Sections',
          description: 'Disclosure group section rows with sticky viewport headers.',
          preview: (
            <Table aria-label="Gallery grouped section table" size="small">
              <TableBody>
                <GroupedTableSectionRow
                  label="Drive assembly"
                  count={2}
                  summary="$ 1,920.00"
                  columnSpan={2}
                  level={0}
                  expanded
                  icon={<ChevronDownRegular />}
                  onToggle={() => undefined}
                />
                <TableRow>
                  <TableCell>DRV-100 · Traction motor</TableCell>
                  <TableCell className={numericColumnClassName}>$ 1,480.00</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          ),
        },
        {
          route: 'components/data-table',
          title: 'Data Table & TableScrollRegion',
          description: 'One-field-per-column directory tables, frozen columns, and RecordLink.',
          preview: (
            <Table aria-label="Gallery data table" size="small">
              <RecordTableHeader>
                <TableRow>
                  <TableHeaderCell>Record ID</TableHeaderCell>
                  <TableHeaderCell className={numericColumnClassName}>Amount</TableHeaderCell>
                </TableRow>
              </RecordTableHeader>
              <TableBody>
                <TableRow>
                  <TableCell>
                    <RecordLink
                      weight="semibold"
                      href="#/components/data-table"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('components/data-table');
                      }}
                    >
                      REC-201
                    </RecordLink>
                  </TableCell>
                  <TableCell className={numericColumnClassName}>$ 14,820.50</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          ),
        },
      ],
    },
    {
      group: 'Feedback & Overlays',
      description: 'Semantic status paired with text, checklist step icons, field hints, drawers, and dialogs.',
      cards: [
        {
          route: 'components/status-feedback',
          title: 'Feedback, Badges & Empty States',
          description: 'MessageBar, ActiveBadge, CountBadge, StepStatusIcon, and EmptyState.',
          preview: (
            <div className="demo-stack--tight">
              <div className="demo-row">
                <ActiveBadge active />
                <CountBadge count={12} />
                <StepStatusIcon status="done" label="Verified" size="small" />
              </div>
              <MessageBar intent="info">
                <MessageBarBody>Status meaning stays explicitly labelled.</MessageBarBody>
              </MessageBar>
            </div>
          ),
        },
        {
          route: 'components/hints-popovers',
          title: 'Tooltips, InfoLabel & Popover',
          description: 'Contextual field descriptions and accessible click disclosures.',
          preview: (
            <Field label={<InfoLabel info="Bounded technical hint for reviewers.">Rated load</InfoLabel>}>
              <Input value="1,000 kg" readOnly />
            </Field>
          ),
        },
        {
          route: 'components/form-drawer',
          title: 'FormDrawer & Dialog',
          description: 'Slide-over Sheet editing forms and short centered confirmation Dialogs.',
          preview: (
            <div className="demo-row">
              <Button appearance="primary" onClick={() => onNavigate('components/form-drawer')}>
                Inspect Sheet &amp; Dialog
              </Button>
            </div>
          ),
        },
      ],
    },
    {
      group: 'Layouts & Navigation',
      description: 'Single-border WorkspaceSection modules, collapsible sections, KPI StatCards, and pagination.',
      cards: [
        {
          route: 'components/stat-card',
          title: 'StatCard (KPI Tiles)',
          description: 'Statistical single-metric summary cards with tabular numbers and semantic edge bars.',
          preview: (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
              <StatCard tone="brand" value="128" label="Active orders" />
              <StatCard tone="info" value="14" label="Pending review" />
            </div>
          ),
        },
        {
          route: 'components/workspace-structure',
          title: 'PageHeader, Sections & FactList',
          description: 'Collapsible WorkspaceSection modules, governed Accordion, FactList, and Tabs.',
          preview: (
            <WorkspaceSection collapsible defaultExpanded title="Module header" count={2}>
              <FactList
                facts={[
                  { label: 'Identifier', value: 'D-240-REV3' },
                  { label: 'Plant', value: 'Shanghai' },
                ]}
              />
            </WorkspaceSection>
          ),
        },
        {
          route: 'components/collections-cards',
          title: 'Collections, Cards & Pagination',
          description: 'CardGallery, ActionableCardGalleryItem, CollectionList, and Pagination.',
          preview: (
            <Pagination
              aria-label="Gallery pagination preview"
              page={1}
              pageSize={10}
              totalCount={40}
              onPageChange={() => undefined}
            />
          ),
        },
      ],
    },
    {
      group: 'Stages & Workflows',
      description: 'Peer-workspace StageNavigator and server-governed BusinessProcessFlow.',
      cards: [
        {
          route: 'components/stage-navigator',
          title: 'StageNavigator',
          description: 'Direct stage switcher tracking viewed workspace independently from status fill.',
          preview: (
            <StageNavigator
              aria-label="Gallery stage navigator"
              selectedStageId={selectedStageId}
              onStageSelect={(_, stage) => setSelectedStageId(stage.id)}
              stages={[
                { id: 's1', label: 'Params', status: 'completed', statusLabel: 'Done' },
                { id: 's2', label: 'BOM', status: 'current', statusLabel: 'Current' },
                { id: 's3', label: 'Summary', status: 'upcoming', statusLabel: 'Upcoming' },
              ]}
            />
          ),
        },
        {
          route: 'components/business-process-flow',
          title: 'BusinessProcessFlow',
          description: 'Governed approval chevron bar locking upcoming stages.',
          preview: (
            <BusinessProcessFlow
              aria-label="Gallery business process flow"
              stages={[
                { id: 'draft', label: 'Draft', status: 'completed', statusLabel: 'Completed' },
                { id: 'review', label: 'Review', status: 'current', statusLabel: 'Current' },
                { id: 'release', label: 'Done', status: 'upcoming', statusLabel: 'Upcoming' },
              ]}
            />
          ),
        },
      ],
    },
  ];

  return (
    <div className="site-page">
      <PageHeader
        eyebrow="Live Pattern Catalog"
        title="Components Gallery"
        description="Every visual specimen below is rendered directly by the compiled @phantasywind/nidec-app-ui-design package inside NidecProvider. Select any component title to open its full playground, Do/Don't rules, and Props contract."
      />

      {sections.map((section) => (
        <section className="site-sheet" key={section.group}>
          <div className="site-sheet__header">
            <div>
              <h2 className="site-sheet__title">{section.group}</h2>
              <p className="site-sheet__desc">{section.description}</p>
            </div>
          </div>
          <div className="site-gallery-grid">
            {section.cards.map((card) => (
              <article className="site-gallery-card" key={card.route}>
                <div className="site-gallery-card__header">
                  <h3 className="site-gallery-card__title">{card.title}</h3>
                  <a
                    className="site-gallery-card__link"
                    href={`#/${card.route}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(card.route);
                    }}
                  >
                    Spec &amp; Props →
                  </a>
                </div>
                <div className="site-gallery-card__stage">{card.preview}</div>
                <p className="site-gallery-card__desc">{card.description}</p>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
