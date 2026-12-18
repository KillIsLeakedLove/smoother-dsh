import { createElement as h, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { RotateCcw } from 'lucide-react';
import { favoriteKey, hasFavorite, matchesQuery, resolveFavorites, toggleFavorite } from './model-favorites.js';
import { pressureThreshold } from './compaction-threshold.js';
const NS = 'local-composer-sliders';
const SLOT = 'conversation.input.model';
// The native model seat stays registered and owns its own child slots.
const LABEL = `${SLOT}.${NS}.label`;
const OPTIONS = `${SLOT}.${NS}.options`;
const messages = {
  en: {
    model: 'Model', models: 'Models', settings: 'Model settings', select: 'Select model',
    search: 'Search models', back: 'Back', none: 'No matching models', loading: 'Loading…', retry: 'Retry',
    context: 'Total context window', output: 'Max output tokens', threshold: 'Compaction ratio', tokens: '{count} tokens',
    contextHelp: 'The total window includes input and reserved output.',
    formulaRule: 'Threshold = floor(min(window × ratio, window − reserved output − headroom)).',
    formula: 'floor(min({window} × {ratio}, {window} − {output} − {headroom})) = {result}',
    nextHelp: 'Changing the compaction ratio does not change the ratio in this session.',
    gatedHelp: 'Another plugin turned native auto-compaction off, so this ratio is stored but not used; it applies once native compaction runs again.',
    estimate: 'Estimated compaction trigger', activeSession: 'Current session', nextSession: 'New sessions',
    afterResume: 'Once native compaction resumes',
    activeEstimate: 'The current configuration triggers compaction at around {amount} of total input.',
    autoOff: 'Auto-compaction is off', originalValue: 'Original value: {value}', restoreField: 'Restore original: {field}', exact: 'Custom value', unavailable: 'Unavailable',
    reasoning: 'Reasoning', default: 'Default', noReasoning: 'Not supported',
    acceleration: 'Acceleration tier',
    accelerationHelp: 'Injects the selected value into the service_tier request body parameter. It takes effect only when the upstream provider supports it.',
    decrease: 'Decrease by one step', increase: 'Increase by one step',
    favorites: 'Favorites', favorite: 'Add to favorites', unfavorite: 'Remove from favorites',
    team: 'Agent Teams', teamInfo: 'Coordinate multiple agents around a shared task board.',
    disableTitle: 'Disable Agent Teams?',
    disableText: 'Disabling Agent Teams stops shared task tools and team coordination in this conversation and may affect cache reuse.',
    cancel: 'Cancel', disable: 'Disable', failure: 'Change could not be completed: {message}',
    teamRememberFailure: 'Current session changed, but the new-session default could not be saved.',
    working: 'Saving…', account: 'DeepSeek Account', readFailure: 'Model budget unavailable: {message}',
  },
  zh: {
    model: '模型', models: '模型列表', settings: '模型设置', select: '选择模型',
    search: '搜索模型', back: '返回', none: '没有匹配的模型', loading: '加载中…', retry: '重试',
    context: '总上下文窗口', output: '最大输出 token', threshold: '压缩比例', tokens: '{count} 个 token',
    contextHelp: '总上下文窗口包含输入和预留输出。',
    formulaRule: '阈值 = 向下取整（min(总窗口 × 压缩比例, 总窗口 − 预留输出 − 安全余量)）。',
    formula: '⌊min({window} × {ratio}, {window} − {output} − {headroom})⌋ = {result}',
    nextHelp: '调整压缩比例不会改变当前会话正在使用的比例。',
    gatedHelp: '自动压缩当前已关闭；比例会被保存，待自动压缩重新启用后生效。',
    estimate: '预计压缩触发点', activeSession: '当前会话', nextSession: '新会话',
    afterResume: '自动压缩恢复后',
    activeEstimate: '当前配置在约 {amount} 总输入时触发压缩',
    autoOff: '已关闭自动压缩', originalValue: '原始值：{value}', restoreField: '恢复原始值：{field}', exact: '自定义值', unavailable: '不可用',
    reasoning: '推理等级', default: '默认', noReasoning: '不支持',
    acceleration: '加速档位',
    accelerationHelp: '将在请求体的 service_tier 参数中注入相应的值，该参数需要上游服务商支持才能生效。',
    decrease: '减少一档', increase: '增加一档',
    favorites: '收藏', favorite: '收藏', unfavorite: '取消收藏',
    team: '智能体团队协作', teamInfo: '使用共享任务板协调多个智能体的分工和进度。',
    disableTitle: '停用智能体团队协作？',
    disableText: '停用后，本对话将停止使用共享任务工具和团队协调指令，并可能影响缓存复用。',
    cancel: '取消', disable: '停用', failure: '更改未完成：{message}',
    teamRememberFailure: '当前会话已更改；未能保存新会话默认值。',
    working: '保存中', account: 'DeepSeek 账号', readFailure: '无法读取模型预算：{message}',
  },
};

const css = `
  .lcsl { min-width: 0; }
  .lcsl-trigger, .lcsl-panel button, .lcsl-dialog button { font: inherit; cursor: pointer; }
  .lcsl-trigger, .lcsl-panel button { border: 0; background: transparent; color: inherit; border-radius: 6px; }
  .lcsl-trigger { display: flex; align-items: center; gap: 5px; height: 28px; min-width: 0; max-width: 360px;
    padding: 0 6px 0 8px; color: var(--dsw-alias-label-secondary); font-size: 13px; }
  .lcsl-trigger-label, .lcsl-effort { display: var(--dsh-composer-model-text-display, block); min-width: 0;
    overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .lcsl-trigger-icon { display: var(--dsh-composer-model-icon-display, none); }
  .lcsl-effort { flex-shrink: 1000; color: var(--dsw-alias-label-caption); }
  .lcsl-icon { flex: none; }
  .lcsl-panel { box-sizing: border-box; position: fixed; z-index: 1100; display: flex; flex-direction: column;
    width: min(320px, calc(100vw - 24px));
    max-height: min(375px, var(--lcsl-space, calc(100dvh - 96px))); overflow: hidden; padding: 4px;
    font-size: 13px; line-height: 1.5; color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-2);
    border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; box-shadow: var(--dsw-elevation-prominent); }
  .lcsl-pane { display: flex; flex-direction: column; flex: 1; min-height: 0; }
  .lcsl-pane-head { flex: none; }
  .lcsl-scroll { flex: 1; min-height: 0; overflow: auto; }
  .lcsl-panel > .lcsl-status { flex: none; }
  .lcsl-row, .lcsl-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 34px; }
  .lcsl-panel .lcsl-row { width: 100%; padding: 5px 8px; text-align: start; }
  .lcsl-panel button:not(:disabled):hover, .lcsl-trigger:not(:disabled):hover { background: var(--dsw-alias-interactive-bg-hover); }
  .lcsl button:focus-visible, .lcsl-panel :is(button, input, .lcsl-budget-head, .lcsl-help-budget):focus-visible, .lcsl-dialog button:focus-visible {
    outline: 2px solid var(--dsw-alias-state-business-primary); outline-offset: -2px; }
  .lcsl-panel button:disabled, .lcsl-trigger:disabled { cursor: default; color: var(--dsw-alias-label-dimmed); }
  .lcsl-value { display: inline-flex; align-items: center; gap: 4px; min-width: 0; color: var(--dsw-alias-label-secondary); }
  .lcsl-model-name { display: inline-block; min-width: 0; max-width: 100%; overflow: hidden; text-overflow: ellipsis;
    white-space: nowrap; vertical-align: middle; }
  .lcsl-badge { border-radius: 4px; padding: 0 3px; font-size: 11px;
    background: var(--dsw-alias-bg-module-platform); color: var(--dsw-alias-label-secondary); }
  .lcsl-trigger > .lcsl-badge { flex: none; white-space: nowrap; padding: 0 5px; font-size: 12px; font-weight: 600;
    background: var(--dsw-alias-bg-overlay); color: var(--dsw-alias-label-primary); }
  .lcsl-section { padding: 5px 8px; border-top: 1px solid var(--dsw-alias-border-l1); }
  .lcsl-section .lcsl-head { min-height: 24px; }
  .lcsl-accel-head { position: relative; }
  .lcsl-subtle { color: var(--dsw-alias-label-secondary); font-size: 12px; overflow-wrap: anywhere; }
  .lcsl-range-stage { position: relative; --lcsl-thumb-size: 16px; --lcsl-track-size: 6px; }
  .lcsl-range { position: relative; box-sizing: border-box; display: block; width: 100%; height: 28px;
    margin: 0; border-radius: 6px; cursor: pointer; }
  .lcsl-range-steps { display: flex; align-items: center; gap: 0; height: 25px; overflow: hidden;
    border: 1px solid var(--dsw-alias-border-l1); border-radius: 9px; background: var(--dsw-alias-bg-module-platform); }
  .lcsl-range-steps > .lcsl-range { flex: 1; min-width: 0; height: 23px; padding: 0 8px; }
  .lcsl-range-step-button { flex: none; width: 38px; height: 23px; display: inline-grid; place-items: center;
    border-radius: 0 !important; background: transparent !important; }
  .lcsl-range-step-button:first-child { border-inline-end: 1px solid var(--dsw-alias-border-l1) !important; }
  .lcsl-range-step-button:last-child { border-inline-start: 1px solid var(--dsw-alias-border-l1) !important; }
  @media (forced-colors: none) {
    .lcsl-range-stage { --lcsl-fill: var(--dsw-alias-state-business-primary);
      --lcsl-rail: color-mix(in srgb, var(--dsw-alias-label-secondary) 45%, var(--dsw-alias-bg-layer-2)); }
    .lcsl-range-stage[data-unset] { --lcsl-fill: var(--dsw-alias-label-secondary); }
    .lcsl-range { appearance: none; border: 0; background: transparent;
      --lcsl-thumb-halo: var(--dsw-alias-bg-layer-2); }
    .lcsl-range:not(:disabled, [aria-disabled='true']):hover { --lcsl-thumb-halo: var(--dsw-alias-state-business-tertiary); }
    .lcsl-range::-webkit-slider-runnable-track { height: var(--lcsl-track-size);
      background: linear-gradient(to right, var(--lcsl-fill) 0, var(--lcsl-fill) var(--lcsl-progress), var(--lcsl-rail) var(--lcsl-progress), var(--lcsl-rail) 100%);
      border-radius: 3px; }
    .lcsl-range::-webkit-slider-thumb { appearance: none; box-sizing: border-box;
      width: var(--lcsl-thumb-size); height: var(--lcsl-thumb-size);
      margin-block-start: calc((var(--lcsl-track-size) - var(--lcsl-thumb-size)) / 2);
      border: 2px solid var(--lcsl-fill); border-radius: 50%; background: var(--dsw-alias-bg-layer-2);
      box-shadow: 0 0 0 2px var(--lcsl-thumb-halo); }
    .lcsl-range::-moz-range-track { height: var(--lcsl-track-size);
      background: linear-gradient(to right, var(--lcsl-fill) 0, var(--lcsl-fill) var(--lcsl-progress), var(--lcsl-rail) var(--lcsl-progress), var(--lcsl-rail) 100%);
      border-radius: 3px; }
    .lcsl-range::-moz-range-progress { background: transparent; }
    .lcsl-range::-moz-range-thumb { box-sizing: border-box; width: var(--lcsl-thumb-size); height: var(--lcsl-thumb-size);
      border: 2px solid var(--lcsl-fill); border-radius: 50%; background: var(--dsw-alias-bg-layer-2);
      box-shadow: 0 0 0 2px var(--lcsl-thumb-halo); }
  }
  .lcsl-range:disabled { cursor: default; }
  .lcsl-range[aria-disabled='true'], .lcsl-panel button[aria-disabled='true'] { cursor: progress; }
  .lcsl-range-meta { display: inline-flex; align-items: center; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }
  .lcsl-range-meta .lcsl-value { color: var(--dsw-alias-label-primary); font-size: 14px; font-weight: 650; }
  .lcsl-save-spinner { display: inline-block; flex: none; width: 14px; height: 14px; border: 2px solid currentColor;
    border-inline-end-color: transparent; border-radius: 50%; animation: lcsl-spin 700ms linear infinite; }
  .lcsl-budget-saving { flex: none; color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 400; }
  @keyframes lcsl-spin { to { transform: rotate(360deg); } }
  .lcsl-section[data-saving] { opacity: .5; transition: opacity 120ms ease; }
  .lcsl-budget-head { position: relative; flex-wrap: wrap; gap: 0 8px; margin-block-end: 3px; }
  .lcsl-restore-help { position: relative; display: inline-flex; }
  .lcsl-panel .lcsl-restore { display: inline-grid; place-items: center; padding: 0; width: 26px; min-height: 26px; }
  .lcsl-restore-help > .lcsl-help-text { inset-inline: auto 0; width: max-content;
    max-width: min(200px, calc(100vw - 60px)); padding: 4px 8px; font-size: 12px; }
  .lcsl-panel .lcsl-help-button { min-height: 24px; padding: 0 2px; text-align: start;
    text-decoration: underline; text-underline-offset: 3px; }
  .lcsl-panel .lcsl-next-note { color: var(--dsw-alias-label-secondary); font-size: 12px; }
  .lcsl-help-text { position: absolute; z-index: 1; inset-inline: 0; inset-block-start: 100%; padding: 8px;
    max-height: min(150px, var(--lcsl-space, 150px)); overflow: auto; overflow-wrap: anywhere;
    color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-2);
    border: 1px solid var(--dsw-alias-border-l1); border-radius: 6px; box-shadow: var(--dsw-elevation-prominent); }
  .lcsl-budget-head > .lcsl-range-meta { margin-inline-start: auto; }
  .lcsl-head > .lcsl-value { margin-inline-start: auto; }
  .lcsl-help-budget { box-sizing: border-box; padding: 10px;
    max-height: min(260px, max(72px, calc(var(--lcsl-space, 375px) - 64px))); }
  .lcsl-help-line { display: block; }
  .lcsl-help-title { font-weight: 650; }
  .lcsl-help-rule, .lcsl-help-formula { margin-block-start: 3px; color: var(--dsw-alias-label-secondary); }
  .lcsl-help-case { display: block; margin-block-start: 8px; padding-block-start: 8px; border-block-start: 1px solid var(--dsw-alias-border-l1); }
  .lcsl-help-formula { font-variant-numeric: tabular-nums; }
  .lcsl-value { font-variant-numeric: tabular-nums; }
  .lcsl-controls { display: flex; align-items: center; justify-content: space-between; gap: 4px; flex-wrap: wrap; }
  .lcsl-controls button, .lcsl-nav, .lcsl-dialog button { min-height: 26px; padding: 2px 8px; }
  .lcsl-effort-viewport { width: 100%; overflow-x: auto; overscroll-behavior-inline: contain; scrollbar-width: none;
    margin: 3px auto 0; }
  .lcsl-effort-viewport::-webkit-scrollbar { display: none; }
  .lcsl-effort-group { display: flex; justify-content: center; width: max-content; min-width: 100%; }
  .lcsl-effort-group button { flex: none; box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center;
    min-width: 61px; height: 27px; padding: 0 4px; border: 1px solid var(--dsw-alias-border-l1); text-align: center;
    background: var(--dsw-alias-bg-module-platform); font-weight: 600; }
  .lcsl-effort-group button + button { border-inline-start: 0; }
  .lcsl-effort-group button:first-child { border-radius: 7px 0 0 7px; }
  .lcsl-effort-group button:last-child { border-radius: 0 7px 7px 0; }
  .lcsl-effort-group button[aria-pressed='true'] { color: var(--dsw-alias-state-business-primary); background: var(--dsw-alias-state-business-tertiary); }
  .lcsl-search { box-sizing: border-box; width: calc(100% - 16px); min-height: 30px; margin: 4px 8px;
    padding: 4px 8px; font: inherit; color: inherit; background: var(--dsw-alias-bg-module-platform);
    border: 1px solid var(--dsw-alias-border-l1); border-radius: 6px; }
  .lcsl-provider, .lcsl-status { margin: 0; padding: 5px 8px; }
  .lcsl-provider { display: flex; align-items: center; gap: 8px; padding-inline-end: 0;
    color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 600; }
  .lcsl-provider::after { content: ''; flex: 1; height: 1px; background: var(--dsw-alias-border-l1); }
  .lcsl-error { color: var(--dsw-alias-state-error-primary); overflow-wrap: anywhere; }
  .lcsl-confirmed { color: var(--dsw-alias-state-business-primary); }
  .lcsl-row-tail { display: inline-flex; align-items: center; gap: 2px; flex: none; }
  .lcsl-fav-label { display: flex; align-items: center; gap: 6px; min-width: 0; }
  .lcsl-fav-label > .lcsl-model-name { min-width: 0; }
  .lcsl-fav-provider { flex: none; max-width: 45%; overflow: hidden; white-space: nowrap;
    color: var(--dsw-alias-label-caption); font-size: 11px; text-overflow: ellipsis; }
  .lcsl-star-hit { display: inline-flex; align-items: center; justify-content: center; flex: none;
    width: 26px; height: 26px; margin: -6px -4px -6px 0; border-radius: 6px; cursor: pointer; }
  .lcsl-panel button:disabled .lcsl-star-hit { cursor: default; }
  .lcsl-star { color: var(--dsw-alias-label-caption); transition: transform 120ms ease, color 120ms ease; }
  .lcsl-star-on { color: #ffd400; }
  .lcsl-star-hit:hover .lcsl-star { color: var(--dsw-alias-label-primary); transform: scale(1.12); }
  .lcsl-star-hit:hover .lcsl-star-on { color: #ffd400; filter: brightness(1.15); }
  .lcsl-switch { position: relative; flex: none; width: 30px; height: 18px; border-radius: 12px;
    background: var(--dsw-alias-bg-overlay); }
  .lcsl-switch::after { content: ''; position: absolute; top: 3px; left: 3px; width: 12px;
    height: 12px; border-radius: 50%; background: var(--dsw-alias-bg-base); }
  [aria-checked='true'] > .lcsl-switch { background: var(--dsw-alias-state-business-primary); }
  [aria-checked='true'] > .lcsl-switch::after { left: 15px; }
  .lcsl-dialog { box-sizing: border-box; max-width: min(380px, calc(100vw - 32px)); padding: 16px;
    color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-2);
    border: 1px solid var(--dsw-alias-border-l1); border-radius: 8px; font: inherit; }
  .lcsl-dialog::backdrop { background: var(--dsw-alias-bg-mask-1); }
  .lcsl-dialog h2 { font-size: 16px; margin: 0; }
  .lcsl-dialog .lcsl-controls { justify-content: flex-end; }
  .lcsl-dialog button { border: 1px solid var(--dsw-alias-border-l1); border-radius: 6px; color: inherit;
    background: var(--dsw-alias-bg-module-platform); }
  @media (pointer: coarse) {
    .lcsl-panel .lcsl-row { min-height: 44px; }
    .lcsl-range-steps { min-height: 31px; height: 31px; }
    .lcsl-range-steps > .lcsl-range, .lcsl-range-step-button { min-height: 29px; height: 29px; }
    .lcsl-search { font-size: 16px; }
    .lcsl-star-hit { width: 32px; height: 32px; }
  }
`;

async function request(identity, action, values = {}, signal) {
  const response = await fetch('/api/local-composer-sliders', {
    method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...identity, action, ...values }), signal,
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || result === null) throw new Error(result?.error ?? `HTTP ${response.status}`);
  return result;
}

