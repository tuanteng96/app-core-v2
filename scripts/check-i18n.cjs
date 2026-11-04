const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const babel = require('@babel/core');
const i18next = require('i18next');
const moment = require('moment');
const root = path.resolve(__dirname, '..');
const vi = require('../src/i18n/vi.json');
const en = require('../src/i18n/en.json');
const placeholders = value => [...value.matchAll(/{{\s*([^}]+)\s*}}/g)].map(match => match[1]).sort();

assert.deepEqual(Object.keys(vi).sort(), Object.keys(en).sort());
for (const key of Object.keys(vi)) {
  assert.ok(en[key].trim(), `Empty English translation: ${key}`);
  assert.deepEqual(placeholders(vi[key]), placeholders(en[key]), `Interpolation mismatch: ${key}`);
}

let translatedCalls = 0;
function inspect(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['assets', 'fonts', 'i18n'].includes(entry.name)) continue;
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) { inspect(file); continue; }
    if (!/\.jsx?$/.test(file)) continue;
    const ast = babel.parseSync(fs.readFileSync(file, 'utf8'), { filename: file });
    babel.traverse(ast, {
      CallExpression(p) {
        if (p.node.callee.name !== 'translate') return;
        assert.equal(p.scope.getBinding('translate')?.kind, 'module', `Shadowed translation function: ${file}`);
        const key = p.node.arguments[0];
        if (key?.type === 'StringLiteral') {
          assert.ok(Object.hasOwn(en, key.value), `Missing translation in ${file}: ${key.value}`);
          translatedCalls++;
        }
      },
      JSXText(p) {
        assert.ok(!/[À-ỹĐđ]/.test(p.node.value), `Untranslated JSX text: ${file}:${p.node.loc.start.line}`);
      },
      JSXAttribute(p) {
        const value = p.node.value;
        assert.ok(value?.type !== 'StringLiteral' || !/[À-ỹĐđ]/.test(value.value), `Untranslated attribute: ${file}:${p.node.loc.start.line}`);
      },
    });
  }
}
inspect(path.join(root, 'src'));

const code = babel.transformFileSync(path.join(root, 'src/i18n/index.js'), {
  plugins: ['@babel/plugin-transform-modules-commonjs'],
}).code;
function load(language, activeLanguage) {
  const storage = new Map(language ? [['language', language]] : []);
  const document = { documentElement: { lang: '' } };
  const instance = i18next.createInstance();
  const listeners = new Map();
  const sandbox = {
    exports: {}, document,
    window: {
      GlobalConfig: { APP: { activeLanguage } },
      addEventListener: (name, callback) => listeners.set(name, callback),
      dispatchEvent: event => listeners.get(event.type)?.(),
    },
    localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      clear: () => storage.clear(),
    },
    require: name => name === 'i18next' ? instance : name === './vi.json' ? vi : name === './en.json' ? en : require(name),
  };
  vm.runInNewContext(code, sandbox);
  return { ...sandbox.exports, document, storage, window: sandbox.window };
}

