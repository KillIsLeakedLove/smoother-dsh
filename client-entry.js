import * as composer from './modules/composer-sliders/client.js';
import * as imageEditor from './modules/chat-image-editor/entry.js';
import * as composerResize from './modules/composer-resize/client.js';

export function apply(ctx) {
  ctx.inject(imageEditor.inject, imageEditor.apply);
  ctx.inject(composer.inject, composer.apply);
  ctx.inject(composerResize.inject, composerResize.apply);
}
