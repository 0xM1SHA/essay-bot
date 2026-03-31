// src/db/repositories/user.repository.ts
import { query } from '../index';
import { User } from '../../types';

export class UserRepository {
  async findOrCreate(telegramId: number, username?: string): Promise<User> {
    const existing = await query(
      'SELECT * FROM users WHERE telegram_id = ?',
      [telegramId]
    );
    
    if (Array.isArray(existing) && existing.length > 0) {
      return existing[0] as User;
    }
    
    const result = await query(
      `INSERT INTO users (telegram_id, username) VALUES (?, ?) RETURNING *`,
      [telegramId, username || null]
    );
    
    return (result as any)[0];
  }
  
  async incrementFreeGenerations(telegramId: number): Promise<void> {
    await query(
      `UPDATE users 
       SET free_generations_used = free_generations_used + 1,
           total_generations = total_generations + 1
       WHERE telegram_id = ?`,
      [telegramId]
    );
  }
  
  async getFreeGenerationsUsed(telegramId: number): Promise<number> {
    const result = await query(
      'SELECT free_generations_used FROM users WHERE telegram_id = ?',
      [telegramId]
    );
    
    const rows = result as any[];
    return rows[0]?.free_generations_used || 0;
  }
  
  async getFreeGenerationsLeft(telegramId: number): Promise<number> {
    const used = await this.getFreeGenerationsUsed(telegramId);
    return Math.max(0, 3 - used);
  }
}