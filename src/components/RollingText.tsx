export default function RollingText({ children }: { children: string }) {
  return (
    <span className="roll-text">
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">
        {children.split(" ").map((word, index) => (
          <span key={index}>{index > 0 && " "}<span className="roll-word">
            {Array.from(word, (glyph, letter) => <span className="roll-letter" key={letter}>{glyph}</span>)}
          </span></span>
        ))}
      </span>
    </span>
  );
}
