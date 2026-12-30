import { Navigate, useOutletContext } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import EmptyState from '../components/EmptyState';

// "/" sends you to the last workspace you used, or the first one you belong to
export default function HomePage() {
  const { workspaces } = useOutletContext();
  const savedId = localStorage.getItem('workspaceId');
  const target = workspaces.find((w) => w._id === savedId) || workspaces[0];

  if (target) return <Navigate to={`/w/${target._id}/overview`} replace />;
  return <EmptyState icon={Building2} title="Welcome to TaskSync" text="Open the menu on the left and create your first workspace." />;
}
