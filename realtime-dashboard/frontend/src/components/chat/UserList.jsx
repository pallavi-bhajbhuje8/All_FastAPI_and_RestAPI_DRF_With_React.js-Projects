import clsx from 'clsx';

export default function UserList({ users, onlineIds }) {
  return (
    <div className="space-y-1">
      <p className="text-xs text-slate-600 font-display font-semibold uppercase tracking-widest px-2 mb-3">
        Members — {users.length}
      </p>
      {users.map(user => (
        <div key={user.id} className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg hover:bg-white/[0.04] transition-colors">
          <div className="relative shrink-0">
            <img
              src={user.avatar || `https://i.pravatar.cc/40?img=${user.id}`}
              alt={user.name}
              className="w-7 h-7 rounded-full object-cover border border-white/10"
            />
            <span className={clsx(
              'absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-surface-950',
              user.is_online ? 'bg-brand-500' : 'bg-slate-600'
            )} />
          </div>
          <span className={clsx(
            'text-xs font-body truncate',
            user.is_online ? 'text-slate-300' : 'text-slate-600'
          )}>{user.name}</span>
        </div>
      ))}
    </div>
  );
}