/**
 * The brand's split mark as a small 3D cube (pure CSS, no WebGL): navy and
 * mint faces turning slowly. Decorative; static under reduced motion.
 */
export default function SplitCube() {
  return (
    <div className="split-cube" aria-hidden="true">
      <div className="split-cube-inner">
        <span className="face front" />
        <span className="face back" />
        <span className="face right" />
        <span className="face left" />
        <span className="face top" />
        <span className="face bottom" />
      </div>
    </div>
  );
}
