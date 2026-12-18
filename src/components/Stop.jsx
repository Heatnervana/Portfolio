// One stop on the board: text on the left, details on the right, the object in between.
// A stop that changes its content passes a different view for each, so the text fades in again.
export const Stop = ({
  id,
  name,
  level = "h2",
  title,
  titleRef,
  view,
  top,
  left,
  right,
}) => {
  const Heading = level;
  const fade = view ? "stop-swap" : "";
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="stop">
      <div data-panel className="stop-panel">
        {top && (
          <div key={`${view}-top`} data-copy className={`stop-copy stop-top ${fade}`}>
            {top}
          </div>
        )}
        <div key={`${view}-left`} data-copy className={`stop-copy stop-left ${fade}`}>
          <Heading
            id={`${id}-title`}
            ref={titleRef}
            tabIndex={titleRef ? -1 : undefined}
            className="stop-title"
          >
            {/* The name is printed on the board, so it only shows here without 3D. */}
            <span className="board-name">{name}: </span>
            {title}
          </Heading>
          {left}
        </div>
        {right && (
          <div key={`${view}-right`} data-copy className={`stop-copy stop-right ${fade}`}>
            {right}
          </div>
        )}
      </div>
    </section>
  );
};
