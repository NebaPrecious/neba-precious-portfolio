/**
 * Section heading: an optional numbered kicker above a large title. The
 * title is always the most prominent thing at the top of its section.
 */
export default function SectionTitle({
  id,
  index,
  kicker,
  title,
  lede,
}: {
  id: string;
  index?: string;
  kicker?: React.ReactNode;
  title: React.ReactNode;
  lede?: React.ReactNode;
}) {
  return (
    <div className="section-title-block">
      {kicker && (
        <p className="kicker">
          {index && <span className="kicker-index">{index}</span>}
          {kicker}
        </p>
      )}
      <h2 id={id} className="section-title">
        {title}
      </h2>
      {lede && <p className="section-lede">{lede}</p>}
    </div>
  );
}
