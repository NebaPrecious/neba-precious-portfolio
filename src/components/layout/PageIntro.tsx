/**
 * The top of every inner page: a small numbered kicker, the page title, one
 * intro line and optional actions. The 3D stage (if any) comes after this.
 */
export default function PageIntro({
  index,
  kicker,
  title,
  lede,
  children,
  className = "",
}: {
  index?: string;
  kicker: React.ReactNode;
  title: React.ReactNode;
  lede?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={`page-intro wrap ${className}`.trim()}>
      <p className="kicker">
        {index && <span className="kicker-index">{index}</span>}
        {kicker}
      </p>
      <h1 id="page-title" className="page-title">
        {title}
      </h1>
      {lede && <p className="page-lede">{lede}</p>}
      {children && <div className="page-ctas">{children}</div>}
    </header>
  );
}
