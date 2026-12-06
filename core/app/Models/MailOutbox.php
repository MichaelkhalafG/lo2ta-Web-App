<?php

namespace App\Models;

use App\Enums\MailState;
use Illuminate\Database\Eloquent\Model;

class MailOutbox extends Model
{
    protected $table = 'mail_outbox';

    // A list instead of $guarded (speed pass of 2026-12-06): a guarded model reads the table's columns from the
    // database before its first create in every request.
    protected $fillable = ['to_email', 'to_name', 'locale', 'template', 'payload', 'state', 'attempts', 'last_error', 'available_at', 'sent_at'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'payload' => 'array',
            'state' => MailState::class,
            'attempts' => 'integer',
            'available_at' => 'immutable_datetime',
            'sent_at' => 'immutable_datetime',
        ];
    }
}
