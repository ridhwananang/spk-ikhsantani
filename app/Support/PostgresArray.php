<?php

namespace App\Support;

use InvalidArgumentException;

class PostgresArray
{
    /**
     * Parse a PostgreSQL text[] literal, JSON array string, or scalar string into a list of strings.
     *
     * @return list<string>|null
     */
    public static function parse(mixed $value, bool $strictLiteral = false): ?array
    {
        if ($value === null) {
            return null;
        }

        if (is_array($value)) {
            return self::normalizeList($value, emptyAsNull: false);
        }

        if (! is_string($value)) {
            return null;
        }

        $trimmed = trim($value);
        if ($trimmed === '' || strtoupper($trimmed) === 'NULL') {
            return null;
        }

        if (str_starts_with($trimmed, '{')) {
            if (! str_ends_with($trimmed, '}')) {
                if ($strictLiteral) {
                    throw new InvalidArgumentException("Invalid PostgreSQL array literal: {$trimmed}");
                }

                return [$trimmed];
            }

            return self::parseLiteral($trimmed);
        }

        if (str_starts_with($trimmed, '[') && str_ends_with($trimmed, ']')) {
            $decoded = json_decode($trimmed, true);
            if (is_array($decoded)) {
                return self::normalizeList($decoded, emptyAsNull: false);
            }
        }

        return [$trimmed];
    }

    /**
     * Normalize user input (string separated by semicolons/newlines, literal, or array) into a string list.
     *
     * @return list<string>|null
     */
    public static function fromInput(mixed $value, bool $strictLiteral = false): ?array
    {
        if ($value === null) {
            return null;
        }

        if (is_array($value)) {
            return self::normalizeList($value, emptyAsNull: true);
        }

        if (! is_string($value)) {
            return null;
        }

        $trimmed = trim($value);
        if ($trimmed === '' || strtoupper($trimmed) === 'NULL') {
            return null;
        }

        if (str_starts_with($trimmed, '{') || (str_starts_with($trimmed, '[') && str_ends_with($trimmed, ']'))) {
            $parsed = self::parse($trimmed, $strictLiteral);

            return $parsed === [] ? null : $parsed;
        }

        $parts = preg_split('/[;\r\n]+/', $trimmed);
        if ($parts === false) {
            return [$trimmed];
        }

        return self::normalizeList($parts, emptyAsNull: true);
    }

    /**
     * Format a list of strings as a PostgreSQL text[] literal.
     *
     * @param  array<array-key, mixed>|null  $items
     */
    public static function toLiteral(?array $items): ?string
    {
        if ($items === null) {
            return null;
        }

        $normalized = self::normalizeList($items, emptyAsNull: false) ?? [];
        if ($normalized === []) {
            return '{}';
        }

        $escaped = array_map(static function (string $item): string {
            $safe = str_replace(['\\', '"'], ['\\\\', '\"'], $item);

            return '"'.$safe.'"';
        }, $normalized);

        return '{'.implode(',', $escaped).'}';
    }

    /**
     * Format a list of strings for human-readable display or CSV export.
     *
     * @param  array<array-key, mixed>|null  $items
     */
    public static function toDisplayString(?array $items, string $separator = '; '): ?string
    {
        if ($items === null) {
            return null;
        }

        $normalized = self::normalizeList($items, emptyAsNull: true);
        if ($normalized === null) {
            return null;
        }

        return implode($separator, $normalized);
    }

    /**
     * @return list<string>
     */
    private static function parseLiteral(string $literal): array
    {
        $inner = substr($literal, 1, -1);
        if (trim($inner) === '') {
            return [];
        }

        $items = [];
        $length = strlen($inner);
        $buffer = '';
        $inQuotes = false;
        $wasQuoted = false;
        $escaping = false;

        for ($i = 0; $i < $length; $i++) {
            $char = $inner[$i];

            if ($escaping) {
                $buffer .= $char;
                $escaping = false;

                continue;
            }

            if ($inQuotes) {
                if ($char === '\\') {
                    $escaping = true;

                    continue;
                }

                if ($char === '"') {
                    if ($i + 1 < $length && $inner[$i + 1] === '"') {
                        $buffer .= '"';
                        $i++;

                        continue;
                    }

                    $inQuotes = false;

                    continue;
                }

                $buffer .= $char;

                continue;
            }

            if ($char === '"' && trim($buffer) === '') {
                $inQuotes = true;
                $wasQuoted = true;
                $buffer = '';

                continue;
            }

            if ($char === ',') {
                $item = self::finalizeLiteralElement($buffer, $wasQuoted);
                if ($item !== null) {
                    $items[] = $item;
                }
                $buffer = '';
                $wasQuoted = false;

                continue;
            }

            $buffer .= $char;
        }

        $last = self::finalizeLiteralElement($buffer, $wasQuoted);
        if ($last !== null) {
            $items[] = $last;
        }

        return $items;
    }

    private static function finalizeLiteralElement(string $raw, bool $wasQuoted): ?string
    {
        $trimmed = trim($raw);

        if (! $wasQuoted && ($trimmed === '' || strtoupper($trimmed) === 'NULL')) {
            return null;
        }

        if ($trimmed === '') {
            return null;
        }

        return $trimmed;
    }

    /**
     * @param  array<array-key, mixed>  $values
     * @return list<string>|null
     */
    private static function normalizeList(array $values, bool $emptyAsNull): ?array
    {
        $result = [];

        foreach ($values as $value) {
            if (! is_string($value) && ! is_int($value) && ! is_float($value)) {
                continue;
            }

            $trimmed = trim((string) $value);
            if ($trimmed !== '') {
                $result[] = $trimmed;
            }
        }

        if ($emptyAsNull && $result === []) {
            return null;
        }

        return $result;
    }
}