function icon(path, size = 14) {
  return h('svg', { className: 'lcsl-icon', width: size, height: size, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': true },
    h('path', { d: path, stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' }));
}
const down = 'm4 6 4 4 4-4';
const right = 'm6 4 4 4-4 4';
const back = 'm10 4-4 4 4 4';
const check = 'm3 8 3 3 7-7';
const starPath = 'M8 1.7 9.59 6.02 14.18 6.19 10.57 9.03 11.82 13.46 8 10.9 4.18 13.46 5.43 9.03 1.82 6.19 6.41 6.02z';
function favoriteStar(filled) {
  return h('svg', {
    className: `lcsl-star${filled ? ' lcsl-star-on' : ''}`, width: 16, height: 16, viewBox: '0 0 16 16',
    fill: filled ? 'currentColor' : 'none', 'aria-hidden': true,
  }, h('path', { d: starPath, stroke: 'currentColor', strokeWidth: 1.4, strokeLinejoin: 'round' }));
}
const providerRank = id => id === 'deepseek-account' ? 0 : id === 'deepseek-official' ? 1 : 2;
const sameRoute = (current, provider, model) => current != null && current.provider === provider && current.model === model;

function RangeControl({ id, label, choices, value, anchor = choices.indexOf(value), describe, display = describe, stepLabels,
  disabled, busy, status, hideHeading, labelledBy, describedBy, proposed = value, onPreview, onCommit }) {
  const input = useRef(null);
  const commit = useRef(null);
  const [preview, setPreview] = useState(null);
  const previewAt = index => {
    setPreview(index);
    onPreview?.(index === null ? null : choices[index]);
  };
  commit.current = index => {
    if (!busy && !disabled) onCommit(choices[index]);
    previewAt(null);
  };
  useLayoutEffect(() => setPreview(null), [value, anchor, choices.length, busy]);
  useLayoutEffect(() => {
    const node = input.current;
    const settle = () => commit.current(node.valueAsNumber);
    // React's range onChange is continuous. The native change event commits the gesture.
    node.addEventListener('change', settle);
    return () => node.removeEventListener('change', settle);
  }, []);
  const showingPreview = !busy && preview !== null && preview < choices.length;
  const shown = showingPreview ? choices[preview] : proposed;
  const index = showingPreview ? preview : proposed === value ? anchor : choices.indexOf(proposed);
  const progress = choices.length > 1 ? `${Math.max(0, index) / (choices.length - 1) * 100}%` : '0%';
  return h('div', null,
    !hideHeading && h('div', { className: 'lcsl-head' }, h('label', { htmlFor: id }, label),
      h('span', { className: 'lcsl-range-meta' },
        status,
        h('span', { className: 'lcsl-value', title: describe(shown) }, display(shown)))),
    h('div', { className: 'lcsl-range-stage', 'data-unset': !showingPreview && !choices.includes(value) ? '' : undefined },
      h('div', { className: 'lcsl-range-steps' },
      h('button', { type: 'button', className: 'lcsl-range-step-button', 'aria-label': stepLabels.decrease,
        disabled: disabled || busy || index <= 0, onClick: () => commit.current(index - 1) }, '−'),
      h('input', {
        ref: input, id, className: 'lcsl-range', type: 'range', min: 0, max: choices.length - 1, step: 1,
        style: { '--lcsl-progress': progress },
        value: index, disabled, 'aria-disabled': busy || undefined, 'aria-valuetext': describe(shown),
        'aria-labelledby': labelledBy, 'aria-describedby': describedBy,
        onPointerDown: event => { if (busy) event.preventDefault(); },
        onPointerCancel: onPreview ? () => previewAt(null) : undefined,
        onKeyDown: event => {
          if (busy && /^(Arrow|Home$|End$|Page)/.test(event.key)) event.preventDefault();
        },
        onChange: event => { if (!busy) previewAt(event.currentTarget.valueAsNumber); },
      }),
      h('button', { type: 'button', className: 'lcsl-range-step-button', 'aria-label': stepLabels.increase,
        disabled: disabled || busy || index >= choices.length - 1, onClick: () => commit.current(index + 1) }, '+'))));
}

function NumericRangeControl({ id, minimum, maximum, value, proposed, step, describe, stepLabels, disabled, busy, labelledBy, describedBy, onPreview, onCommit }) {
  const input = useRef(null);
  const preview = useRef(null);
  const shown = preview.current ?? proposed;
  const snapped = Math.min(maximum, Math.max(minimum, minimum + Math.round((shown - minimum) / step) * step));
  const progress = maximum > minimum ? `${(snapped - minimum) / (maximum - minimum) * 100}%` : '100%';
  const commit = next => {
    if (!busy && !disabled) onCommit(Math.min(maximum, Math.max(minimum, next)));
    preview.current = null;
    onPreview(null);
  };
  useLayoutEffect(() => {
    preview.current = null;
  }, [value, proposed, busy]);
  useLayoutEffect(() => {
    const node = input.current;
    const settle = () => commit(node.valueAsNumber);
    node.addEventListener('change', settle);
    return () => node.removeEventListener('change', settle);
  }, []);
  return h('div', { className: 'lcsl-range-stage' },
    h('div', { className: 'lcsl-range-steps' },
      h('button', { type: 'button', className: 'lcsl-range-step-button', 'aria-label': stepLabels.decrease,
        disabled: disabled || busy || snapped <= minimum, onClick: () => commit(snapped - step) }, '−'),
      h('input', { ref: input, id, className: 'lcsl-range', type: 'range', min: minimum, max: maximum, step,
        style: { '--lcsl-progress': progress },
        value: snapped, disabled, 'aria-disabled': busy || undefined, 'aria-valuetext': describe(shown),
        'aria-labelledby': labelledBy, 'aria-describedby': describedBy,
        onPointerDown: event => { if (busy) event.preventDefault(); },
        onPointerCancel: onPreview ? () => { preview.current = null; onPreview(null); } : undefined,
        onKeyDown: event => { if (busy && /^(Arrow|Home$|End$|Page)/.test(event.key)) event.preventDefault(); },
        onChange: event => {
          if (busy) return;
          preview.current = event.currentTarget.valueAsNumber;
          onPreview(preview.current);
        },
      }),
      h('button', { type: 'button', className: 'lcsl-range-step-button', 'aria-label': stepLabels.increase,
        disabled: disabled || busy || snapped >= maximum, onClick: () => commit(snapped + step) }, '+')));
}

function BudgetHelp({ id, label, text, note, help, setHelp, restore }) {
  const trigger = useRef(null);
  const wrapper = useRef(null);
  const open = help === id;
  const timer = useRef(null);
  const close = () => setHelp(current => current === id ? null : current);
  const show = () => { clearTimeout(timer.current); setHelp(id); };
  useEffect(() => () => clearTimeout(timer.current), []);
  const rich = !note && !restore;
  return h('span', { ref: wrapper, className: restore ? 'lcsl-budget-help lcsl-restore-help' : 'lcsl-budget-help',
    onPointerEnter: event => { if (event.pointerType !== 'touch') show(); },
    onPointerLeave: () => { if (!wrapper.current?.contains(document.activeElement)) timer.current = setTimeout(close, 200); },
    onBlur: event => { if (!event.currentTarget.contains(event.relatedTarget)) close(); },
  }, h('button', { ref: trigger, id, type: 'button',
    ...(restore ? {
      className: 'lcsl-restore', 'aria-label': label, 'aria-describedby': `${id}-help`,
      disabled: restore.locked, 'aria-disabled': restore.busy || undefined,
      onClick: () => { if (!restore.busy) { close(); restore.commit(); } },
    } : {
      className: `lcsl-help-button${note ? ' lcsl-next-note' : ''}`,
      'aria-controls': `${id}-help`, 'aria-expanded': open, 'aria-details': open && rich ? `${id}-help` : undefined,
      onClick: show,
    }),
    onFocus: show,
  }, restore ? h(RotateCcw, { size: 15, 'aria-hidden': true }) : label),
  h('span', { id: `${id}-help`, className: `lcsl-help-text${rich ? ' lcsl-help-budget' : ''}`,
    role: 'tooltip', hidden: !open, tabIndex: rich && open ? 0 : undefined,
    onKeyDown: event => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      trigger.current?.focus({ preventScroll: true });
      close();
    },
  }, text));
}

function BudgetField({ id, label, helpLabel, note, current, shown, stops, sliderMin, sliderMax, step, stepLabels, savingLabel, disabled, busy, saving,
  unavailable, display, describe, renderRestore, onPreview, onCommit }) {
  const head = useRef(null);
  const refocus = useRef(false);
  const helpId = helpLabel?.props?.id;
  // Give custom values a real stop so an unchanged gesture cannot select another value.
  const choices = sliderMin === null ? current === null ? [] : [...new Set([...stops, current])].sort((a, b) => a - b) : [];
  const hasRange = sliderMin !== null ? sliderMax >= sliderMin : choices.length > 1;
  useLayoutEffect(() => {
    if (!hasRange && refocus.current && document.activeElement === document.body) head.current?.focus({ preventScroll: true });
    if (!busy) refocus.current = false;
  }, [hasRange, busy]);
  return h('div', { className: 'lcsl-section', 'data-saving': saving || undefined },
    h('div', { ref: head, className: 'lcsl-head lcsl-budget-head', tabIndex: -1 },
      helpLabel ?? (hasRange ? h('label', { htmlFor: id }, label) : h('span', null, label)),
      saving && h('span', { className: 'lcsl-budget-saving', role: 'status' }, savingLabel), note,
      h('span', { className: 'lcsl-range-meta' },
        renderRestore?.(() => { head.current.focus({ preventScroll: true }); onCommit(null); }),
        h('span', { className: 'lcsl-value', title: shown === null ? undefined : describe(shown) },
          shown === null ? unavailable : display(shown)),
        saving && h('span', { className: 'lcsl-save-spinner', role: 'status', 'aria-label': savingLabel }))),
    sliderMin !== null && hasRange && h(NumericRangeControl, {
      id, minimum: sliderMin, maximum: sliderMax, value: current, proposed: shown, step, describe, stepLabels, disabled, busy,
      labelledBy: helpId, describedBy: helpId ? `${helpId}-help` : undefined,
      onPreview: value => onPreview(value), onCommit: value => {
        refocus.current = document.activeElement?.id === id;
        onCommit(value);
      },
    }),
    sliderMin === null && hasRange && h(RangeControl, {
      id, choices, value: current, proposed: shown, hideHeading: true, describe, stepLabels, disabled, busy, onPreview,
      labelledBy: helpId, describedBy: helpId ? `${helpId}-help` : undefined,
      onCommit: value => {
        if (value !== shown && choices.includes(value)) {
          refocus.current = document.activeElement?.id === id;
          onCommit(value);
        }
      },
    }));
}

function BudgetControls({ id, t, data, status, pending, locked, busy, help, setHelp, onCommit }) {
  const [preview, setPreview] = useState(null);
  const { context, output, compaction } = data ?? {};
  const changedEntry = field => preview?.field === field ? preview
    : status === 'saving' ? pending?.[field] : null;
  const proposed = (field, current) => changedEntry(field)?.value ?? current ?? null;
  const window = proposed('context', context?.current);
  const maxTokens = proposed('output', output?.current);
  const ratio = proposed('threshold', compaction?.next?.ratio);
  const ratioDisplay = ratio ?? compaction?.active?.ratio ?? null;
  const number = new Intl.NumberFormat();
  const percent = new Intl.NumberFormat(undefined, { style: 'percent', maximumFractionDigits: 2 });
  const tokens = count => t('tokens', { count: number.format(count) });
  const displayTokens = count => count % 1000000 === 0 ? `${count / 1000000}M`
    : count % 1000 === 0 ? `${count / 1000}K` : number.format(count);
  const unavailable = t(status === 'loading' ? 'loading' : 'unavailable');
  const hint = (id, label, text, note) => h(BudgetHelp, { id, label: t(label), text, note, help, setHelp });
  const field = (name, state, shown, display, describe, helpLabel, note) => h(BudgetField, {
    id: `${id}-${name}`, label: t(name), helpLabel, note, current: state?.current ?? null, shown,
    stops: state?.stops ?? [], sliderMin: state?.sliderMin ?? null, sliderMax: state?.sliderMax ?? null, step: 1000,
    stepLabels: { decrease: t('decrease'), increase: t('increase') }, savingLabel: t('working'), disabled: locked || !state?.canEdit,
    saving: status === 'saving' && pending?.[name] !== undefined, busy, unavailable, display, describe: value => state?.sliderMin === null && state?.stops.length && !state.stops.includes(value)
      ? `${describe(value)}. ${t('exact')}` : describe(value),
    renderRestore: state?.canRestore ? commit => h(BudgetHelp, {
      id: `${id}-${name}-restore`, label: t('restoreField', { field: t(name) }),
      text: t('originalValue', { value: describe(state.max) }), help, setHelp, restore: { locked, busy, commit },
    }) : undefined,
    onPreview: value => setPreview(value === null ? null : { field: name, value }),
    onCommit: value => { setPreview(null); onCommit(name, value); },
  });
  const active = compaction?.active;
  const next = compaction?.next && { ...compaction.next, ratio };
  const futureOutput = maxTokens ?? (output?.current === null && context?.current != null ? 0 : null);
  const effectiveOutput = output?.hasSessionOverride ? output.effective
    : changedEntry('output')?.value !== undefined && changedEntry('output').value !== null ? futureOutput
    : output?.effective === undefined ? futureOutput : output.effective;
  const gated = active?.auto === false;
  const currentThreshold = pressureThreshold(window, effectiveOutput, active);
  const nextThreshold = pressureThreshold(window, futureOutput, next);
  const showNext = next && (Boolean(changedEntry('threshold')) || active?.ratio !== next.ratio
    || active?.auto !== next.auto || currentThreshold !== nextThreshold);
  const summary = (label, policy, reservation, threshold) => h('span', { className: 'lcsl-help-case' },
    h('strong', { className: 'lcsl-help-line' }, t(label)),
    threshold !== null
      ? h('span', { className: 'lcsl-help-line lcsl-help-formula' }, t('formula', {
        window: number.format(window), ratio: percent.format(policy.ratio), output: number.format(reservation),
        headroom: number.format(policy.headroom), result: tokens(threshold),
      }))
      : h('span', { className: 'lcsl-help-line' }, policy?.auto === false ? t('autoOff') : unavailable),
    label === 'activeSession' && threshold !== null && h('span', { className: 'lcsl-help-line lcsl-help-title' },
      t('activeEstimate', { amount: threshold >= 1000 ? `${Math.round(threshold / 1000)}K` : number.format(threshold) })));
  const contextHelp = h('span', null,
    h('strong', { className: 'lcsl-help-line lcsl-help-title' }, t('estimate')),
    h('span', { className: 'lcsl-help-line' }, t('contextHelp')),
    h('span', { className: 'lcsl-help-line lcsl-help-rule' }, t('formulaRule')),
    summary('activeSession', active, effectiveOutput, currentThreshold),
    showNext && summary(gated ? 'afterResume' : 'nextSession', next, futureOutput, nextThreshold));

  return h('div', null,
    field('context', context, window, displayTokens, tokens, hint(`${id}-context-label`, 'context', contextHelp)),
    field('output', output, maxTokens, displayTokens, tokens),
    field('threshold', { current: compaction?.next?.ratio, stops: compaction?.choices ?? [], canEdit: true },
      ratioDisplay, percent.format, percent.format,
      hint(`${id}-threshold-note`, 'threshold', t(gated ? 'gatedHelp' : 'nextHelp'))),
    );
}

function ReasoningControl({ id, t, reasoning, effective, locked, busy, saving, onCommit }) {
  const viewport = useRef(null);
  const levels = reasoning?.efforts ?? [];
  const supportsDefault = reasoning != null && reasoning.defaultEffort === undefined;
  const values = [...supportsDefault ? [undefined] : [], ...levels.map(level => level.id)];
  const describe = value => value === undefined ? t('default') : levels.find(level => level.id === value)?.name ?? value;
  useLayoutEffect(() => {
    const container = viewport.current;
    const selected = container?.querySelector('[aria-pressed="true"]');
    if (!container || !selected) return;
    const viewportRect = container.getBoundingClientRect();
    const selectedRect = selected.getBoundingClientRect();
    container.scrollTo({
      left: container.scrollLeft + selectedRect.left - viewportRect.left
        - (container.clientWidth - selectedRect.width) / 2, behavior: 'smooth',
    });
  }, [effective, reasoning?.efforts]);
  return h('div', { className: 'lcsl-section' },
    h('div', null,
      h('div', { className: 'lcsl-head' }, h('span', null, t('reasoning')),
        saving && h('span', { className: 'lcsl-budget-saving', role: 'status' }, t('working')),
        h('span', { className: 'lcsl-value' }, reasoning ? describe(effective) : t('noReasoning')),
        saving && h('span', { className: 'lcsl-save-spinner', role: 'status', 'aria-label': t('working') })),
      h('div', { ref: viewport, className: 'lcsl-effort-viewport' },
      h('div', { className: 'lcsl-effort-group', role: 'group', 'aria-label': t('reasoning') }, values.map(value => h('button', {
        key: value ?? '', type: 'button', disabled: locked || busy || values.length === 0, 'aria-pressed': value === effective,
        onClick: () => { if (value !== effective) onCommit(value); },
      }, describe(value)))))));
}

function AccelerationControl({ id, t, acceleration, locked, busy, saving, help, setHelp, onCommit }) {
  const choices = [null, 'fast', 'ultrafast'];
  const describe = value => value === null ? t('default') : value;
  return h('div', { className: 'lcsl-section' },
    h('div', null,
      h('div', { className: 'lcsl-head lcsl-accel-head' },
        h(BudgetHelp, { id: `${id}-label`, label: t('acceleration'), text: t('accelerationHelp'), help, setHelp }),
        saving && h('span', { className: 'lcsl-budget-saving', role: 'status' }, t('working')),
        h('span', { className: 'lcsl-value' }, describe(acceleration)),
        saving && h('span', { className: 'lcsl-save-spinner', role: 'status', 'aria-label': t('working') })),
      h('div', { className: 'lcsl-effort-viewport' },
        h('div', { className: 'lcsl-effort-group', role: 'group', 'aria-label': t('acceleration') },
          choices.map(value => h('button', {
            key: value ?? 'default', type: 'button', disabled: locked || busy, 'aria-pressed': value === acceleration,
            onClick: () => { if (value !== acceleration) onCommit(value); },
          }, describe(value)))))));
}

function Picker({ available, directory, locked, modelAccess, renderSlot, resolveText, sessionId, t }) {
  const id = useId();
  const root = useRef(null);
  const trigger = useRef(null);
  const panel = useRef(null);
  const modelRow = useRef(null);
  const search = useRef(null);
  const backButton = useRef(null);
  const operation = useRef(null);
  const writingBudget = useRef(null);
  const budgetPending = useRef(null);
  const [pane, setPane] = useState(null);
  const [help, setHelp] = useState(null);
  const [query, setQuery] = useState('');
  const [busyTask, setBusyTask] = useState(null);
  const busy = busyTask !== null;
  const [error, setError] = useState(null);
  const [read, setRead] = useState({});
  const [reload, setReload] = useState(0);
  const [favorites, setFavorites] = useState([]);
  const favoritesRef = useRef(null);
  const favoritesVersion = useRef(0);
  const favoriteWrites = useRef(Promise.resolve());
  const subscribe = useMemo(() => fn => directory.store.subscribe(fn), [directory]);
  const snapshot = useMemo(() => () => directory.store.getSnapshot(), [directory]);
  const state = useSyncExternalStore(subscribe, snapshot);
  const groups = useMemo(() => [...state.groups].sort((a, b) => providerRank(a.id) - providerRank(b.id)), [state.groups]);
  const current = state.current;
  const provider = groups.find(group => group.id === current?.provider);
  const model = provider?.models.find(item => item.id === current?.model);
  const reasoning = model?.reasoning;
  const effective = current?.reasoningEffort ?? reasoning?.defaultEffort;
  const effortLabel = effective === undefined ? (reasoning ? t('default') : state.retainedEffort)
    : reasoning?.efforts.find(level => level.id === effective)?.name ?? effective;
  const route = JSON.stringify([sessionId, current?.provider, current?.model]);
  const open = pane !== null;
  const mutationBusy = busy || state.pending !== null;
  const controlsLocked = locked || !modelAccess;
  const blocked = controlsLocked || mutationBusy;
  const data = read.route === route ? read.data : null;
  const readStatus = read.route === route ? read.status : model ? 'loading' : 'unavailable';
  const identity = modelId => ({ sessionId, provider: modelId.provider, model: modelId.model });
  const failure = error => t('failure', { message: error?.message ?? String(error) });
  const dismiss = () => { setHelp(null); setPane(null); trigger.current?.focus(); };
  const load = () => { void directory.load().catch(() => { /* The directory store shows catalog errors. */ }); };

  useEffect(() => () => {
    operation.current?.abort();
    clearTimeout(budgetPending.current?.timer);
    budgetPending.current = null;
  }, []);
  useEffect(() => {
    if (budgetPending.current && budgetPending.current.route !== route) {
      clearTimeout(budgetPending.current.timer);
      budgetPending.current = null;
    }
  }, [route]);
  useEffect(() => {
    if (!open || !modelAccess || !current || writingBudget.current === route || budgetPending.current?.route === route) return;
    const controller = new AbortController();
    setRead({ route, status: 'loading' });
    request({ sessionId, provider: current.provider, model: current.model }, 'read', {}, controller.signal).then(
      result => { if (!controller.signal.aborted) setRead({ route, status: 'ready', data: result }); },
      error => { if (!controller.signal.aborted) setRead({ route, status: 'error', error: error.message }); },
    );
    return () => controller.abort();
  }, [open, modelAccess, route, reload]);

  useEffect(() => {
    if (!open || favoritesRef.current !== null) return;
    const controller = new AbortController();
    request({}, 'favorites', {}, controller.signal).then(
      result => {
        if (controller.signal.aborted) return;
        favoritesRef.current = result.favorites;
        setFavorites(result.favorites);
      },
      error => { if (!controller.signal.aborted) console.warn(`Composer sliders: favorites could not be read: ${error.message}`); },
    );
    return () => controller.abort();
  }, [open]);

  useLayoutEffect(() => {
    if (!open) return;
    const position = () => {
      if (!panel.current || !trigger.current) return;
      const rect = trigger.current.getBoundingClientRect();
      const width = document.documentElement.clientWidth;
      const height = document.documentElement.clientHeight;
      const cardWidth = panel.current.offsetWidth;
      const above = rect.top - 18;
      const below = height - rect.bottom - 18;
      const placeAbove = above >= Math.min(375, below);
      panel.current.style.left = `${Math.max(12, Math.min(width - cardWidth - 12, rect.right - cardWidth))}px`;
      panel.current.style.top = placeAbove ? '' : `${rect.bottom + 6}px`;
      panel.current.style.bottom = placeAbove ? `${height - rect.top + 6}px` : '';
      panel.current.style.setProperty('--lcsl-space', `${Math.max(80, placeAbove ? above : below)}px`);
    };
    position();
    const outside = event => {
      if (!root.current?.contains(event.target) && !panel.current?.contains(event.target)) {
        setHelp(null);
        setPane(null);
      }
    };
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [open]);
  useLayoutEffect(() => {
    if (pane === 'root') modelRow.current?.focus();
    if (pane === 'models') (window.matchMedia('(pointer: coarse)').matches ? backButton.current : search.current ?? backButton.current)?.focus();
  }, [pane]);

  const run = async (action, task) => {
    if (blocked || operation.current !== null) return;
    const controller = new AbortController();
    operation.current = controller;
    setBusyTask(task);
    setError(null);
    try { await action(controller.signal); }
    catch (error) { if (!controller.signal.aborted) setError(failure(error)); }
    finally {
      operation.current = null;
      if (!controller.signal.aborted) setBusyTask(null);
    }
  };
  const select = async selection => {
    const result = await directory.select(selection);
    if (!result.ok) throw new Error(result.error.message);
  };
  const chooseModel = (group, option) => {
    if (blocked) return;
    if (sameRoute(current, group.id, option.id)) { dismiss(); return; }
    const openedPane = backButton.current;
    const target = { provider: group.id, model: option.id };
    void run(async signal => {
      const saved = await request(identity(target), 'read', {}, signal).catch(() => null);
      const latest = snapshot().current;
      if (signal.aborted || (latest !== current && !sameRoute(latest, current?.provider, current?.model))) return;
      const options = snapshot().groups.find(item => item.id === group.id)?.models.find(item => item.id === option.id)?.reasoning;
      const effort = options?.efforts.some(level => level.id === saved?.effort) ? saved.effort : options?.defaultEffort;
      await select({ ...target, ...(effort === undefined ? {} : { reasoningEffort: effort }) });
      if (!signal.aborted && backButton.current === openedPane) dismiss();
    }, 'model');
  };
  const toggleFavoriteEntry = (group, option) => {
    const list = favoritesRef.current;
    if (controlsLocked || list === null) return;
    const next = toggleFavorite(list, group.id, option.id);
    const version = ++favoritesVersion.current;
    favoritesRef.current = next;
    setFavorites(next);
    const save = favoriteWrites.current.then(() => request({}, 'rememberFavorites', { favorites: next }));
    favoriteWrites.current = save.catch(() => {});
    save.catch(() => {
      console.warn('Composer sliders: favorites could not be saved.');
      if (favoritesVersion.current !== version) return;
      void request({}, 'favorites', {}).then(
        result => { if (favoritesVersion.current !== version) return;
          favoritesRef.current = result.favorites; setFavorites(result.favorites); },
        () => { if (favoritesVersion.current !== version) return;
          favoritesRef.current = list; setFavorites(list); },
      );
    });
  };
  const chooseEffort = effort => {
    if (!current) return;
    void run(async signal => {
      const selection = { provider: current.provider, model: current.model };
      await select({ ...selection, ...(effort === undefined ? {} : { reasoningEffort: effort }) });
      await request(identity(selection), 'rememberEffort', { effort: effort ?? null }, signal);
    }, 'effort');
  };
  const chooseAcceleration = acceleration => {
    if (!current) return;
    void run(async signal => {
      const selection = { provider: current.provider, model: current.model };
      const result = await request(identity(selection), 'acceleration', { tier: acceleration }, signal);
      if (!signal.aborted) {
        setRead(previous => previous.route === route
          ? { ...previous, status: 'ready', data: { ...previous.data, acceleration: result.acceleration } } : previous);
      }
    }, 'acceleration');
  };
  const chooseBudget = (field, value) => {
    const queued = budgetPending.current;
    const pendingField = queued?.route === route ? queued.entries[field] : undefined;
    const expected = pendingField?.expected ?? (field === 'threshold' ? data?.compaction?.next?.ratio : data?.[field]?.current);
    if (!current || expected == null || (readStatus !== 'ready' && !(readStatus === 'saving' && queued?.route === route))) return;
    const payload = field === 'context' ? { window: value }
      : field === 'output' ? { maxTokens: value }
      : { ratio: value, expectedRatio: expected };
    clearTimeout(queued?.timer);
    const entries = { ...(queued?.route === route ? queued.entries : {}), [field]: { value, expected, payload } };
    const next = { route, entries, timer: null };
    const flush = () => {
      if (budgetPending.current !== next) return;
      if (blocked || operation.current !== null) { next.timer = setTimeout(flush, 50); return; }
      budgetPending.current = null;
      void run(async signal => {
        writingBudget.current = route;
        try {
          let result;
          for (const [name, entry] of Object.entries(next.entries)) {
            result = await request(identity(current), name, entry.payload, signal);
          }
          if (!signal.aborted) setRead(previous => previous.route === route
            ? { route, status: 'ready', data: result } : previous);
        } catch (error) {
          if (!signal.aborted) {
            const latest = await request(identity(current), 'read', {}, signal).then(
              result => ({ route, status: 'ready', data: result }),
              failure => ({ route, status: 'error', error: failure.message }),
            );
            if (!signal.aborted) setRead(previous => previous.route === route ? latest : previous);
          }
          throw error;
        } finally { writingBudget.current = null; }
      }, 'budget');
    };
    next.timer = setTimeout(flush, 500);
    budgetPending.current = next;
    setRead(previous => previous.route === route
      ? { ...previous, status: 'saving', pending: Object.fromEntries(Object.entries(entries).map(([name, entry]) => [name, { field: name, value: entry.value }])) } : previous);
  };
  const modelName = model?.name ?? current?.model ?? t('select');
  const groupName = group => group.id === 'deepseek-account' ? t('account') : group.name;
  const label = (group, item, placement, selected) => {
    if (!item || !group) return modelName;
    const badge = item.badge && h('span', { className: 'lcsl-badge' }, resolveText(item.badge.text));
    return h('span', { className: 'lcsl-model-name', 'data-provider-id': group.id, 'data-model-id': item.id },
      renderSlot(LABEL, { provider: { id: group.id, name: groupName(group) }, model: item, placement, selected }, {
        fallback: placement === 'trigger'
          ? h('span', null, badge, badge && ' ', item.name)
          : h('span', null, item.name, badge && ' ', badge),
      }));
  };
  const filtered = groups.map(group => ({
    ...group, models: group.models.filter(item => matchesQuery(item.name, query) || matchesQuery(item.id, query)),
  })).filter(group => group.models.length > 0);
  const favoriteRows = resolveFavorites(groups, favorites)
    .filter(({ item }) => matchesQuery(item.name, query) || matchesQuery(item.id, query));
  const optionRow = (group, item, favoriteRow = false) => {
    const selected = sameRoute(current, group.id, item.id);
    const favorited = hasFavorite(favorites, group.id, item.id);
    const name = label(group, item, 'option', selected);
    return h('button', {
      key: favoriteKey(group.id, item.id), type: 'button', className: 'lcsl-row lcsl-option', disabled: controlsLocked,
      'aria-disabled': mutationBusy || undefined, 'aria-pressed': selected, title: item.name,
      onClick: () => chooseModel(group, item),
    }, favoriteRow
      ? h('span', { className: 'lcsl-fav-label' },
        h('span', { className: 'lcsl-fav-provider' }, `${groupName(group)} ·`), name)
      : name,
    h('span', { className: 'lcsl-row-tail' },
      selected && h('span', { className: 'lcsl-confirmed' }, icon(check)),
      h('span', {
        className: 'lcsl-star-hit', title: t(favorited ? 'unfavorite' : 'favorite'),
        onClick: event => { event.preventDefault(); event.stopPropagation(); toggleFavoriteEntry(group, item); },
      }, favoriteStar(favorited))));
  };
  const modelCount = groups.reduce((count, group) => count + group.models.length, 0);
  const show = () => {
    setError(null);
    setHelp(null);
    setQuery('');
    setPane('root');
    load();
  };
  const onKeyDown = event => {
    if (event.nativeEvent.isComposing || event.defaultPrevented || event.target.closest('dialog[open]')) return;
    if (open && event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      if (help) setHelp(null);
      else if (pane === 'models') setPane('root');
      else dismiss();
    } else if (pane === 'models' && event.target === search.current && event.key === 'Enter') {
      const first = favoriteRows[0] ?? (filtered[0] ? { group: filtered[0], item: filtered[0].models[0] } : null);
      if (first) { event.preventDefault(); chooseModel(first.group, first.item); }
    } else if (pane === 'models' && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
      const rows = [...panel.current.querySelectorAll('.lcsl-option:not(:disabled):not([aria-disabled="true"])')];
      if (!rows.length) return;
      event.preventDefault();
      const index = rows.indexOf(document.activeElement);
      const direction = event.key === 'ArrowDown' ? 1 : -1;
      rows[index < 0 ? (direction > 0 ? 0 : rows.length - 1) : (index + direction + rows.length) % rows.length].focus();
    }
  };
  const title = [modelName, effortLabel].filter(Boolean).join(' · ');
  if (!available) return null;
  return h('div', { ref: root, className: 'lcsl', onKeyDown },
    h('style', null, css),
    h('button', {
      ref: trigger, className: 'lcsl-trigger', type: 'button', disabled: locked || !modelAccess, title,
      'aria-label': `${t('settings')}: ${title}`, 'aria-expanded': open, 'aria-controls': open ? id : undefined,
      'aria-busy': busy || state.pending !== null,
      onClick: open ? dismiss : show,
    }, h('span', { className: 'lcsl-trigger-icon' }, icon('M3 4h10v8H3zM5 7h6M5 9h4', 16)),
    provider && h('span', { className: 'lcsl-badge' }, groupName(provider)),
    h('span', { className: 'lcsl-trigger-label' }, label(provider, model, 'trigger', true)),
    effortLabel && h('span', { className: 'lcsl-effort' }, effortLabel), icon(down)),
    !open && error && h('span', { className: 'lcsl-status lcsl-error', role: 'alert' }, error),
    open && createPortal(h('div', { ref: panel, id, className: 'lcsl-panel', role: 'group', 'aria-label': t('settings'),
      onPointerDown: event => { if (!event.target.closest('.lcsl-budget-help')) setHelp(null); },
    }, pane === 'root' ? h('div', { className: 'lcsl-pane' }, h('div', { className: 'lcsl-scroll' },
        h('button', { ref: modelRow, className: 'lcsl-row', type: 'button', disabled: blocked,
          onClick: () => { setHelp(null); setQuery(''); setPane('models'); } },
          h('span', null, t('model')), h('span', { className: 'lcsl-value' }, label(provider, model, 'menu', true), icon(right))),
        h(BudgetControls, { key: route, id, t, data, status: readStatus, pending: read.pending, locked: controlsLocked,
          busy: mutationBusy, help, setHelp, onCommit: chooseBudget }),
        readStatus === 'error' && h('div', { className: 'lcsl-status lcsl-error', role: 'status' },
          t('readFailure', { message: read.error }), ' ', h('button', { type: 'button', onClick: () => setReload(n => n + 1) }, t('retry'))),
         error && h('p', { className: 'lcsl-status lcsl-error', role: 'alert' }, error),
         h(ReasoningControl, { id: `${id}-effort`, t, reasoning, effective, locked: controlsLocked, busy: mutationBusy,
           saving: busyTask === 'effort', onCommit: chooseEffort }),
         h(AccelerationControl, { id: `${id}-acceleration`, t, acceleration: data?.acceleration ?? null,
           locked: controlsLocked || readStatus !== 'ready', busy: mutationBusy, saving: busyTask === 'acceleration',
           help, setHelp, onCommit: chooseAcceleration }),
         renderSlot(OPTIONS, { locked: blocked, dismiss, reportFailure: setError }))) : h('div', { className: 'lcsl-pane' },
        h('div', { className: 'lcsl-pane-head' },
          h('button', { ref: backButton, className: 'lcsl-nav', type: 'button', onClick: () => setPane('root') }, icon(back), ' ', t('back')),
          modelCount > 4 && h('input', { ref: search, className: 'lcsl-search', type: 'search', value: query,
            'aria-label': t('search'), placeholder: t('search'), onChange: event => setQuery(event.currentTarget.value) })),
        h('div', { className: 'lcsl-scroll' },
          state.status === 'loading' && h('p', { className: 'lcsl-status', role: 'status' }, t('loading')),
          state.error && !error && h('p', { className: 'lcsl-status lcsl-error', role: 'status' }, state.error, ' ',
            h('button', { type: 'button', onClick: load }, t('retry'))),
          state.failures.map(failure => h('p', { key: failure.id, className: 'lcsl-status lcsl-error' }, `${groupName(failure)}: ${failure.message}`, ' ',
            h('button', { type: 'button', onClick: load }, t('retry')))),
          favoriteRows.length > 0 && h('section', { key: 'favorites', 'aria-label': t('favorites') },
            h('p', { className: 'lcsl-provider' }, t('favorites')),
            favoriteRows.map(({ group, item }) => optionRow(group, item, true))),
          filtered.map(group => h('section', { key: group.id, 'aria-label': groupName(group) },
            h('p', { className: 'lcsl-provider' }, groupName(group)),
            group.models.map(item => optionRow(group, item)))),
          filtered.length === 0 && favoriteRows.length === 0 && state.status === 'ready'
            && h('p', { className: 'lcsl-status', role: 'status' }, t('none')))),
      busyTask === 'model' && h('p', { className: 'lcsl-status lcsl-subtle', role: 'status' }, t('working')),
      pane !== 'root' && error && h('p', { className: 'lcsl-status lcsl-error', role: 'alert' }, error)), document.body));
}

function TeamToggle({ locked, dismiss, reportFailure, sessionId, t, setEnabled, useAccess, useProjection, useSession, useSessions }) {
  const mode = useProjection('agentTeam');
  const projection = useProjection('modelSelection');
  const allowed = useAccess('agentTeams/setEnabled');
  const child = useSession(snapshot => snapshot.subagent !== null);
  const listedChild = useSessions(state => state.byId[sessionId]?.origin === 'subagent');
  const dialog = useRef(null);
  const title = useId();
  const [saving, setSaving] = useState(false);
  const [confirmationError, setConfirmationError] = useState(null);
  if (mode === undefined || child || listedChild) return null;
  const change = async (enabled, confirm = false) => {
    if (locked || saving || !allowed || projection === undefined) return;
    if (!enabled && !confirm && projection.lastUsed !== null) {
      setConfirmationError(null);
      dialog.current?.showModal();
      return;
    }
    setSaving(true);
    let changed = false;
    try {
      const result = await setEnabled(sessionId, enabled);
      if (!result.ok) throw new Error(result.error.message);
      changed = true;
      await request({ sessionId }, 'rememberTeam', { enabled });
      if (confirm) { dialog.current?.close(); dismiss(); }
    } catch (error) {
      const caption = changed ? t('teamRememberFailure') : t('failure', { message: error.message });
      if (confirm) setConfirmationError(caption);
      else reportFailure(caption);
    } finally { setSaving(false); }
  };
  return h('div', { className: 'lcsl-section' },
    h('button', { type: 'button', className: 'lcsl-row', role: 'switch', 'aria-checked': mode.enabled,
      'aria-busy': saving, title: t('teamInfo'), disabled: locked || saving || !allowed || projection === undefined,
      onClick: () => { void change(!mode.enabled); } }, t('team'), h('span', { className: 'lcsl-switch', 'aria-hidden': true })),
    h('dialog', { ref: dialog, className: 'lcsl-dialog', 'aria-labelledby': title, onCancel: event => { if (saving) event.preventDefault(); } },
      h('h2', { id: title }, t('disableTitle')), h('p', null, t('disableText')),
      confirmationError && h('p', { className: 'lcsl-error', role: 'alert' }, confirmationError),
      h('div', { className: 'lcsl-controls' },
        h('button', { type: 'button', autoFocus: true, disabled: saving, onClick: () => dialog.current?.close() }, t('cancel')),
        h('button', { type: 'button', disabled: saving, onClick: () => { void change(false, true); } },
        t(saving ? 'working' : confirmationError ? 'retry' : 'disable')))));
}

function ModelSeat(props) {
  const modelAccess = props.useAccess('session/selectModel');
  return h(Picker, { ...props, key: props.sessionId, modelAccess });
}

export const inject = ['slots', 'sessions', 'locale', 'modelDirectories'];

export function apply(ctx) {
  ctx.effect(() => ctx.locale.register(NS, messages));
  ctx.slots.inject(SLOT, () => ctx.slots.register({
    name: SLOT, locale: NS, priority: -50,
    children: { [LABEL]: { kind: 'single', scope: 'session', inline: true }, [OPTIONS]: { kind: 'list', scope: 'session' } },
    inject: sessionId => ({
      available: ctx.sessions.subagentAddress(sessionId) === undefined,
      directory: ctx.modelDirectories.directoryFor(sessionId),
      resolveText: text => ctx.locale.resolveText(text),
    }),
  }, ModelSeat));
  ctx.inject(['remote', 'remote.agentTeams'], scope => {
    scope.slots.inject(OPTIONS, () => scope.slots.register({
      name: OPTIONS, id: 'agent-team', locale: NS, priority: -50,
      inject: () => ({ setEnabled: (id, enabled) => scope.remote.agentTeams.setEnabled(id, enabled) }),
    }, TeamToggle));
  });
}
