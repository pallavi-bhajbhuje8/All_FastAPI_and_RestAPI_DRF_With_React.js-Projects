import { formatTime } from '../../utils/formatters';
import { FileText } from 'lucide-react';
import clsx from 'clsx';

export default function MessageBubble({ message, isOwn, showAvatar }) {
  const { sender, content, timestamp, msg_type, file_url } = message;

  return (
    <div className={clsx('flex items-end gap-2.5 group', isOwn ? 'flex-row-reverse' : 'flex-row')}>
      {/* Avatar */}
      {showAvatar ? (
        <img
          src={sender?.avatar || `https://i.pravatar.cc/40?img=${sender?.id || 1}`}
          alt={sender?.name}
          className="w-8 h-8 rounded-full border border-white/10 object-cover shrink-0"
        />
      ) : <div className="w-8 shrink-0" />}

      {/* Bubble */}
      <div className={clsx('max-w-[70%] space-y-1', isOwn ? 'items-end' : 'items-start', 'flex flex-col')}>
        {showAvatar && !isOwn && (
          <span className="text-xs text-slate-500 font-body ml-1">{sender?.name}</span>
        )}

        <div className={clsx(
          'px-4 py-2.5 rounded-2xl text-sm font-body leading-relaxed',
          isOwn
            ? 'bg-brand-500 text-white rounded-br-sm'
            : 'glass text-slate-100 rounded-bl-sm'
        )}>
          {msg_type === 'image' && file_url ? (
            <img src={file_url} alt="shared" className="rounded-lg max-w-full max-h-48 object-cover" />
          ) : msg_type === 'file' && file_url ? (
            <a href={file_url} className="flex items-center gap-2 text-blue-300 hover:underline">
              <FileText className="w-4 h-4" /> {content}
            </a>
          ) : (
            <span>{content}</span>
          )}
        </div>

        <span className={clsx('text-xs text-slate-600 font-mono px-1', isOwn ? 'text-right' : 'text-left')}>
          {formatTime(timestamp)}
        </span>
      </div>
    </div>
  );
}