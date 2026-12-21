import React from 'react';
import { Box, Heading, Inline, Lozenge, Stack, Text } from '@forge/react';
import { MAX_REASONS, levelLabel, levelToLozenge, scoreToLevel, truncate } from '../utils/formatters';

export default function InsightCard({ insight }) {
  if (!insight || insight.ok === false || !insight.data) return null;

  const data = insight.data;
  const allReasons = Array.isArray(data.reasons) ? data.reasons : [];
  const reasons = allReasons.slice(0, MAX_REASONS);
  const hiddenReasons = allReasons.length - reasons.length;
  const level = data.level || scoreToLevel(data.score);
  const issueTitle = data.untrustedText?.title;

  return (
    <Box padding="space.150" backgroundColor="elevation.surface.sunken">
      <Stack space="space.100">
        <Inline space="space.100" alignBlock="center">
          <Heading as="h5">Current insight</Heading>
          <Lozenge appearance={levelToLozenge(level)}>
            {`${levelLabel(level)} · score ${data.score ?? '–'}`}
          </Lozenge>
        </Inline>

        <Text>{truncate(insight.summary || 'No summary available.', 240)}</Text>

        {issueTitle ? (
          <Text size="small">{`Issue title from Jira: "${truncate(issueTitle, 90)}"`}</Text>
        ) : null}

        {reasons.length > 0 ? (
          <Stack space="space.050">
            {reasons.map((reason, index) => (
              <Text key={`reason-${index}`} size="small">
                {`• ${truncate(reason, 120)}`}
              </Text>
            ))}
            {hiddenReasons > 0 ? (
              <Text size="small">{`+${hiddenReasons} more reasons`}</Text>
            ) : null}
          </Stack>
        ) : null}
      </Stack>
    </Box>
  );
}
