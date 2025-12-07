/**
 * LRU Cache implementation for parsed RRULE objects
 */

import type { RRuleOptions } from './types';

interface CacheNode {
  key: string;
  value: RRuleOptions;
  prev: CacheNode | null;
  next: CacheNode | null;
}

export class LRUCache {
  private capacity: number;
  private cache: Map<string, CacheNode>;
  private head: CacheNode | null = null;
  private tail: CacheNode | null = null;

  constructor(capacity: number = 100) {
    this.capacity = capacity;
    this.cache = new Map();
  }

  /**
   * Get value from cache
   */
  get(key: string): RRuleOptions | null {
    const node = this.cache.get(key);
    if (!node) {
      return null;
    }

    // Move to front (most recently used)
    this.moveToFront(node);
    return node.value;
  }

  /**
   * Put value into cache
   */
  set(key: string, value: RRuleOptions): void {
    const existingNode = this.cache.get(key);
    if (existingNode) {
      // Update existing node
      existingNode.value = value;
      this.moveToFront(existingNode);
      return;
    }

    // Create new node
    const newNode: CacheNode = {
      key,
      value,
      prev: null,
      next: null,
    };

    this.cache.set(key, newNode);
    this.addToFront(newNode);

    // Evict least recently used if over capacity
    if (this.cache.size > this.capacity) {
      this.evictLRU();
    }
  }

  /**
   * Clear the cache
   */
  clear(): void {
    this.cache.clear();
    this.head = null;
    this.tail = null;
  }

  /**
   * Get cache size
   */
  size(): number {
    return this.cache.size;
  }

  private moveToFront(node: CacheNode): void {
    if (node === this.head) {
      return;
    }

    // Remove from current position
    if (node.prev) {
      node.prev.next = node.next;
    }
    if (node.next) {
      node.next.prev = node.prev;
    }
    if (node === this.tail) {
      this.tail = node.prev;
    }

    // Add to front
    node.prev = null;
    node.next = this.head;
    if (this.head) {
      this.head.prev = node;
    }
    this.head = node;

    if (!this.tail) {
      this.tail = node;
    }
  }

  private addToFront(node: CacheNode): void {
    node.prev = null;
    node.next = this.head;

    if (this.head) {
      this.head.prev = node;
    }
    this.head = node;

    if (!this.tail) {
      this.tail = node;
    }
  }

  private evictLRU(): void {
    if (!this.tail) {
      return;
    }

    const lruNode = this.tail;
    this.cache.delete(lruNode.key);

    if (lruNode.prev) {
      lruNode.prev.next = null;
      this.tail = lruNode.prev;
    } else {
      this.head = null;
      this.tail = null;
    }
  }
}
