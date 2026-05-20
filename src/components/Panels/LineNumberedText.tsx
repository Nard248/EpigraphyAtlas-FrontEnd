import './LineNumberedText.css';

interface LineNumberedTextProps {
  text: string;
  className?: string;
  armenian?: boolean;
}

/**
 * Renders multi-line text with line numbers in the left margin.
 * Splits on newlines and numbers each line starting from 1.
 */
export function LineNumberedText({ text, className = '', armenian = false }: LineNumberedTextProps) {
  const lines = text.split('\n').filter((line, i, arr) => {
    // Keep all lines except trailing empty ones
    if (i === arr.length - 1 && line.trim() === '') return false;
    return true;
  });

  if (lines.length === 0) return null;

  return (
    <div className={`line-numbered-text ${className}`}>
      {lines.map((line, i) => (
        <div key={i} className="numbered-line">
          <span className="line-number">{i + 1}</span>
          <span className={`line-content ${armenian ? 'armenian-text' : ''}`}>
            {line || '\u00A0'}
          </span>
        </div>
      ))}
    </div>
  );
}
