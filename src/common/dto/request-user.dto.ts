/**
 * Shape of the user object attached to every authenticated request.
 * Set by JwtStrategy.validate() and injected by @CurrentUser() decorator.
 */
export interface RequestUser {
  userId:    string;
  email:     string;
  companyId: string;
  role:      string;
  name:      string;
}
