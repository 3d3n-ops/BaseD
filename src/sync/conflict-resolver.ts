/**
 * Conflict Resolution Strategies
 * Handles data conflicts between local and cloud data
 */

import { Conflict, ConflictStrategy, ConflictResolver } from './types';

export class DefaultConflictResolver implements ConflictResolver {
  canResolve(strategy: ConflictStrategy): boolean {
    return ['last-write-wins', 'field-level-merge'].includes(strategy);
  }

  async resolve(conflict: Conflict): Promise<any> {
    switch (conflict.strategy) {
      case 'last-write-wins':
        return this.resolveLastWriteWins(conflict);
      case 'field-level-merge':
        return this.resolveFieldLevelMerge(conflict);
      default:
        throw new Error(`Unsupported conflict resolution strategy: ${conflict.strategy}`);
    }
  }

  private resolveLastWriteWins(conflict: Conflict): any {
    const localTimestamp = this.extractTimestamp(conflict.localData);
    const cloudTimestamp = this.extractTimestamp(conflict.cloudData);

    // If timestamps are equal, prefer local data
    if (localTimestamp >= cloudTimestamp) {
      return {
        ...conflict.localData,
        _lastModified: Math.max(localTimestamp, cloudTimestamp),
        _syncVersion: (conflict.localData._syncVersion || 0) + 1
      };
    } else {
      return {
        ...conflict.cloudData,
        _lastModified: cloudTimestamp,
        _syncVersion: (conflict.cloudData._syncVersion || 0) + 1
      };
    }
  }

  private resolveFieldLevelMerge(conflict: Conflict): any {
    const localData = { ...conflict.localData };
    const cloudData = { ...conflict.cloudData };
    
    // Merge non-conflicting fields
    const merged = { ...cloudData };
    
    // Add local fields that don't exist in cloud
    for (const [key, value] of Object.entries(localData)) {
      if (!(key in merged)) {
        merged[key] = value;
      } else if (this.isPrimitive(value) && this.isPrimitive(merged[key])) {
        // For primitive values, use last-write-wins
        const localTimestamp = this.extractTimestamp(localData);
        const cloudTimestamp = this.extractTimestamp(cloudData);
        if (localTimestamp >= cloudTimestamp) {
          merged[key] = value;
        }
      }
    }

    // Update metadata
    merged._lastModified = Math.max(
      this.extractTimestamp(localData),
      this.extractTimestamp(cloudData)
    );
    merged._syncVersion = Math.max(
      localData._syncVersion || 0,
      cloudData._syncVersion || 0
    ) + 1;

    return merged;
  }

  private extractTimestamp(data: any): number {
    if (data._lastModified) {
      return data._lastModified;
    }
    if (data.updated_at) {
      return new Date(data.updated_at).getTime();
    }
    if (data.updatedAt) {
      return new Date(data.updatedAt).getTime();
    }
    if (data.created_at) {
      return new Date(data.created_at).getTime();
    }
    if (data.createdAt) {
      return new Date(data.createdAt).getTime();
    }
    return Date.now();
  }

  private isPrimitive(value: any): boolean {
    return value === null || 
           typeof value === 'string' || 
           typeof value === 'number' || 
           typeof value === 'boolean' || 
           typeof value === 'undefined';
  }
}

export class CustomConflictResolver implements ConflictResolver {
  private customResolvers = new Map<ConflictStrategy, (conflict: Conflict) => Promise<any>>();

  canResolve(strategy: ConflictStrategy): boolean {
    return this.customResolvers.has(strategy);
  }

  async resolve(conflict: Conflict): Promise<any> {
    const resolver = this.customResolvers.get(conflict.strategy);
    if (!resolver) {
      throw new Error(`No custom resolver found for strategy: ${conflict.strategy}`);
    }
    return resolver(conflict);
  }

  addResolver(strategy: ConflictStrategy, resolver: (conflict: Conflict) => Promise<any>): void {
    this.customResolvers.set(strategy, resolver);
  }

  removeResolver(strategy: ConflictStrategy): void {
    this.customResolvers.delete(strategy);
  }
}
