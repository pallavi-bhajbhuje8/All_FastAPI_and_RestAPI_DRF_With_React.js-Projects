export default function TypingIndicator({ users }) {
  if (!users || users.length === 0) return null;
  const label = users.length === 1
    ? `${users[0]} is typing`
    : users.length === 2
    ? `${users[0]} and ${users[1]} are typing`
    : `${users.length} people are typing`;

  return (
    <div className="flex items-center gap-2 px-4 py-2 text-slate-500 text-xs font-body">
      <div className="flex gap-1">
        {[0,1,2].map(i => (
          <span
            key={i}
            className="w-1.5 h-1.5 bg-brand-500 rounded-full animate-bounce"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
      <span>{label}</span>
    </div>
  );
}