import React from 'react';
import { DynamicTable, Heading, Inline, Lozenge, Stack, Text } from '@forge/react';
import { MAX_ITEMS, levelLabel, levelToLozenge, scoreToLevel, truncate } from '../utils/formatters';

const tableHead = {
  cells: [
    { key: 'key', content: 'Key' },
    { key: 'title', content: 'Title' },
    { key: 'score', content: 'Score' },
    { key: 'risk', content: 'Risk' },
  ],
};

export default function ItemList({ summary }) {
  if (!summary || summary.ok === false || !summary.data) return null;

  const data = summary.data;
  const counts = data.counts || {};
  const allItems = Array.isArray(data.top) ? data.top : [];
  const items = allItems.slice(0, MAX_ITEMS);
  const hidden = allItems.length - items.length;

  const rows = items.map((item, index) => {
    const key = item.issueKey || `item-${index}`;
    const level = scoreToLevel(item.score);
    return {
      key,
      cells: [
        { key: `${key}-key`, content: <Text size="small">{truncate(key, 16)}</Text> },
        {
          key: `${key}-title`,
          content: <Text size="small">{truncate(item.title || 'Untitled item', 70)}</Text>,
        },
        { key: `${key}-score`, content: <Text size="small">{String(item.score ?? '–')}</Text> },
        {
          key: `${key}-risk`,
          content: <Lozenge appearance={levelToLozenge(level)}>{levelLabel(level)}</Lozenge>,
        },
      ],
    };
  });

  return (
    <Stack space="space.100">
      <Heading as="h5">Top ranked items (max {MAX_ITEMS})</Heading>

      <Inline space="space.100" alignBlock="center">
        <Text size="small">{`Total ${counts.total ?? allItems.length}`}</Text>
        <Lozenge appearance="removed">{`High ${counts.high ?? 0}`}</Lozenge>
        <Lozenge appearance="moved">{`Medium ${counts.medium ?? 0}`}</Lozenge>
        <Lozenge appearance="success">{`Low ${counts.low ?? 0}`}</Lozenge>
      </Inline>

      {items.length > 0 ? (
        <DynamicTable head={tableHead} rows={rows} />
      ) : (
        <Text size="small">No ranked project items yet. Click Refresh to compute them.</Text>
      )}

      {hidden > 0 ? (
        <Text size="small">{`Showing the top ${MAX_ITEMS} of ${allItems.length} items.`}</Text>
      ) : null}
    </Stack>
  );
}
