import React from 'react';
import {
  Box,
  Button,
  EmptyState,
  Inline,
  SectionMessage,
  Spinner,
  Stack,
  Text,
} from '@forge/react';

export function LoadingView() {
  return (
    <Box padding="space.200">
      <Inline space="space.100" alignBlock="center">
        <Spinner size="medium" />
        <Text>Loading insights...</Text>
      </Inline>
    </Box>
  );
}

export function ErrorView({ message, onRetry }) {
  return (
    <Box padding="space.200">
      <Stack space="space.150">
        <SectionMessage appearance="error" title="Couldn't load insights">
          <Text>
            {message ||
              "You may not have access to this project, or Jira is temporarily busy. Try again in a few seconds."}
          </Text>
        </SectionMessage>
        <Inline>
          <Button onClick={onRetry}>Retry</Button>
        </Inline>
      </Stack>
    </Box>
  );
}

export function EmptyView({ projectKey, busy, onAnalyze }) {
  return (
    <Box padding="space.150">
      <EmptyState
        header="No insights yet"
        description={`First run takes a few seconds while we analyze project ${projectKey}. Check back in a moment or click Analyze project.`}
        primaryAction={
          <Button appearance="primary" onClick={onAnalyze} isDisabled={busy}>
            {busy ? 'Analyzing...' : 'Analyze project'}
          </Button>
        }
      />
    </Box>
  );
}

export function NoticeBanner({ notice }) {
  if (!notice) return null;
  return (
    <SectionMessage appearance={notice.appearance} title={notice.title}>
      <Text>{notice.body}</Text>
    </SectionMessage>
  );
}
