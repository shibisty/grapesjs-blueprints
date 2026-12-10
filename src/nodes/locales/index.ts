/** Translations of the style nodes (keys of the graph editor: node.*, desc.*, label.*, cat.*). */
import ru from './ru';
import uk from './uk';

export type Dictionary = Record<string, string>;
export { ru, uk };
/** All bundled dictionaries by language code. */
export const locales: Record<string, Dictionary> = { ru, uk };
