import { highlight as hl } from '@blueprintsjs/dom/editor';

export { tokenize } from '@blueprintsjs/dom/editor';
export type { TokenKind } from '@blueprintsjs/dom/editor';

/** Code view of the plugin dialogs (`gjscr-` classes). */
export const highlight = (code: string): HTMLElement => hl(code, 'gjscr');
