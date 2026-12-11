import type { Access } from 'payload'

// Editorial staff = users who log in to the admin panel (collection "users").
// App users (collection "app-users") never get direct access to Payload's REST API;
// they only use the /api/mobile/* endpoints, which check ownership in code.
export const isStaff: Access = ({ req }) => req.user?.collection === 'users'

// Admin role inside the editorial team.
export const isAdmin: Access = ({ req }) => req.user?.collection === 'users' && req.user.role === 'admin'
