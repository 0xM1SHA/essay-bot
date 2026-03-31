// src/db/repositories/essay.repository.ts
import { query } from '../index';
import { Essay } from '../../types';

export class EssayRepository {
  async save(essay: Omit<Essay, 'id' | 'createdAt'>): Promise<Essay> {
    const result = await query(
      `INSERT INTO essays (user_id, essay_type, source_text, topic, works_used, content, word_count, is_paid)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       RETURNING *`,
      [
        essay.userId,
        essay.essayType,
        essay.sourceText,
        essay.topic,
        JSON.stringify(essay.worksUsed),
        essay.content,
        essay.wordCount,
        essay.isPaid
      ]
    );
    
    const rows = result as any[];
    return rows[0];
  }
  
  async getByUser(userId: number, limit: number = 10): Promise<Essay[]> {
    const result = await query(
      `SELECT * FROM essays 
       WHERE user_id = ? 
       ORDER BY created_at DESC 
       LIMIT ?`,
      [userId, limit]
    );
    
    const rows = result as any[];
    return rows.map(row => ({
      ...row,
      worksUsed: row.works_used ? JSON.parse(row.works_used) : []
    }));
  }
}