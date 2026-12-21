import {build} from 'esbuild';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {renderToStaticMarkup} from 'react-dom/server';
import React from 'react';

const env={DEV:false,VITE_ACADEMY_ORIENTATION_ENABLED:'true',VITE_ACADEMY_MATERIALS_ENABLED:'true',
  VITE_ACADEMY_PRIVACY_VERSION:'1.3',VITE_ACADEMY_PRIVACY_URL:'/privacy/',VITE_ACADEMY_ENROLLMENT_ENABLED:'true'};
const {outputFiles}=await build({
  stdin:{contents:`export {default as Privacy} from './src/pages/PrivacyPage.jsx';
    export {default as Quiz} from './src/pages/AssessmentPage.jsx';
    export * from './src/services/materials.js'; export * from './src/config/app.js';`,resolveDir:process.cwd()},
  bundle:true,write:false,platform:'node',format:'cjs',packages:'external',loader:{'.css':'empty'},
  define:{'import.meta.env':JSON.stringify(env)}
});
globalThis.window={location:new URL('https://academy.example.test/privacy/')};
const mod={};
new Function('module','require',outputFiles[0].text)(mod,createRequire(import.meta.url));
const api=mod.exports;
assert(api.MATERIALS_ENABLED && api.ORIENTATION_ENABLED && api.ENROLLMENT_ENABLED);
assert.equal(api.PRIVACY_VERSION,'1.3');
assert.equal(api.PRIVACY_URL,'/privacy/');
const page=renderToStaticMarkup(React.createElement(api.Privacy));
assert.match(page,/Versione 1\.3/);
assert.match(page,/id="assessment"/);
assert.match(renderToStaticMarkup(React.createElement(api.Quiz)),/href="\/privacy\/#assessment"/);
const brochure={kind:'brochure',course_slug:'demo',preview_url:'/api/academy/materials/previews/demo/webp',
  material_key:'demo',title:'Demo',version:'v8',privacy_notice_version:'1.3',marketing_notice_version:'demo',privacy_notice_url:'/privacy/'};
globalThis.fetch=async()=>Response.json(brochure);
assert.deepEqual(await api.fetchBrochure('demo',{}),brochure);
console.log('PASS supplemento, link, configurazione interesse 1.3, brochure sintetica 1.3, flag Orientation e Materials');
