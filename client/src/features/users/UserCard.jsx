import { Pencil } from 'lucide-react';
import { useState } from 'react';
import { api } from '../../api/client.js';
import { Badge, ErrorText } from '../../components/ui.jsx';
import { canManage } from '../../config/constants.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useAction } from '../../hooks/useAction.js';
import UserForm from './UserForm.jsx';

export default function UserCard({ user, isSelf, onChange }) {
  const [editing, setEditing] = useState(false);
  const { busy, error, run } = useAction();
  const { user: me } = useAuth();
  const editable = isSelf || canManage(me, user.role);

  const toggle = () => run(async () => {
    await api.patch(`/users/${user.id}`, { active: !user.active });
    await onChange();
  });

  return (
    <article className="row">
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full border border-line bg-canvas font-extrabold">
          {user.fullName[0].toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <h2>{user.fullName}</h2>
          <p className="text-sm text-muted">{user.email}{user.phone && ` · ${user.phone}`}</p>
        </div>
        <div className="flex flex-col items-end gap-1 sm:flex-row">
          <Badge>{user.role}</Badge>
          {!user.active && <Badge solid>disabled</Badge>}
        </div>
      </div>

      {editable && (
        <div className="flex flex-wrap items-start gap-2">
          <button className="btn btn-outline" onClick={() => setEditing(!editing)} aria-expanded={editing}>
            <Pencil className="size-4" /> {editing ? 'Close' : 'Edit'}
          </button>
          {!isSelf && (
            <button className="btn btn-outline" disabled={busy} onClick={toggle}>{user.active ? 'Disable' : 'Enable'}</button>
          )}
        </div>
      )}

      {editing && <UserForm user={user} onDone={() => { setEditing(false); onChange(); }} onCancel={() => setEditing(false)} />}
      <ErrorText>{error}</ErrorText>
    </article>
  );
}
