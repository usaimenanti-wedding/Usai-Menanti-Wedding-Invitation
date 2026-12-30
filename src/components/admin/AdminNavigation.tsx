import { createContext, useContext } from "react";

export const AdminNavigationContext = createContext({
  expanded: false,
  controls: "admin-sidebar",
  toggle: () => {},
});
export const useAdminNavigation = () => useContext(AdminNavigationContext);
