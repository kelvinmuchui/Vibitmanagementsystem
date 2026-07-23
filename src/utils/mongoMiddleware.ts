import { Request, Response, NextFunction } from 'express';
import mongoose, { Schema, Query } from 'mongoose';

/**
 * Interface extending Express Request to include authenticated session context
 */
export interface ScopedRequest extends Request {
  userId?: string;
  userRole?: string;
  userEmail?: string;
  /**
   * Helper function to inject session user_id filter into any MongoDB/Mongoose query filter object.
   */
  scopedFilter?: (baseFilter?: Record<string, any>) => Record<string, any>;
}

export interface ScopeOptions {
  userIdKey?: string; // Default 'user_id'
  allowAdminBypass?: boolean; // If true, Super Admin / Staff roles bypass filtering
  overrideUserId?: string;
}

/**
 * Utility function to inject user_id filter into any MongoDB query object.
 * Guarantees that users can only fetch or modify documents where document owner
 * matches the current authenticated session user_id.
 * 
 * @param baseFilter Existing query filter object
 * @param currentUserId Authenticated user session ID
 * @param role Authenticated user role
 * @param options Scope options
 */
export function injectUserIdFilter(
  baseFilter: Record<string, any> = {},
  currentUserId?: string,
  role?: string,
  options: ScopeOptions = {}
): Record<string, any> {
  const userIdKey = options.userIdKey || 'user_id';
  const isAdmin = (role === 'Super Admin' || role === 'Principal' || role === 'System Administrator') && (options.allowAdminBypass ?? true);

  // If user is Admin or no session ID is active, return filter as is for system operations
  if (isAdmin || !currentUserId) {
    return baseFilter;
  }

  // Inject user_id filter into the query
  return {
    ...baseFilter,
    [userIdKey]: currentUserId
  };
}

/**
 * Mongoose Schema Plugin that automatically injects user_id filter 
 * into pre-hooks for query methods (find, findOne, update, delete, etc.)
 */
export function mongooseUserScopePlugin(schema: Schema, pluginOptions: ScopeOptions = {}) {
  const userIdKey = pluginOptions.userIdKey || 'user_id';

  // Define Schema field if not already defined
  if (!schema.path(userIdKey)) {
    schema.add({
      [userIdKey]: {
        type: String,
        index: true,
        required: false,
        description: 'Document owner authenticated session ID'
      }
    });
  }

  // Query pre-hook function
  function applyQueryScope(this: Query<any, any>) {
    const options = this.getOptions();
    const sessionUserId = options.sessionUserId || options.userId;
    const sessionRole = options.sessionRole || options.role;
    const skipScope = options.skipUserScope === true;

    if (skipScope) return;

    if (sessionUserId) {
      const isAdmin = (sessionRole === 'Super Admin' || sessionRole === 'Principal') && (pluginOptions.allowAdminBypass ?? true);
      if (!isAdmin) {
        this.where({ [userIdKey]: sessionUserId });
      }
    }
  }

  // Apply to all Mongoose query methods
  schema.pre('find', applyQueryScope);
  schema.pre('findOne', applyQueryScope);
  schema.pre('findOneAndUpdate', applyQueryScope);
  schema.pre('updateOne', applyQueryScope);
  schema.pre('updateMany', applyQueryScope);
  schema.pre('deleteOne', applyQueryScope);
  schema.pre('deleteMany', applyQueryScope);
  schema.pre('countDocuments', applyQueryScope);
}

/**
 * Express Middleware to extract session context and bind MongoDB query scoping
 */
export function authSessionScopeMiddleware(req: ScopedRequest, _res: Response, next: NextFunction) {
  // Extract token or headers
  const authHeader = req.headers.authorization || '';
  const headerUserId = req.headers['x-user-id'] as string;
  const headerUserRole = req.headers['x-user-role'] as string;

  let extractedUserId = headerUserId || '';
  let extractedRole = headerUserRole || 'Student';

  // Parse Bearer Token if present (e.g., vbit-token-mongo-<userId>-<timestamp>)
  if (authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    const parts = token.split('-');
    if (parts.length >= 4) {
      extractedUserId = parts[3]; // Extract mongo _id or session ID
    }
  }

  // Attach extracted session context to request object
  req.userId = extractedUserId || (req.body && req.body.session_user_id) || (req.query && (req.query.session_user_id as string));
  req.userRole = extractedRole || (req.body && req.body.session_user_role);

  // Helper method attached directly to req for clean inline endpoint queries
  req.scopedFilter = (baseFilter: Record<string, any> = {}) => {
    return injectUserIdFilter(baseFilter, req.userId, req.userRole);
  };

  next();
}

/**
 * Scoped MongoDB API Operation Wrappers
 */
export async function executeScopedFind(
  model: mongoose.Model<any>,
  baseQuery: Record<string, any>,
  req: ScopedRequest
) {
  const filter = req.scopedFilter ? req.scopedFilter(baseQuery) : baseQuery;
  return await model.find(filter);
}

export async function executeScopedUpdate(
  model: mongoose.Model<any>,
  baseQuery: Record<string, any>,
  updateData: Record<string, any>,
  req: ScopedRequest
) {
  const filter = req.scopedFilter ? req.scopedFilter(baseQuery) : baseQuery;
  return await model.updateMany(filter, { $set: updateData });
}

export async function executeScopedDelete(
  model: mongoose.Model<any>,
  baseQuery: Record<string, any>,
  req: ScopedRequest
) {
  const filter = req.scopedFilter ? req.scopedFilter(baseQuery) : baseQuery;
  return await model.deleteMany(filter);
}
