import type { RunRequest } from './protocol.ts';
export const MAX_SOURCE = 128 * 1024;
export const MAX_OUTPUT = 64 * 1024;
export const TIMEOUT = 3000;
export const INIT_TIMEOUT = 65000;
export const disabledFunctions = [
 'exec','system','shell_exec','passthru','proc_open','proc_get_status','proc_terminate','proc_close','popen','pclose','pcntl_exec','pcntl_fork',
 'curl_exec','curl_multi_exec','fsockopen','pfsockopen','stream_socket_client','stream_socket_server','stream_socket_accept','socket_create','socket_connect','socket_sendto','socket_create_listen','socket_import_stream','gethostbyname','gethostbynamel','gethostbyaddr','stream_socket_sendto','stream_socket_recvfrom','socket_send','socket_write','socket_bind','socket_listen','socket_accept','curl_init','curl_multi_init','stream_socket_enable_crypto','ftp_connect','ftp_ssl_connect','ftp_login','ldap_connect','mysqli_connect','pcntl_signal','posix_kill','posix_mkfifo','proc_nice','dns_get_record','checkdnsrr','getmxrr','mail','dl','putenv','getenv','phpinfo','ini_set','ini_alter','ini_restore','set_time_limit','wp_php_register_file_protocol','post_message_to_js'
].join(',');
export const iniEntries = {
 auto_prepend_file:'', auto_append_file:'', display_errors:'stderr', html_errors:'0', log_errors:'0', error_reporting:'E_ALL', memory_limit:'64M',
 max_execution_time:'2', max_input_time:'2', allow_url_fopen:'0', allow_url_include:'0',
 file_uploads:'0', 'ffi.enable':'false', open_basedir:'/lab:/tmp', disable_functions:disabledFunctions,
 'opcache.enable':'0', 'opcache.enable_cli':'0', output_buffering:'4096'
};
const phpString = (value:string) => "'" + value.replaceAll('\\','\\\\').replaceAll("'", "\\'") + "'";
export function makeHarness(request:RunRequest, solutionPath='/lab/solution.php'):string {
  const json = phpString(JSON.stringify(request.input ?? null));
  return '<?php\n$input = json_decode('+json+', true, 512, JSON_THROW_ON_ERROR);\n' +
    '$_GET = is_array($input) ? ($input["get"] ?? []) : [];\n'+
    '$_POST = is_array($input) ? ($input["post"] ?? []) : [];\n'+
    '$_SERVER = ["REQUEST_METHOD" => is_array($input) ? ($input["method"] ?? "GET") : "GET", "REQUEST_URI" => "/lab/local", "HTTP_HOST" => "lab.local"];\n'+
    'require '+phpString(solutionPath)+';\n'+
    (request.invoke ? 'echo json_encode(('+request.invoke+'), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);\n' : '');
}
export function normalizeCode(code:string) {
  return /^\s*<\?php(?:\s|$)/.test(code) ? code : '<?php\n'+code;
}
