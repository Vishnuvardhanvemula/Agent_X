import React, { useCallback, useEffect, useRef, useState } from 'react';
import ForgeReconciler, { Box, SectionMessage, Stack, Text } from '@forge/react';
import { callTool } from './utils/client';
import { REFRESH_COOLDOWN_MS, formatDateTime, oldestStaleAsOf } from './utils/formatters';
import HeaderBar from './components/HeaderBar';
import InsightCard from './components/InsightCard';
import ItemList from './components/ItemList';
import ActionBar from './components/ActionBar';
import { EmptyView, ErrorView, LoadingView, NoticeBanner } from './components/StateViews';

const DEFAULT_ERROR =
  'You may not have access to this project, or Jira is temporarily busy. Try again in a few seconds.';

const App = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [applying, setApplying] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [context, setContext] = useState(null);
  const [insight, setInsight] = useState(null);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);

  const lastRefreshRef = useRef(0);

  const loadData = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    setError(null);

    try {
      const ctxRes = await callTool('get-context');
      if (!ctxRes || ctxRes.ok === false) {
        throw new Error(ctxRes?.error || 'Could not read the current Jira issue context.');
      }

      const ctx = ctxRes.data || {};
      if (!ctx.projectKey) {
        throw new Error('Could not find a project for this issue.');
      }

      const [summaryRes, itemRes] = await Promise.all([
        callTool('get-project-summary', { projectKey: ctx.projectKey }),
        ctx.issueKey
          ? callTool('get-item-insight', { issueKey: ctx.issueKey })
          : Promise.resolve(null),
      ]);

      const failed = [itemRes, summaryRes].find((res) => res && res.ok === false);
      if (failed) {
        throw new Error(failed.error || DEFAULT_ERROR);
      }

      setContext(ctx);
      setInsight(itemRes || null);
      setSummary(summaryRes || null);
      return true;
    } catch (err) {
      const message = err?.message || DEFAULT_ERROR;
      if (silent) {
        // Keep the data already on screen; only report that the reload failed.
        setNotice({
          appearance: 'error',
          title: 'Could not reload',
          body: `${message} Showing the previous result.`,
        });
      } else {
        setError(message);
      }
      return false;
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRefresh = async () => {
    if (!context || refreshing) return;

    const now = Date.now();
    if (now - lastRefreshRef.current < REFRESH_COOLDOWN_MS) {
      setNotice({
        appearance: 'information',
        title: 'Please wait',
        body: 'A refresh was just queued. Try again in a few seconds.',
      });
      return;
    }
    lastRefreshRef.current = now;

    setRefreshing(true);
    setNotice(null);

    try {
      const input = context.issueKey
        ? { projectKey: context.projectKey, issueKey: context.issueKey }
        : { projectKey: context.projectKey };
      const res = await callTool('refresh-insight', input);
      if (res?.ok === false) {
        throw new Error(res.error || 'Refresh could not be queued.');
      }

      setNotice({
        appearance: 'information',
        title: 'Refresh queued',
        body: 'Recalculating insights in the background. Reloading data...',
      });
      const reloaded = await loadData({ silent: true });
      if (reloaded) {
        setNotice({
          appearance: 'information',
          title: 'Refresh queued',
          body: 'Insights reloaded from the latest data.',
        });
      }
    } catch (err) {
      setNotice({
        appearance: 'error',
        title: 'Refresh failed',
        body: err?.message || 'Failed to refresh insights.',
      });
    } finally {
      setRefreshing(false);
    }
  };

  const handleAskApply = () => {
    setNotice(null);
    setConfirming(true);
  };

  const handleCancelApply = () => {
    setConfirming(false);
  };

  const handleConfirmApply = async () => {
    if (!context?.issueKey || applying) return;

    setApplying(true);
    setNotice(null);

    try {
      // Write action fields come from shared.md once the team picks the write action.
      const res = await callTool('apply-change', { issueKey: context.issueKey });
      if (res?.ok === false) {
        throw new Error(res.error || 'Could not apply the change.');
      }

      const changed = res?.data?.changed || [];
      const auditId = res?.data?.auditId;
      const parts = [res?.summary || 'Change applied and recorded in the audit log.'];
      if (changed.length > 0) parts.push(`Changed: ${changed.join(', ')}.`);
      if (auditId) parts.push(`Audit ID: ${auditId}.`);

      setNotice({ appearance: 'success', title: 'Change applied', body: parts.join(' ') });
      setConfirming(false);
      await loadData({ silent: true });
    } catch (err) {
      setNotice({
        appearance: 'error',
        title: 'Change not applied',
        body: err?.message || 'Could not apply the change.',
      });
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return <LoadingView />;
  }

  if (error) {
    return <ErrorView message={error} onRetry={() => loadData()} />;
  }

  const items = summary?.data?.top || [];
  const reasons = insight?.data?.reasons || [];
  const score = Number(insight?.data?.score) || 0;
  const isEmpty = items.length === 0 && reasons.length === 0 && score === 0;

  const isPartial = Boolean(insight?.partial || summary?.partial);
  const staleAsOf = oldestStaleAsOf([insight?.asOf, summary?.asOf]);

  return (
    <Box padding="space.200">
      <Stack space="space.200">
        <HeaderBar
          context={context}
          insight={insight}
          summary={summary}
          staleAsOf={staleAsOf}
          refreshing={refreshing}
          onRefresh={handleRefresh}
        />

        <NoticeBanner notice={notice} />

        {isPartial ? (
          <SectionMessage appearance="warning" title="Partial result shown">
            <Text>Some checks did not finish in time. This answer may be incomplete.</Text>
          </SectionMessage>
        ) : null}

        {staleAsOf && !isEmpty ? (
          <SectionMessage appearance="warning" title="Data is older than 24 hours">
            <Text>
              {`Showing results as of ${formatDateTime(staleAsOf)}. Click Refresh to recompute them.`}
            </Text>
          </SectionMessage>
        ) : null}

        {isEmpty ? (
          <EmptyView projectKey={context?.projectKey} busy={refreshing} onAnalyze={handleRefresh} />
        ) : (
          <>
            <InsightCard insight={insight} />
            <ItemList summary={summary} />
            <ActionBar
              issueKey={context?.issueKey}
              confirming={confirming}
              applying={applying}
              onAskApply={handleAskApply}
              onCancelApply={handleCancelApply}
              onConfirmApply={handleConfirmApply}
            />
          </>
        )}
      </Stack>
    </Box>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
