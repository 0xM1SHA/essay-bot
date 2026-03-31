// src/db/repositories/session.repository.ts
import { query } from '../index';
import { UserSession } from '../../types';

export class SessionRepository {
  async get(userId: number): Promise<UserSession> {
    const result = await query(
      `SELECT * FROM user_sessions WHERE user_id = ?`,
      [userId]
    );
    
    const rows = result as any[];
    
    if (rows.length === 0) {
      return {
        userId,
        essayType: null,
        step: 'idle',
        sourceText: null,
        topic: null,
        works: [],
        updatedAt: new Date()
      };
    }
    
    const row = rows[0];
    return {
      userId: row.user_id,
      essayType: row.essay_type,
      step: row.step,
      sourceText: row.source_text,
      topic: row.topic,
      works: row.works ? JSON.parse(row.works) : [],
      updatedAt: row.updated_at
    };
  }
  
  async update(userId: number, data: Partial<UserSession>): Promise<void> {
    const current = await this.get(userId);
    
    const essayType = data.essayType !== undefined ? data.essayType : current.essayType;
    const step = data.step !== undefined ? data.step : current.step;
    const sourceText = data.sourceText !== undefined ? data.sourceText : current.sourceText;
    const topic = data.topic !== undefined ? data.topic : current.topic;
    const works = data.works !== undefined ? data.works : current.works;
    
    await query(
      `INSERT INTO user_sessions (user_id, essay_type, step, source_text, topic, works)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         essay_type = VALUES(essay_type),
         step = VALUES(step),
         source_text = VALUES(source_text),
         topic = VALUES(topic),
         works = VALUES(works),
         updated_at = CURRENT_TIMESTAMP`,
      [userId, essayType, step, sourceText, topic, JSON.stringify(works)]
    );
  }
  
  async clear(userId: number): Promise<void> {
    await query(
      `UPDATE user_sessions 
       SET essay_type = NULL, step = 'idle', source_text = NULL, topic = NULL, works = '[]'
       WHERE user_id = ?`,
      [userId]
    );
  }
}