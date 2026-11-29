import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {gunzipSync} from 'node:zlib';
const target=resolve(process.env.STOREFRONT_PATH||'lib/storefront.generated.json');
if(!existsSync(target))writeFileSync(target,gunzipSync(readFileSync(resolve('database/storefront.seed.json.gz'))));
