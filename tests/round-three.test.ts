import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import {
  ActiveBadge,
  BusinessNumberInput,
  LiteEditableGrid,
  LiteRowEditGrid,
  StageNavigator,
  StatCard,
  WorkspaceSection,
} from '../src/index';
import type {
  LiteEditableGridColumn,
  LiteEditableGridLookupRequest,
  LiteEditableGridOption,
  LiteEditableGridRowTone,
  StatCardTone,
} from '../src/index';
import { filterLiteGridOptions } from '../src/internal/components/lite-editable-grid';

const repositoryRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const css = await readFile(join(repositoryRoot, 'styles', 'components.css'), 'utf8');

const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const rule = (selector: string) => new RegExp(`${escapeRegex(selector)}\\s*\\{([^}]*)\\}`).exec(css)?.[1] ?? '';

type DemoRow = {
  id: string;
  code: string;
  category: 'drive' | 'cabin';
  item: string;
  status: string;
  qty: string;
  locked: boolean;
  tone?: LiteEditableGridRowTone;
};

describe('Round three workspace & grid fixes (W1-W6, E1-E12)', () => {
  it('W1: BusinessNumberInput tracks external value changes without overwriting a focused empty draft', async () => {
    const source = await readFile(join(repositoryRoot, 'src', 'internal', 'components', 'number-input.ts'), 'utf8');
    expect(source).toContain('prevValue');
    expect(source).toContain('value !== prevValue');
    const html = renderToStaticMarkup(createElement(BusinessNumberInput, {
      'aria-label': 'Quantity',
      value: 1200,
      onValueChange: () => undefined,
    }));
    expect(html).toContain('value="1,200"');
  });

  it('W2: WorkspaceSection supports collapsible disclosure and governed Accordion CSS', () => {
    const collapsedHtml = renderToStaticMarkup(createElement(WorkspaceSection, {
      title: 'Advanced options',
      count: 3,
      collapsible: true,
      defaultExpanded: false,
      toggleLabel: 'Toggle advanced options',
      children: createElement('div', null, 'Inner settings'),
    }));
    expect(collapsedHtml).toContain('data-collapsible="true"');
    expect(collapsedHtml).toContain('data-collapsed="true"');
    expect(collapsedHtml).toContain('aria-expanded="false"');
    expect(collapsedHtml).toContain('aria-label="Toggle advanced options"');
    expect(collapsedHtml).toContain('nidec-ui-workspace-section__toggle-icon');
    expect(collapsedHtml).toContain('hidden=""');

    const staticHtml = renderToStaticMarkup(createElement(WorkspaceSection, {
      title: 'Records',
      count: 60,
      children: createElement('div', null, 'Body'),
    }));
    expect(staticHtml).toContain('<h2 class="nidec-ui-workspace-section__title">Records');
    expect(staticHtml).not.toContain('data-collapsible');

    expect(rule(':where([data-nidec-ui]) .nidec-ui-workspace-section__content[hidden]')).toMatch(/display:\s*none/);
    expect(rule(':where([data-nidec-ui]) .nidec-ui-workspace-section[data-collapsed="true"] .nidec-ui-workspace-section__toggle-icon')).toMatch(/rotate\(-90deg\)/);
    expect(rule(':where([data-nidec-ui]) .fui-AccordionHeader__button')).toContain('min-block-size: 40px');
  });

  it('W4: StageNavigator warns and degrades duplicate current stages instead of throwing', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const html = renderToStaticMarkup(createElement(StageNavigator, {
        'aria-label': 'Steps',
        selectedStageId: 'one',
        onStageSelect: () => undefined,
        stages: [
          { id: 'one', label: 'One', status: 'current', statusLabel: 'Current' },
          { id: 'two', label: 'Two', status: 'current', statusLabel: 'Current' },
        ],
      }));
      expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('multiple stages with status "current"'));
      expect(html.match(/data-stage-status="current"/g)).toHaveLength(1);
      expect(html).toContain('data-stage-status="upcoming"');
    } finally {
      warnSpy.mockRestore();
    }
  });

  it('W5: grid containers define explicit minmax(0, 1fr) track constraints', () => {
    const selectors = [
      ':where([data-nidec-ui]) .nidec-ui-application-frame__content',
      ':where([data-nidec-ui]) .nidec-ui-record-workspace',
      ':where([data-nidec-ui]) .nidec-ui-record-workspace__body',
      ':where([data-nidec-ui]) .nidec-ui-workspace-section',
      ':where([data-nidec-ui]) .nidec-ui-workspace-stack',
      ':where([data-nidec-ui]) .nidec-ui-directory-workspace__module-content',
      ':where([data-nidec-ui]) .nidec-ui-table-scroll-frame',
    ];
    for (const selector of selectors) {
      expect(rule(selector)).toMatch(/grid-template-columns:\s*minmax\(0,\s*1fr\)/);
    }
    expect(css).toMatch(/\.nidec-ui-directory-workspace,[\s\S]*?\.nidec-ui-versioned-workspace\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/);
  });

  it('W6: stacks PageHeader and WorkspaceSection header actions at max-width: 900px instead of 720px', () => {
    const media720 = /@media\s*\(max-width:\s*720px\)\s*\{([\s\S]*?)\n\s*\}\n\s*\n\s*@media\s*\(max-width:\s*900px\)/.exec(css)?.[1] ?? '';
    const media900 = /@media\s*\(max-width:\s*900px\)\s*\{([\s\S]*?)\n\s*\}\n\s*\n\s*@media\s*\(forced-colors/.exec(css)?.[1] ?? '';
    expect(media720).not.toContain('.nidec-ui-page-header');
    expect(media720).not.toContain('.nidec-ui-workspace-section__header');
    expect(media900).toContain('.nidec-ui-page-header');
    expect(media900).toContain('.nidec-ui-workspace-section__header');
    expect(media900).toContain('.nidec-ui-page-header__actions');
    expect(media900).toContain('.nidec-ui-workspace-section__actions');
  });

  it('E2: TableScrollRegion with frozen columns clamps grouped section header button width to container inline size', () => {
    expect(rule(':where([data-nidec-ui]) .nidec-ui-table-scroll-region[data-frozen-columns]')).toMatch(/container-type:\s*inline-size/);
    expect(rule(':where([data-nidec-ui]) .nidec-ui-table-scroll-region[data-frozen-columns] .nidec-ui-grouped-table__section-row > .fui-TableCell')).toMatch(/padding:\s*0/);
    const buttonRule = rule(':where([data-nidec-ui]) .nidec-ui-table-scroll-region[data-frozen-columns] .nidec-ui-grouped-table__section-button');
    expect(buttonRule).toMatch(/position:\s*sticky/);
    expect(buttonRule).toMatch(/max-inline-size:\s*100cqi/);
  });

  it('E1/E4/E5/E6/E7/E10/E11: LiteEditableGrid supports readOnly, per-row lock suppression, canEdit, getOptions, renderCell, lookup, tone & row selection', () => {
    const lookupHandler = (_req: LiteEditableGridLookupRequest<DemoRow>) => undefined;
    const renderCalls: string[] = [];
    const columns: LiteEditableGridColumn<DemoRow>[] = [
      { key: 'code', header: 'Code', editor: 'none', width: 96 },
      {
        key: 'item',
        header: 'Item',
        editor: 'lookup',
        canEdit: row => !row.locked,
        onLookup: lookupHandler,
        lookupLabel: 'Search item catalog',
      },
      {
        key: 'category',
        header: 'Variant',
        editor: 'select',
        canEdit: row => !row.locked,
        getOptions: row => (row.category === 'drive'
          ? [{ value: 'drive', text: 'Traction Drive', description: 'PM synchronous 400V' }]
          : [{ value: 'cabin', text: 'Panoramic Cabin', description: 'Laminated glass wall' }]),
      },
      {
        key: 'status',
        header: 'Status',
        editor: 'none',
        renderCell: value => createElement(ActiveBadge, {
          active: value === 'active',
          activeLabel: 'Ready',
          inactiveLabel: 'Hold',
        }),
      },
      {
        key: 'qty',
        header: 'Qty',
        editor: 'number',
        canEdit: row => !row.locked,
        renderCell: value => {
          renderCalls.push(value);
          return `LOCKED:${value}`;
        },
      },
    ];
    const rows: DemoRow[] = [
      { id: 'r1', code: 'L-01', category: 'drive', item: 'PM-310', status: 'active', qty: '2', locked: false, tone: 'success' },
      { id: 'r2', code: 'L-02', category: 'cabin', item: 'GL-900', status: 'hold', qty: '4', locked: true, tone: 'warning' },
    ];

    const html = renderToStaticMarkup(createElement(LiteEditableGrid<DemoRow>, {
      'aria-label': 'Bill of materials',
      columns,
      rows,
      getRowId: row => row.id,
      onCellChange: () => undefined,
      editOn: 'click',
      enterBehavior: 'stay',
      getRowTone: row => row.tone,
      rowSelectorColumn: 'code',
      selectedRowId: 'r2',
      onSelectedRowChange: () => undefined,
    }));

    // E6 renderCell only called on read-only qty cell (r2), not editable (r1)
    expect(renderCalls).toEqual(['4']);
    expect(html).toContain('Ready');
    expect(html).toContain('Hold');
    expect(html).toContain('LOCKED:4');

    // E4 per-row option label resolution
    expect(html).toContain('Panoramic Cabin');

    // E10 lookup marker & icon on editable r1, hidden on locked r2
    expect(html).toContain('data-lookup="true"');
    expect(html).toContain('nidec-ui-lite-grid__lookup-icon');

    // E1 per-row lock: r1 has editable cells -> locked cells (code, status) show lock & data-has-lock;
    // r2 has all cells locked -> 0 lock icons in r2 (2 total locks on grid)
    expect(html.match(/nidec-ui-lite-grid__lock/g)).toHaveLength(2);
    expect(html.match(/data-has-lock="true"/g)).toHaveLength(2);

    // E7 & E11 row tones and row selection
    expect(html).toContain('data-tone="success"');
    expect(html).toContain('data-tone="warning"');
    expect(html).toContain('data-selected="true"');
    expect(html).toContain('aria-selected="true"');

    // Whole grid readOnly hides all locks
    const gridReadOnlyHtml = renderToStaticMarkup(createElement(LiteEditableGrid<DemoRow>, {
      'aria-label': 'Read-only grid',
      columns,
      rows,
      getRowId: row => row.id,
      onCellChange: () => undefined,
      readOnly: true,
    }));
    expect(gridReadOnlyHtml).toContain('data-readonly="true"');
    expect(gridReadOnlyHtml).not.toContain('nidec-ui-lite-grid__lock');
    expect(gridReadOnlyHtml).not.toContain('nidec-ui-lite-grid__lookup-icon');
  });

  it('E1/E3/E4/E5/E6: LiteRowEditGrid mirrors per-row lock, canEdit, getOptions, renderCell, and enterBehavior', () => {
    const columns: LiteEditableGridColumn<DemoRow>[] = [
      { key: 'code', header: 'Code', editor: 'none' },
      {
        key: 'category',
        header: 'Category',
        editor: 'select',
        canEdit: row => !row.locked,
        getOptions: row => (row.category === 'drive'
          ? [{ value: 'drive', text: 'Drive Unit' }]
          : [{ value: 'cabin', text: 'Cabin Frame' }]),
      },
      {
        key: 'status',
        header: 'Status',
        editor: 'none',
        renderCell: value => createElement(ActiveBadge, {
          active: value === 'active',
          activeLabel: 'active',
          inactiveLabel: 'hold',
        }),
      },
    ];
    const rows: DemoRow[] = [
      { id: 'r1', code: 'L-01', category: 'drive', item: 'PM-310', status: 'active', qty: '1', locked: false },
      { id: 'r2', code: 'L-02', category: 'cabin', item: 'GL-900', status: 'hold', qty: '2', locked: true },
    ];
    const html = renderToStaticMarkup(createElement(LiteRowEditGrid<DemoRow>, {
      'aria-label': 'Row grid',
      columns,
      rows,
      getRowId: row => row.id,
      onRowChange: () => undefined,
      enterBehavior: 'stay',
    }));
    expect(html).toContain('Drive Unit');
    expect(html).toContain('Cabin Frame');
    expect(html).toContain('active');
    expect(html).toContain('hold');
    expect(html.match(/nidec-ui-lite-grid__lock/g)).toHaveLength(2);
    expect(rule(':where([data-nidec-ui]) .nidec-ui-lite-grid__cell[aria-readonly="true"][data-has-lock="true"]')).toContain('padding-inline-end');
    expect(rule(':where([data-nidec-ui]) .nidec-ui-lite-grid[data-edit-mode="row"] .nidec-ui-lite-grid__cell[aria-readonly="true"][data-has-lock="true"]')).toContain('padding-inline-end');
  });

  it('E8: filterLiteGridOptions matches multi-word queries across text and description', () => {
    const options: readonly LiteEditableGridOption[] = [
      { value: 'm1', text: 'Gearless Machine G310', description: 'PM 400V 1.6 m/s VVVF' },
      { value: 'm2', text: 'Geared Machine W140', description: 'AC 380V 1.0 m/s' },
    ];
    expect(filterLiteGridOptions(options, 'gearless 400v').map(o => o.value)).toEqual(['m1']);
    expect(filterLiteGridOptions(options, 'g310 vvvf').map(o => o.value)).toEqual(['m1']);
    expect(filterLiteGridOptions(options, '380v geared').map(o => o.value)).toEqual(['m2']);
    expect(css).toMatch(/\.nidec-ui-lite-grid__option-description\s*\{[^}]*var\(--colorNeutralForeground3\)/);
  });

  it('E12: StatCard renders all tones with tabular numerals and governed styling', () => {
    const tones: StatCardTone[] = ['brand', 'info', 'success', 'warning', 'danger', 'neutral'];
    for (const tone of tones) {
      const html = renderToStaticMarkup(createElement(StatCard, {
        value: '42',
        label: `Metric ${tone}`,
        description: 'Last 30 days',
        tone,
      }));
      expect(html).toContain(`data-tone="${tone}"`);
      expect(html).toContain('nidec-ui-stat-card__value');
      expect(html).toContain('>42<');
      expect(html).toContain('Last 30 days');
    }
    expect(rule(':where([data-nidec-ui]) .nidec-ui-stat-card__value')).toContain('tabular-nums');
    expect(rule(':where([data-nidec-ui]) .nidec-ui-stat-card[data-tone="info"]::before')).toContain('var(--colorPaletteBlueBorderActive)');
  });
});
