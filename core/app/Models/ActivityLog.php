<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Append-only: rows are written by App\Support\Activity\ActivityLogger and never edited.
 */
class ActivityLog extends Model
{
    public const UPDATED_AT = null;

    protected $table = 'activity_log';

    // A list instead of $guarded (speed pass of 2026-12-06): a guarded model reads the table's columns from the
    // database before its first create in every request, and a line is written on most actions.
    protected $fillable = ['actor_type', 'actor_id', 'action', 'subject_type', 'subject_id', 'before', 'after', 'reason', 'ip', 'created_at'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'before' => 'array',
            'after' => 'array',
            'created_at' => 'immutable_datetime',
        ];
    }
}
