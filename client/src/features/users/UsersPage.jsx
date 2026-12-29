import { useState } from 'react';
import { Disclosure, Empty, ErrorText, PageTitle } from '../../components/ui.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import UserCard from './UserCard.jsx';
import UserForm from './UserForm.jsx';

export default function UsersPage() {
  const { user: me } = useAuth();
  const { data: users, error, reload } = useFetch('/users');
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();
  const shown = users?.filter((u) => `${u.fullName} ${u.email} ${u.role}`.toLowerCase().includes(query));

  return (
    <>
      <PageTitle title="Users">
        <input className="input sm:w-64" type="search" aria-label="Search users" placeholder="Search name, email or role"
          value={search} onChange={(e) => setSearch(e.target.value)} />
      </PageTitle>
      {me.role === 'superadmin' && <Disclosure title="Add user"><UserForm onDone={reload} /></Disclosure>}
      <ErrorText>{error}</ErrorText>
      {shown?.length === 0 && <Empty>No users found.</Empty>}
      {shown?.length > 0 && <div className="list">{shown?.map((u) => <UserCard key={u.id} user={u} isSelf={u.id === me.id} canEdit={me.role === 'superadmin'} onChange={reload} />)}</div>}
    </>
  );
}
