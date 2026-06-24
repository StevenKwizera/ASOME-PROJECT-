import React from 'react';
import RequirePermission from './RequirePermission';
import { getRoutePermission } from '../../config/routes';

interface Props {
  path: string;
  children: React.ReactNode;
}

const RoleRoute: React.FC<Props> = ({ path, children }) => {
  const rule = getRoutePermission(path);
  if (!rule) return <>{children}</>;
  return (
    <RequirePermission permission={rule.permission} anyOf={rule.anyOf}>
      {children}
    </RequirePermission>
  );
};

export default RoleRoute;
