import { useEffect, useId, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSuggestQuery } from '../../hooks/queries';
import { hitPath, kindLabel } from '../../utils/search';
import './SearchBox.css';

interface SearchBoxProps {
  initialValue?: string;
  onSubmit: (q: string) => void;
  placeholder?: string;
  variant?: 'page' | 'hero';
  autoFocus?: boolean;
}

/**
 * The atlas search box. Submitting searches everything; while typing, names that begin with the
 * letters so far (in any spelling: "gand" finds Գանձասար) are offered and lead straight to the
 * record.
 */
export function SearchBox({
  initialValue = '', onSubmit, placeholder, variant = 'page', autoFocus = false,
}: SearchBoxProps) {
  const [value, setValue] = useState(initialValue);
  const [lastInitial, setLastInitial] = useState(initialValue);
  if (initialValue !== lastInitial) {          // the address changed (Back, a link): follow it
    setLastInitial(initialValue);
    setValue(initialValue);
  }
  const [typed, setTyped] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const navigate = useNavigate();
  const listId = useId();
  const wrapper = useRef<HTMLFormElement>(null);

  // ask for suggestions once typing pauses
  useEffect(() => {
    const timer = window.setTimeout(() => setTyped(value), 200);
    return () => window.clearTimeout(timer);
  }, [value]);
  const { data } = useSuggestQuery(open ? typed : '');
  const suggestions = open && typed.trim().length >= 2 ? data?.results ?? [] : [];

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (wrapper.current && !wrapper.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const submit = () => {
    setOpen(false);
    onSubmit(value.trim());
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!suggestions.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (i + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
    } else if (e.key === 'Escape') {
      setOpen(false);
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault();
      setOpen(false);
      navigate(hitPath(suggestions[active]));
    }
  };

  return (
    <form
      ref={wrapper}
      role="search"
      className={`search-box search-box--${variant}`}
      onSubmit={(e) => { e.preventDefault(); submit(); }}
    >
      <input
        type="search"
        value={value}
        onChange={(e) => { setValue(e.target.value); setOpen(true); setActive(-1); }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        placeholder={placeholder ?? 'Search inscriptions, places, monuments, names…'}
        aria-label="Search the atlas"
        role="combobox"
        aria-expanded={suggestions.length > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        autoFocus={autoFocus}
        spellCheck={false}
        autoComplete="off"
      />
      <button type="submit" className="search-box__submit">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
        </svg>
        <span>Search</span>
      </button>
      {suggestions.length > 0 && (
        <ul className="search-box__suggestions" role="listbox" id={listId}>
          {suggestions.map((s, i) => (
            <li
              key={`${s.kind}:${s.id}`}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              className={i === active ? 'is-active' : undefined}
              onMouseDown={(e) => { e.preventDefault(); setOpen(false); navigate(hitPath(s)); }}
              onMouseEnter={() => setActive(i)}
            >
              <span className="search-box__kind">{kindLabel(s.kind)}</span>
              <span className="search-box__title">{s.title}</span>
              {s.subtitle && <span className="search-box__subtitle">{s.subtitle}</span>}
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}

export default SearchBox;
