import { createElement } from 'react';
import type { ComponentPropsWithoutRef, KeyboardEvent, MouseEvent, ReactElement } from 'react';
import {
  Toolbar as FluentToolbar, ToolbarRadioButton as FluentToolbarRadioButton, ToolbarRadioGroup as FluentToolbarRadioGroup,
  makeStyles, mergeClasses, tokens,
} from '@fluentui/react-components';
import type { ToolbarProps as FluentToolbarProps } from '@fluentui/react-components';
import { withClass } from './with-class';

export type SegmentedControlOption = Readonly<{
  value: string;
  label: string;
  disabled?: boolean;
}>;

export type SegmentedControlProps = Omit<ComponentPropsWithoutRef<'div'>,
  'children' | 'onChange' | 'role'> & {
  'aria-label': string;
  options: readonly [SegmentedControlOption, SegmentedControlOption, ...SegmentedControlOption[]];
  /** The selected option's value, or null when no option is selected. */
  value: string | null;
  onValueChange: (event: MouseEvent | KeyboardEvent, value: string) => void;
  size?: 'small' | 'medium';
  disabled?: boolean;
};

const segmentedControlName = 'nidec-segmented-control';
const useSegmentedControlStyles = makeStyles({
  item: {
    '&[aria-checked="true"]': {
      backgroundColor: tokens.colorBrandBackground,
      color: tokens.colorNeutralForegroundOnBrand,
      fontWeight: tokens.fontWeightSemibold,
    },
    '&[aria-checked="true"]:hover': {
      backgroundColor: tokens.colorBrandBackgroundHover,
      color: tokens.colorNeutralForegroundOnBrand,
    },
    '&[aria-checked="true"]:active': {
      backgroundColor: tokens.colorBrandBackgroundPressed,
      color: tokens.colorNeutralForegroundOnBrand,
    },
  },
});

/** Controlled, mutually exclusive mode selection backed by Fluent toolbar radio behavior. */
export function SegmentedControl({
  'aria-label': ariaLabel,
  options,
  value,
  onValueChange,
  size = 'small',
  disabled = false,
  className,
  ...props
}: SegmentedControlProps): ReactElement<FluentToolbarProps> | null {
  const styles = useSegmentedControlStyles();
  const runtimeOptions = options as readonly SegmentedControlOption[];
  if (!ariaLabel.trim()) throw new Error('SegmentedControl requires a non-empty aria-label.');
  if (new Set(runtimeOptions.map(option => option.value)).size !== runtimeOptions.length) throw new Error('SegmentedControl option values must be unique.');
  if (runtimeOptions.some(option => !option.value.trim() || !option.label.trim())) throw new Error('SegmentedControl options require non-empty values and labels.');
  if (runtimeOptions.length === 0) {
    console.warn('SegmentedControl requires at least two options; received none.');
    return null;
  }
  const singleOption = runtimeOptions.length === 1;
  if (singleOption) {
    console.warn('SegmentedControl requires at least two options; rendering single option as disabled.');
  } else if (value !== null && !runtimeOptions.some(option => option.value === value)) {
    throw new Error('SegmentedControl value must match an option or be null.');
  }
  let checkedItems: string[];
  if (singleOption && value !== null && value !== runtimeOptions[0]!.value) {
    console.warn('SegmentedControl value does not match the sole option; rendering unchecked.');
    checkedItems = [];
  } else {
    checkedItems = value === null ? [] : [value];
  }

  return createElement(FluentToolbar, {
    ...props,
    'aria-label': ariaLabel,
    checkedValues: { [segmentedControlName]: checkedItems },
    className: withClass('nidec-ui-segmented-control', className),
    onCheckedValueChange: (event, data) => {
      const nextValue = data.checkedItems[0];
      if (data.name === segmentedControlName && nextValue !== undefined && nextValue !== value) {
        onValueChange(event, nextValue);
      }
    },
    size,
  }, createElement(FluentToolbarRadioGroup, {
    'aria-label': ariaLabel,
    className: 'nidec-ui-segmented-control__group',
  }, runtimeOptions.map(option => createElement(FluentToolbarRadioButton, {
    appearance: 'subtle',
    className: mergeClasses('nidec-ui-segmented-control__item', styles.item),
    ...((disabled || singleOption || option.disabled) ? { disabled: true } : {}),
    key: option.value,
    name: segmentedControlName,
    value: option.value,
  }, option.label))));
}
