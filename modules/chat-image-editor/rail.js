import { ChevronLeft, ChevronRight, FileText, Image as ImageIcon, RefreshCw, X } from 'lucide-react';
import { commentInsertion, createEditor, isEditableImage, noteContext } from './editor.js';
import { nextReplacement } from './replacement.js';
import { editorCss } from './editor-css.js';
import { railCss } from './rail-css.js';

const DRAG_TOKEN = 'application/x-dsh-file';
const styles = railCss + editorCss;

function droppedDirectories(transfer, files) {
  let index = 0;
  const directories = new Set();
  for (const item of transfer.items) {
    if (item.kind !== 'file') continue;
    const file = files[index++];
    if (file && item.webkitGetAsEntry?.()?.isDirectory) directories.add(file);
  }
  return directories;
}

function fileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
}

const noteNamePattern = /-note-[a-f0-9]{8}\.png$/i;
const notesByFile = new WeakMap();
const noteNamesByFile = new WeakMap();

function uniqueNoteFileName(file, attachments, selectedId) {
  const stem = (file.name.replace(/\.[^.]+$/, '') || 'image').slice(0, 120);
  const base = /-edited$/i.test(stem) ? stem : `${stem}-edited`;
  let name;
  do { name = `${base}-note-${crypto.randomUUID().slice(0, 8)}.png`; }
  while (attachments.some(item => item.id !== selectedId && item.kind === 'image' && item.file.name === name));
  return name;
}

function renamedFile(file, name) {
  return file.name === name ? file : new File([file], name, { type: file.type, lastModified: file.lastModified });
}

// Use the owner's composer card marker only to route drops, never to change host DOM.
function createDropRouter(readFileDrag) {
  const rails = new Set();
  let current = null;
  let depth = 0;
  let uninstall;
  const reset = () => {
    current?.setDrag(false);
    current = null;
    depth = 0;
  };
  function choose(target, internal) {
    if (document.querySelector('dialog:modal, [role="dialog"][aria-modal="true"]')) return;
    const card = target instanceof Element ? target.closest('[data-composer-card]') : null;
    const visible = [...rails].filter(rail => rail.root.isConnected && rail.root.getClientRects().length
      && !rail.root.closest('[inert], [hidden]'));
    const addressed = visible.find(rail => rail.card === card);
    if (internal || addressed) return addressed;
    return visible.find(rail => rail.card?.contains(document.activeElement) && rail.props.current.canAcceptDrop)
      ?? visible.find(rail => rail.props.current.canAcceptDrop) ?? visible[0];
  }
  function route(event) {
    const transfer = event.dataTransfer;
    if (!transfer) return;
    const internal = transfer.types.includes(DRAG_TOKEN);
    if (!internal && !transfer.types.includes('Files')) return;
    event.preventDefault();
    if (event.type === 'dragleave') {
      const outside = event.clientX <= 0 || event.clientY <= 0
        || event.clientX >= window.innerWidth || event.clientY >= window.innerHeight;
      if (--depth <= 0 || outside) reset();
      return;
    }
    const rail = choose(event.target, internal);
    const props = rail?.props.current;
    if (event.type === 'drop') {
      reset();
      if (!props?.canAcceptDrop) return;
      const internalFile = internal ? readFileDrag(transfer) : undefined;
      const files = internalFile ? [internalFile] : [...transfer.files];
      if (files.length) props.onAddFiles(files, internalFile ? undefined : droppedDirectories(transfer, files));
      return;
    }
    transfer.dropEffect = props?.canAcceptDrop ? 'copy' : 'none';
    if (!internal && rail !== current) {
      reset();
      current = rail;
      current?.setDrag(true);
    }
    if (event.type === 'dragenter') depth++;
  }
  const events = ['dragenter', 'dragover', 'dragleave', 'drop'];
  return rail => {
    rails.add(rail);
    if (!uninstall) {
      for (const event of events) document.addEventListener(event, route);
      window.addEventListener('dragend', reset);
      uninstall = () => {
        for (const event of events) document.removeEventListener(event, route);
        window.removeEventListener('dragend', reset);
      };
    }
    return () => {
      if (rail === current) reset();
      rails.delete(rail);
      if (!rails.size) {
        uninstall();
        uninstall = undefined;
      }
    };
  };
}

