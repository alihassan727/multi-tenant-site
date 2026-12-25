// Re-mounts on every route change, so the new page fades in smoothly.
// The animation lives in globals.css and turns off for reduced motion.
export default function Template({ children }) {
  return <div className="page-enter">{children}</div>
}
