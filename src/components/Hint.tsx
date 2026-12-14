import { Icon } from './Icon';

/** The "Xem gợi ý" box under a scenario turn. */
export function Hint({ text }: { text: string }) {
  return (
    <p className="hint">
      <Icon name="lightbulb" size={18} />
      <span>{text}</span>
    </p>
  );
}
