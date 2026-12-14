// shadcn Select composition backed by the UI SDK.
import React from 'react';
import { createRoot } from 'react-dom/client';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
} from '@ui-sdk/react/select';

export function mount(container, onChange) {
  const root = createRoot(container);
  let items = [];

  return function update(count, index) {
    if (items.length !== count) {
      items = Array.from({ length: count }, (_, position) => ({
        value: String(position),
        label: 'Block ' + (position + 1),
      }));
    }

    root.render(
      <Select items={items} value={String(index)} onValueChange={value => {
        if (value !== null) onChange(Number(value));
      }}>
        <SelectTrigger id="block" aria-labelledby="block-label">
          <SelectValue />
          <span className="block-chevron" aria-hidden="true" />
        </SelectTrigger>
        <SelectContent sideOffset={6} align="end" alignItemWithTrigger={false}>
          <SelectGroup>
            {items.map(item => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
                <SelectItemIndicator aria-hidden="true">✓</SelectItemIndicator>
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    );
  };
}
