import React from 'react';
import { Box, Button, Inline, Stack, Text } from '@forge/react';

export default function ActionBar({ issueKey, confirming, applying, onAskApply, onCancelApply, onConfirmApply }) {
  if (!issueKey) return null;

  if (!confirming) {
    return (
      <Inline space="space.100">
        <Button appearance="primary" onClick={onAskApply}>
          Apply recommended change
        </Button>
      </Inline>
    );
  }

  return (
    <Box padding="space.150" backgroundColor="elevation.surface.sunken">
      <Stack space="space.100">
        <Text>
          {`Confirm: this will apply the recommended change to ${issueKey}. Jira updates the issue and the app records an audit row.`}
        </Text>
        <Inline space="space.100">
          <Button appearance="primary" onClick={onConfirmApply} isDisabled={applying}>
            {applying ? 'Applying...' : 'Confirm apply'}
          </Button>
          <Button appearance="subtle" onClick={onCancelApply} isDisabled={applying}>
            Cancel
          </Button>
        </Inline>
      </Stack>
    </Box>
  );
}
