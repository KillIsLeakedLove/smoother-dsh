import React from 'react';
import { createPortal } from 'react-dom';
import en from './locale/en.json';
import zh from './locale/zh.json';
import { createRail } from './rail.js';

const SLOT = 'conversation.input.attachments';
const NS = 'local-chat-image-editor';
export const inject = ['slots', 'locale'];

export function apply(ctx) {
  ctx.effect(() => ctx.locale.register(NS, { en: en.ui, zh: zh.ui }), `${NS}: translations`);
  const Rail = createRail(React, createPortal, transfer => ctx.get('fileDrag')?.read(transfer));
  ctx.slots.inject(SLOT, () => ctx.slots.register({ name: SLOT, priority: -1, locale: NS }, Rail));
}
