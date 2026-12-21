import React from 'react';
import { Box, Button, Heading, Inline, Lozenge, Stack, Text } from '@forge/react';
import { formatAge, formatDateTime, truncate } from '../utils/formatters';

export default function HeaderBar({ context, insight, summary, staleAsOf, refreshing, onRefresh }) {
  const issueKey = context?.issueKey;
  const projectKey = context?.projectKey || 'project';
  const primary = insight || summary;
  const source = primary?.source;

  const stale = Boolean(staleAsOf);
  const shownAsOf = stale ? staleAsOf : primary?.asOf;
  const freshness = formatAge(shownAsOf);
  const freshnessAppearance = stale ? 'moved' : source === 'cache' ? 'inprogress' : 'success';
  const sourceText =
    source === 'cache' ? 'from cache' : source === 'live' ? 'computed live' : 'not computed yet';

  return (
    <Box>
      <Inline spread="space-between" alignBlock="center">
        <Stack space="space.050">
          <Inline space="space.100" alignBlock="center">
            <Heading as="h4">{issueKey ? truncate(issueKey, 20) : projectKey}</Heading>
            <Lozenge appearance={freshnessAppearance}>{freshness}</Lozenge>
          </Inline>
          <Text size="small">
            {`Project ${projectKey} · ${sourceText} · as of ${formatDateTime(shownAsOf)}`}
          </Text>
        </Stack>
        <Button onClick={onRefresh} isDisabled={refreshing}>
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </Button>
      </Inline>
    </Box>
  );
}
