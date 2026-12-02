<?php

namespace App\Database;

use Illuminate\Database\Connectors\PostgresConnector;

/**
 * Neon routes connections using SNI. Older libpq builds (e.g. the one
 * bundled with some Windows PHP distributions) do not send SNI, so Neon
 * requires the endpoint ID to be passed explicitly as a connection
 * parameter: `options=endpoint=<endpoint-id>`.
 *
 * When DB_NEON_ENDPOINT is set we append that parameter to the DSN.
 * On servers with a modern libpq the env var can be left empty and this
 * connector behaves exactly like Laravel's default one.
 */
class NeonPostgresConnector extends PostgresConnector
{
    protected function getDsn(array $config)
    {
        $dsn = parent::getDsn($config);

        if (! empty($config['neon_endpoint'])) {
            $dsn .= ';options=endpoint='.$config['neon_endpoint'];
        }

        return $dsn;
    }
}