(async () => {
  const app = load();
  const helperContext = {
    exports: {},
    require: name => name === '../i18n' ? app : require(name),
  };
  vm.runInNewContext(babel.transformFileSync(path.join(root, 'src/constants/translateHelpers.js'), {
    plugins: ['@babel/plugin-transform-modules-commonjs'],
  }).code, helperContext);
  const { translateApiText } = helperContext.exports.translateHelpers;
  assert.equal(translateApiText({ key: ' Đặt lịch ; Booking ', type: 0 }), 'Đặt lịch');
  assert.equal(translateApiText({}), '');
  assert.equal(translateApiText({ key: null }), null);
  assert.equal(translateApiText({ key: 'Đặt lịch;Booking', type: 1 }), 'Đặt lịch;Booking');
  const schemaContext = {
    exports: {},
    require: name => name.endsWith('/i18n/react') ? { withLanguage: Component => Component }
      : name.endsWith('/i18n') ? app
      : name === 'react' || name === 'yup' || name.startsWith('@babel/runtime/') ? require(name) : {},
  };
  const schemaCode = babel.transformFileSync(path.join(root, 'src/components/ModalChangePWD.jsx'), {
    plugins: ['@babel/plugin-transform-modules-commonjs'],
  }).code;
  vm.runInNewContext(`${schemaCode}\nexports.schema = pwdSchema;`, schemaContext);
  const schema = schemaContext.exports.schema;
  await assert.rejects(schema.validateAt('password', { password: 'a' }), error => error.message === 'Mật khẩu phải có ít nhất 4 kí tự.');
  const events = [];
  const unsubscribe = app.subscribeLanguage(language => events.push([language, moment.locale()]));
  assert.equal(app.translate('Tài khoản'), 'Tài khoản');
  assert.equal(app.document.documentElement.lang, 'vi');
  await app.changeLanguage('en');
  assert.equal(translateApiText({ key: ' Đặt lịch ; Booking ' }), 'Booking');
  assert.equal(translateApiText({ key: 'Đặt lịch' }), 'Đặt lịch');
  assert.equal(translateApiText({ key: 'Đặt lịch;' }), 'Đặt lịch');
  await assert.rejects(schema.validateAt('password', { password: 'a' }), error => error.message === 'Password must contain at least 4 characters.');
  assert.equal(app.translateMessage('Vui lòng nhập mật khẩu.'), 'Please enter your password.');
  assert.equal(app.translate('Tài khoản'), 'Account');
  assert.equal(app.translate('Cài đặt'), 'Settings');
  assert.equal(app.translate('Thẻ liệu trình'), 'Treatment package');
  assert.equal(app.translate('Thẻ liệu trình', { context: 'navigation' }), 'Packages');
  assert.equal(app.translate('Đặt lịch', { context: 'navigation' }), 'Book');
  assert.equal(app.translate('Vui lòng nhập mật khẩu.'), 'Please enter your password.');
  assert.equal(app.translate('Còn {{value0}} ngày', { value0: 3 }), '3 days remaining');
  const html = app.translate('Bạn đã đạt cấp <span class="fw-500">{{value0}}</span>.', {
    value0: '<img src=x>', interpolation: { escapeValue: true },
  });
  assert.ok(html.includes('&lt;img src=x&gt;'));
  assert.equal(moment.locale(), 'en');
  assert.equal(app.document.documentElement.lang, 'en');
  app.storage.set('token', 'session-token');
  app.clearSessionStorage();
  assert.equal(app.storage.get('token'), undefined);
  assert.equal(app.storage.get('language'), 'en');
  assert.equal(load('en').translate('Lưu'), 'Save');
  await app.changeLanguage('fr');
  assert.equal(app.getLanguage(), 'en');
  await app.changeLanguage('vi');
  assert.equal(translateApiText({ key: 'Đặt lịch;Booking' }), 'Đặt lịch');
  assert.equal(app.translateMessage('Please enter your password.'), 'Vui lòng nhập mật khẩu.');
  assert.equal(app.translateMessage('A custom server error'), 'A custom server error');
  assert.deepEqual(events, [['en', 'en'], ['vi', 'vi']]);
  unsubscribe();
  assert.equal(app.translate('Cài đặt'), 'Cài đặt');
  assert.equal(app.translate('Thẻ liệu trình', { context: 'navigation' }), 'Thẻ liệu trình');
  assert.equal(moment.locale(), 'vi');
  assert.equal(load('unknown').getLanguage(), 'vi');
  for (const [saved, configured, expected] of [
    [undefined, undefined, 'vi'], [undefined, 'vn', 'vi'],
    [undefined, 'vi', 'vi'], [undefined, 'en', 'en'],
    ['vi', 'en', 'vi'], ['en', 'vn', 'en'],
    ['vn', 'en', 'vi'], ['invalid', 'en', 'en'],
    [undefined, 'invalid', 'vi'],
  ]) {
    const configuredApp = load(saved, configured);
    assert.equal(configuredApp.getLanguage(), expected);
    assert.equal(configuredApp.document.documentElement.lang, expected);
    assert.equal(configuredApp.translate('Lưu'), expected === 'en' ? 'Save' : 'Lưu');
  }
  const lateConfig = load();
  lateConfig.window.GlobalConfig.APP.activeLanguage = 'en';
  await lateConfig.window.dispatchEvent({ type: 'app:config-ready' });
  assert.equal(lateConfig.translate('Lưu'), 'Save');
  assert.equal(lateConfig.storage.get('language'), undefined);
  lateConfig.clearSessionStorage();
  assert.equal(lateConfig.storage.get('language'), undefined);
  await lateConfig.changeLanguage('vi');
  await lateConfig.window.dispatchEvent({ type: 'app:config-ready' });
  assert.equal(lateConfig.translate('Lưu'), 'Lưu');
  console.log(`PASS: ${Object.keys(en).length} bilingual entries, ${translatedCalls} translated calls, live events, cached validation, interpolation, locale, persistence and logout.`);
})().catch(error => { console.error(error); process.exitCode = 1; });
