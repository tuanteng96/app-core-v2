# Vietnamese / English UI

`translate(sourceText, values)` uses the bundled i18next catalogs. The Vietnamese
source text is the key, with key/namespace separators disabled so punctuation
and whitespace are preserved. Keep matching keys and interpolation placeholders
in `vi.json` and `en.json`.

Language priority: a saved device preference, then `APP.activeLanguage`, then
Vietnamese. Both `vn` and `vi` map to Vietnamese; `en` selects English.
The `app:config-ready` event applies configuration loaded after startup.
Account → Settings → Language keeps a draft selection until Save. Saving a
changed language updates existing components through `withLanguage`, an i18next
subscription that preserves component state and forwards refs. No document
reload, route change, or page remount is needed. Wrap new UI component exports
with `withLanguage` from `i18n/react`.

Module-level option labels use getters and Yup validation messages use callbacks
so they resolve translations when read. Session clearing preserves the device's
language preference. Moment and Framework7 dialog/calendar defaults update live.

Use `{{name}}` for dynamic values. React escapes values in normal JSX. If a
translation contains HTML and is rendered by a dialog or `dangerouslySetInnerHTML`,
pass `interpolation: { escapeValue: true }` to escape interpolated data.

Only app-owned interface text is translated. Server content, names, prices and
currency, API enum values, notification payloads and serialized booking notes
retain their original values. Review choices retain their original submitted
values and are translated only when displayed. Moment and Framework7 calendar
labels follow the selected language.

Run `pnpm run test:i18n` to check catalog coverage, interpolation, untranslated JSX,
locale switching and preference persistence. Run `pnpm run build-dev` to compile
all pages.