export function createRail(React, createPortal, readFileDrag) {
  const { createElement: h, useEffect, useId, useLayoutEffect, useRef, useState } = React;
  const Editor = createEditor(React, createPortal);
  const registerDrop = createDropRouter(readFileDrag);

  function Preview({ image, onClose, t }) {
    const dialog = useRef(null);
    const id = useId();
    useLayoutEffect(() => {
      const node = dialog.current;
      node.showModal();
      return () => { if (node.open) node.close(); };
    }, []);
    const title = image.file.name || t('rail.image');
    return createPortal(h('dialog', { ref: dialog, className: 'dci-preview', 'aria-labelledby': id, closedby: 'any', onClose },
      h('header', null, h('h1', { id }, title), h('button', {
        type: 'button', autoFocus: true, className: 'dci-action', 'aria-label': t('rail.close'), title: t('rail.close'),
        onClick: () => dialog.current.close(),
      }, h(X, { size: 18, 'aria-hidden': true }))),
      h('img', { src: image.previewUrl, alt: title })), document.body);
  }

  function Rail(props) {
    const { attachments, canAcceptDrop, onAddFiles, onRemoveAttachment, uploads,
      onRetryFile, uploadFailureText, dropLimits, useSession, useInput, t, inputActions } = props;
    const inline = useSession(state => Boolean(state?.subagent));
    const phase = useInput(state => state?.phase);
    const draft = useInput(state => state?.draft ?? '');
    const mayRemove = phase === 'plain' || phase === 'claimed';
    const [preview, setPreview] = useState(null);
    const [selected, setSelected] = useState(null);
    const [drag, setDrag] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(null);
    const [fullNotice, showFullNotice] = useState(false);
    const [edges, setEdges] = useState({ previous: false, next: false });
    const root = useRef(null);
    const track = useRef(null);
    const previousCount = useRef(null);
    const count = attachments.length;
    const hasItems = count > 0;
    const full = Boolean(dropLimits && attachments.filter(item => item.kind === 'image').length >= dropLimits.count);
    const transaction = useRef(null);
    const emptyNotes = useRef([]);
    const latest = useRef(null);
    latest.current = { ...props, inline, mayRemove, draft };

    useEffect(() => registerDrop({ root: root.current,
      card: root.current.closest('[data-composer-card]'), props: latest, setDrag }), []);
    function updateEdges() {
      const el = track.current;
      if (!el) return;
      const overflow = el.scrollWidth > el.parentElement.clientWidth + 1;
      const previous = overflow && el.scrollLeft > 1;
      const next = overflow && el.scrollLeft < el.scrollWidth - el.clientWidth - 1;
      setEdges(old => old.previous === previous && old.next === next ? old : { previous, next });
    }
    useLayoutEffect(() => {
      const el = track.current;
      if (el && previousCount.current !== null && count > previousCount.current) el.scrollLeft = el.scrollWidth;
      previousCount.current = count;
      updateEdges();
    }, [count]);
    useEffect(() => {
      const el = track.current;
      if (!el) return;
      const observer = new ResizeObserver(updateEdges);
      observer.observe(el);
      observer.observe(el.parentElement);
      const wheel = event => {
        if (!event.deltaY || event.ctrlKey || el.scrollWidth <= el.clientWidth + 1) return;
        event.preventDefault();
        const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? el.clientWidth : 1;
        el.scrollLeft += event.deltaX ? event.deltaX * scale : Math.max(-60, Math.min(60, event.deltaY * scale));
      };
      el.addEventListener('wheel', wheel, { passive: false });
      return () => {
        observer.disconnect();
        el.removeEventListener('wheel', wheel);
      };
    }, [hasItems]);
    useEffect(() => { if (!full) showFullNotice(false); }, [full]);
    useLayoutEffect(() => () => {
      const tx = transaction.current;
      if (tx) {
        clearTimeout(tx.timer);
        transaction.current = null;
        tx.resolve(false);
      }
    }, []);

    function finish(tx, failure = null) {
      if (transaction.current !== tx) return;
      clearTimeout(tx.timer);
      transaction.current = null;
      setError(failure);
      setBusy(false);
      if (!failure) {
        if (tx.noteImageName) noteNamesByFile.set(tx.file, tx.noteImageName);
        if (tx.notes.length) notesByFile.set(tx.file, tx.notes);
        else notesByFile.delete(tx.file);
        setSelected(null);
      }
      tx.resolve(!failure);
    }

    function fail(tx, failure) {
      if (transaction.current !== tx || tx.failure) return;
      clearTimeout(tx.timer);
      tx.failure = failure;
      setError(failure);
    }

    useLayoutEffect(() => {
      const tx = transaction.current;
      if (!tx) return;
      const next = nextReplacement(tx, latest.current);
      if (next.kind === 'done') return finish(tx);
      if (next.kind === 'rolled-back') return finish(tx, tx.failure);
      if (next.kind === 'error') return fail(tx, next);
      if (next.kind === 'rollback-blocked') tx.rollbackRequested = false;
      // Keep rollback in the rail even if the user dismisses it while frozen.
      if (next.kind === 'rollback') {
        tx.rollbackRequested = true;
        onRemoveAttachment(next.id);
        return;
      }
      if (tx.failure || next.kind === 'admitting') return;
      if (!tx.admitted) {
        tx.admitted = true;
        clearTimeout(tx.timer);
        tx.timer = setTimeout(() => fail(tx, { key: 'rail.uploadFailed' }), 45000);
      }
      if (next.kind === 'remove-original') {
        if (tx.noteText && !tx.notesInserted) {
          if (!latest.current.inputActions?.insertText(tx.noteText, tx.noteSpan)) {
            return fail(tx, { key: 'rail.notesInsertFailed' });
          }
          tx.notesInserted = true;
        }
        tx.removing = true;
        onRemoveAttachment(tx.originalId);
      }
    });

    function closeEditor() {
      if (!transaction.current || transaction.current.failure) {
        setSelected(null);
        setError(null);
      }
    }

    function save(file, commentsChanged, notes) {
      if (!canAcceptDrop || !attachments.some(item => item.id === selected?.id)) {
        setError({ key: 'rail.sourceChanged' });
        return Promise.resolve(false);
      }
      if (full) {
        setError({ key: 'rail.full' });
        return Promise.resolve(false);
      }
      if (transaction.current) return Promise.resolve(false);
      const previousName = noteNamesByFile.get(selected.file)
        ?? (noteNamePattern.test(selected.file.name) ? selected.file.name : null);
      const nameTaken = previousName && latest.current.attachments.some(item =>
        item.id !== selected.id && item.kind === 'image' && item.file.name === previousName);
      const noteImageName = previousName && !nameTaken
        ? previousName
        : notes.length || commentsChanged ? uniqueNoteFileName(file, latest.current.attachments, selected.id) : null;
      const output = noteImageName ? renamedFile(file, noteImageName) : file;
      const includeComments = commentsChanged || (notes.length > 0 && noteImageName !== previousName);
      const comments = includeComments ? noteContext(notes, noteImageName, previousName) : '';
      const actions = latest.current.inputActions;
      if (comments && !actions) {
        setError({ key: 'rail.notesUnavailable' });
        return Promise.resolve(false);
      }
      const insertion = comments && commentInsertion(comments, latest.current.draft, actions.captureInsertion());
      setError(null);
      setBusy(true);
      return new Promise(resolve => {
        const tx = { file: output, notes, noteImageName, noteText: insertion?.text ?? '', noteSpan: insertion?.span,
          originalId: selected.id, admitted: false, removing: false, resolve };
        transaction.current = tx;
        // Composer intake is synchronous; a rejected batch never appears in the rail.
        tx.timer = setTimeout(() => fail(tx, { key: 'rail.notAdded' }), 1500);
        try { onAddFiles([output]); }
        catch { fail(tx, { key: 'rail.notAdded' }); }
      });
    }

    const action = (Icon, label, onClick, disabled) => h('button', {
      type: 'button', className: 'dci-action', title: label, 'aria-label': label, onClick, disabled,
    }, h(Icon, { size: 15, 'aria-hidden': true }));
    const page = (direction, Icon, key) => {
      const available = direction < 0 ? edges.previous : edges.next;
      const label = t(key);
      return h('button', { type: 'button', className: 'dci-action dci-page', title: label,
        'aria-label': label, 'aria-disabled': !available, onClick: () => {
          if (available) track.current.scrollLeft += direction * Math.max(track.current.clientWidth - 64, 64);
        },
      }, h(Icon, { size: 15, 'aria-hidden': true }));
    };
    const selectedNotes = selected ? notesByFile.get(selected.file) ?? emptyNotes.current : emptyNotes.current;
    const itemView = item => {
      const { id, file } = item;
      const image = item.kind === 'image';
      const name = file.name || t(image ? 'rail.image' : 'rail.file');
      const upload = uploads[id];
      const failed = upload?.status === 'error';
      const message = failed ? (upload.reason ? uploadFailureText(upload.reason) : t('rail.uploadError')) : '';
      const label = key => t(key, { name });
      // Clicking an editable thumbnail opens the editor; anything else keeps the preview.
      const editable = image && isEditableImage(file) && canAcceptDrop;
      return h('li', { key: id, className: image ? 'dci-image' : 'dci-file', 'aria-busy': upload?.status === 'uploading' },
        image ? h('button', { type: 'button', className: 'dci-thumb', title: label(editable ? 'rail.edit' : 'rail.preview'),
          'aria-label': label(editable ? 'rail.edit' : 'rail.preview'), onClick: () => {
            if (!editable) {
              setPreview(item);
              return;
            }
            if (full) {
              showFullNotice(true);
              return;
            }
            setError(null);
            setSelected(item);
          } },
        h('img', { src: item.previewUrl, alt: '', draggable: false }))
          : h('span', { className: 'dci-file-body' }, h(FileText, { size: 20, 'aria-hidden': true }),
            h('span', { className: 'dci-file-info' }, h('span', { title: name }, name),
              h('small', null, fileSize(file.size)))),
        failed && h('span', { className: 'dci-failure', role: 'status' }, message),
        h('span', { className: 'dci-item-actions' },
          failed && !upload.reason && action(RefreshCw, label('rail.retry'), () => onRetryFile(id), !canAcceptDrop),
          action(X, label('rail.remove'), () => onRemoveAttachment(id), !mayRemove)),
        upload?.status === 'uploading' && h('progress', { className: 'dci-upload', max: usableTotal(upload),
          value: upload.total > 0 ? Math.min(upload.loaded, upload.total) : undefined,
          'aria-label': label('rail.uploading') }));
    };
    return h('div', { className: 'dci-rail', ref: root },
      h('style', null, styles),
      hasItems && h('div', { className: 'dci-rail-line' },
        (edges.previous || edges.next) && page(-1, ChevronLeft, 'rail.previous'),
        h('ul', { ref: track, className: 'dci-items', 'aria-label': t('rail.attachments'), onScroll: updateEdges }, attachments.map(itemView)),
        (edges.previous || edges.next) && page(1, ChevronRight, 'rail.next')),
      hasItems && h('div', { className: 'dci-rail-notice', role: 'status' }, full && fullNotice ? t('rail.full') : ''),
      drag && createPortal(h('div', { className: 'dci-drop' }, h(ImageIcon, { size: 30, 'aria-hidden': true }),
        h('strong', null, t(canAcceptDrop ? 'rail.drop' : 'rail.dropBlocked')),
        canAcceptDrop && dropLimits && h('small', null, t('rail.limits', dropLimits))), document.body),
      preview && attachments.some(item => item.id === preview.id) && h(Preview, { image: preview, t, onClose: () => setPreview(null) }),
      selected && h(Editor, { attachment: selected, t, onClose: closeEditor, onSave: save,
        initialNotes: selectedNotes,
        dismissFailed: Boolean(busy && error && !mayRemove),
        busy, error: error?.reason ? uploadFailureText(error.reason) : error ? t(error.key) : undefined }));
  }
  return props => h(Rail, { ...props, key: props.sessionId ?? '' });
}

function usableTotal(upload) {
  return upload.total > 0 ? upload.total : undefined;
}
