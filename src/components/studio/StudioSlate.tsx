import type { Locale } from "@/i18n/config";
import { dictionaryFor } from "@/i18n/dictionaries";

/**
 * Honest empty state for the studio: a film slate instead of fake work.
 * Shown to visitors until real studio work is published from the admin.
 */
export default function StudioSlate({ compact = false, locale }: { compact?: boolean; locale: Locale }) {
  const t = dictionaryFor(locale).studioBand;
  return (
    <div className="slate" data-compact={compact}>
      <div className="slate-bar" aria-hidden="true" />
      <dl className="slate-grid mono">
        <div>
          <dt>{t.slateProduction}</dt>
          <dd>Preelite Visual Creatives</dd>
        </div>
        <div>
          <dt>{t.slateScene}</dt>
          <dd>01</dd>
        </div>
        <div>
          <dt>{t.slateTake}</dt>
          <dd>01</dd>
        </div>
        <div>
          <dt>{t.slateStatus}</dt>
          <dd>{t.slateStatusValue}</dd>
        </div>
      </dl>
      <p className="slate-text">{t.slateText}</p>
    </div>
  );
}
