<?php
// Minimal SMTP mailer (no Composer). Supports SSL (465) and STARTTLS (587).
declare(strict_types=1);

function send_mail(string $to, string $subject, string $htmlBody, ?string $textBody = null): bool {
  $s = cfg()['smtp'];
  $host = $s['host']; $port = (int)$s['port']; $user = $s['user']; $pass = $s['pass'];
  $from = $s['from']; $fromName = $s['from_name'] ?? 'CSCHRIT';
  $secure = strtolower($s['secure'] ?? 'ssl');

  $transport = ($secure === 'ssl') ? 'ssl://' : '';
  $errno = 0; $errstr = '';
  $fp = @stream_socket_client("{$transport}{$host}:{$port}", $errno, $errstr, 15);
  if (!$fp) { error_log("SMTP connect failed: $errstr"); return false; }
  stream_set_timeout($fp, 15);

  $read = function() use ($fp) {
    $data = '';
    while (!feof($fp)) {
      $line = fgets($fp, 515);
      if ($line === false) break;
      $data .= $line;
      if (isset($line[3]) && $line[3] === ' ') break;
    }
    return $data;
  };
  $write = function($cmd) use ($fp) { fwrite($fp, $cmd . "\r\n"); };

  $read();
  $write("EHLO " . ($_SERVER['SERVER_NAME'] ?? 'localhost')); $read();

  if ($secure === 'tls') {
    $write('STARTTLS'); $read();
    stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT);
    $write("EHLO " . ($_SERVER['SERVER_NAME'] ?? 'localhost')); $read();
  }

  $write('AUTH LOGIN'); $read();
  $write(base64_encode($user)); $read();
  $write(base64_encode($pass));
  $auth = $read();
  if (strpos($auth, '235') !== 0) { error_log("SMTP auth failed: $auth"); fclose($fp); return false; }

  $write("MAIL FROM:<$from>"); $read();
  $write("RCPT TO:<$to>");     $read();
  $write('DATA');              $read();

  $boundary = 'b_' . bin2hex(random_bytes(8));
  $headers  = "From: $fromName <$from>\r\n";
  $headers .= "To: <$to>\r\n";
  $headers .= "Subject: " . $subject . "\r\n";
  $headers .= "MIME-Version: 1.0\r\n";
  $headers .= "Content-Type: multipart/alternative; boundary=\"$boundary\"\r\n";

  $text = $textBody ?? strip_tags($htmlBody);
  $body  = "--$boundary\r\nContent-Type: text/plain; charset=utf-8\r\n\r\n$text\r\n";
  $body .= "--$boundary\r\nContent-Type: text/html; charset=utf-8\r\n\r\n$htmlBody\r\n";
  $body .= "--$boundary--\r\n";

  fwrite($fp, $headers . "\r\n" . $body . "\r\n.\r\n");
  $resp = $read();
  $write('QUIT'); fclose($fp);

  return strpos($resp, '250') === 0;
}
