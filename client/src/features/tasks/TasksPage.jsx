import { useState } from 'react';
import { Disclosure, Empty, ErrorText, Options, PageTitle } from '../../components/ui.jsx';
import { TASK_STATUSES } from '../../config/constants.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import TaskCard from './TaskCard.jsx';
import TaskForm from './TaskForm.jsx';

export default function TasksPage() {
  const { user } = useAuth();
  const canManage = ['superadmin', 'admin'].includes(user.role);
  const { data: tasks, error, reload } = useFetch('/tasks');
  const [status, setStatus] = useState('');
  const shown = tasks?.filter((t) => !status || t.status === status);

  return (
    <>
      <PageTitle title="Tasks">
        <select className="input w-auto" aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <Options items={TASK_STATUSES} />
        </select>
      </PageTitle>
      {canManage && <Disclosure title="New task"><TaskForm onDone={reload} /></Disclosure>}
      <ErrorText>{error}</ErrorText>
      {shown?.length === 0 && <Empty>No tasks here.</Empty>}
      {shown?.length > 0 && <div className="list">{shown?.map((t) => <TaskCard key={t._id} task={t} canManage={canManage} onChange={reload} />)}</div>}
    </>
  );
}
