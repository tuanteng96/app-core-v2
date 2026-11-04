const assert = require('node:assert/strict');
const path = require('node:path');
const vm = require('node:vm');
const babel = require('@babel/core');

let language = 'vi';
let listener;
const requests = [];
const service = Object.fromEntries(['getNewsIdCate', 'getInfoCate'].map(method => [
  method, category => new Promise(resolve => requests.push({ method, category, resolve })),
]));
const context = {
  exports: {}, window: {
    innerWidth: 375,
    GlobalConfig: { APP: { language: { en: { tintuc_cateid: '693' } } } },
  }, console,
  require: name => {
    if (name === 'react' || name.startsWith('@babel/runtime/')) return require(name);
    if (name.endsWith('/news.service')) return service;
    if (name.endsWith('/i18n')) return {
      getLanguage: () => language,
      subscribeLanguage: callback => {
        listener = callback;
        return () => { listener = null; };
      },
    };
    return {};
  },
};
const file = path.join(__dirname, '../src/pages/home/components/news/NewsList.jsx');
vm.runInNewContext(babel.transformFileSync(file, {
  plugins: ['@babel/plugin-transform-modules-commonjs'],
}).code, context);
const component = new context.exports.default();
component.setState = update => Object.assign(component.state, update);
const settle = async (batch, marker) => {
  batch.forEach(request => request.resolve({ data: { data: marker } }));
  await new Promise(resolve => setImmediate(resolve));
};

(async () => {
  component.componentDidMount();
  assert.equal(requests.length, 2);
  assert(requests.every(request => request.category === '835'));
  language = 'en';
  listener();
  const english = requests.slice(2);
  assert.equal(english.length, 2);
  assert(english.every(request => request.category === '693'));
  await settle(english, 'English news');
  await settle(requests.slice(0, 2), 'Outdated Vietnamese news');
  assert.equal(component.state.arrNews, 'English news');
  assert.equal(component.state.NewTitle, 'English news');
  language = 'vi';
  listener();
  assert(requests.slice(4).every(request => request.category === '835'));
  await settle(requests.slice(4), 'Vietnamese news');
  assert.equal(component.state.arrNews, 'Vietnamese news');
  language = 'en';
  for (const config of [
    { APP: { language: { en: { tintuc_cateid: '' } } } },
    { APP: { language: { en: {} } } },
    { APP: { language: {} } },
    { APP: {} },
    undefined,
  ]) {
    context.window.GlobalConfig = config;
    const start = requests.length;
    listener();
    assert(requests.slice(start).every(request => request.category === '835'));
    await settle(requests.slice(start), 'Fallback news');
    assert.equal(component.state.arrNews, 'Fallback news');
  }
  context.window.GlobalConfig = { APP: { language: { en: { tintuc_cateid: '999' } } } };
  const configuredStart = requests.length;
  listener();
  assert(requests.slice(configuredStart).every(request => request.category === '999'));
  await settle(requests.slice(configuredStart), 'Configured news');
  const unmountStart = requests.length;
  listener();
  component.componentWillUnmount();
  assert.equal(listener, null);
  await settle(requests.slice(unmountStart), 'After unmount');
  assert.equal(component.state.arrNews, null);
  console.log('PASS: configured language category, missing/empty config fallback=835, live reload, stale responses ignored, subscription cleanup.');
})().catch(error => { console.error(error); process.exitCode = 1; });
