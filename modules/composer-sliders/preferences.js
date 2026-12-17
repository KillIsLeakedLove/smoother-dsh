export function preferenceKey(provider, model) {
  return JSON.stringify([provider, model]);
}

function onNewSession(ctx, applyDefault) {
  ctx.on('agent/created', async ({ agent, source, signal }) => {
    try {
      if (source !== 'startup' || signal?.aborted) return;
      const { origin, isSeeded } = agent.session.header;
      if (origin === 'subagent' || isSeeded) return;
      await applyDefault(agent, signal);
    } catch {
      if (!signal?.aborted) ctx.logger.warn('Composer sliders: could not apply a saved preference.');
    }
  });
}

export function registerNewSessionDefaults(ctx, { effort, team }) {
  onNewSession(ctx, async (agent, signal) => {
    const current = agent.model.current();
    if (!current) return;
    const reasoningEffort = effort.get(preferenceKey(current.provider, current.model));
    if (reasoningEffort === undefined || current.reasoningEffort === reasoningEffort) return;
    const info = await ctx.llm.resolveModelInfo(current.provider, current.model, signal);
    if (signal?.aborted) return;
    const latest = agent.model.current();
    if (!latest || latest.provider !== current.provider || latest.model !== current.model
      || latest.reasoningEffort !== current.reasoningEffort) return;
    if (info.reasoning?.efforts.some(({ id }) => id === reasoningEffort)) {
      await agent.model.select({ ...latest, reasoningEffort });
    }
  });

  // Register after the native startup default so a remembered off can override it.
  ctx.inject(['agentTeams'], scope => {
    onNewSession(scope, async (agent, signal) => {
      const enabled = team.get('default');
      if (enabled === undefined) return;
      const teams = agent.ctx.get('agentTeams');
      if (teams && teams.isEnabled(agent) !== enabled) {
        await teams.setEnabled(agent, enabled, signal);
      }
    });
  });
}
