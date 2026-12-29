/**
 * All schema types of the Studio, registered in ../sanity.config.ts.
 * This folder is the only source of truth for the CMS schema.
 */
export { localizedString } from './localizedString';
export { localizedBlock } from './localizedBlock';
export { homepage } from './homepage';
export { newsPost } from './newsPost';
export { link } from './link';
export { impressum } from './impressum';

import { localizedString } from './localizedString';
import { localizedBlock } from './localizedBlock';
import { homepage } from './homepage';
import { newsPost } from './newsPost';
import { link } from './link';
import { impressum } from './impressum';

export const schemaTypes = [localizedString, localizedBlock, homepage, newsPost, link, impressum];
