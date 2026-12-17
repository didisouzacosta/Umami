// Página SDKs de Conexões (UMI-35, L12.2): os exemplos de código de cada cartão. O snippet do cartão
// "Site" não está aqui: sai do `getTrackingCode` (`src/lib/tracking-code.ts`), pelo `useTrackingCode`,
// igual ao das configurações do site.
//
// Os códigos não são traduzidos; os nomes de exemplo ("cadastro", "abriu_o_app"…) ficam como no layout.

/** Endereço do Umami para os SDKs: a origem e o `BASE_PATH`, sem barra no fim. */
export function getHostUrl(origin: string, basePath = '') {
  return `${origin}${basePath}`.replace(/\/+$/, '');
}

/** O endpoint de coleta, o mesmo que o script usa. */
export function getSendUrl(hostUrl: string) {
  return `${hostUrl}/api/send`;
}

/** Nomes que não se traduzem: linguagens, ferramentas e protocolos dos cartões. */
export const SDK_NAMES = {
  javascript: 'JavaScript',
  node: 'Node.js',
  npm: 'npm',
  http: 'HTTP',
  swift: 'Swift',
  kotlin: 'Kotlin',
} as const;

/** Atributos do `<script>` explicados na tabela "Opções do script". */
export const SCRIPT_OPTIONS = ['data-domains', 'data-exclude-search', 'data-tag'] as const;

export type ScriptOption = (typeof SCRIPT_OPTIONS)[number];

export const EVENTS_HTML_EXAMPLE = `<button data-umami-event="cadastro" data-umami-event-plano="pro">
  Criar conta
</button>`;

export const EVENTS_JS_EXAMPLE = `umami.track('cadastro', { plano: 'pro' });`;

export const NODE_INSTALL = 'npm install @umami/node';

export const NODE_DOCS_URL = 'https://www.npmjs.com/package/@umami/node';

export function getNodeExample({ websiteId, hostUrl }: { websiteId: string; hostUrl: string }) {
  return `import umami from '@umami/node';

umami.init({
  websiteId: '${websiteId}',
  hostUrl: '${hostUrl}',
});

await umami.track({ url: '/checkout', name: 'compra' });`;
}

export interface AppExampleOptions {
  sendUrl: string;
  websiteId: string;
}

/** iOS: o `userAgentDoNavegador` é o do WKWebView, como diz o alerta abaixo do bloco. */
export function getSwiftExample({ sendUrl, websiteId }: AppExampleOptions) {
  return `var request = URLRequest(url: URL(string: "${sendUrl}")!)
request.httpMethod = "POST"
request.setValue("application/json", forHTTPHeaderField: "Content-Type")
request.setValue(userAgentDoNavegador, forHTTPHeaderField: "User-Agent")
request.httpBody = try JSONSerialization.data(withJSONObject: [
  "type": "event",
  "payload": [
    "website": "${websiteId}",
    "hostname": "app.exemplo.com.br",
    "url": "/inicio",
    "name": "abriu_o_app",
    "language": Locale.current.identifier
  ]
])
_ = try await URLSession.shared.data(for: request)`;
}

/** Android, sem biblioteca externa: `org.json` e `HttpURLConnection` numa thread fora da principal. */
export function getKotlinExample({ sendUrl, websiteId }: AppExampleOptions) {
  return `val body = JSONObject()
  .put("type", "event")
  .put("payload", JSONObject()
    .put("website", "${websiteId}")
    .put("hostname", "app.exemplo.com.br")
    .put("url", "/inicio")
    .put("name", "abriu_o_app")
    .put("language", Locale.getDefault().toLanguageTag()))

thread {
  val connection = URL("${sendUrl}").openConnection() as HttpURLConnection
  connection.requestMethod = "POST"
  connection.doOutput = true
  connection.setRequestProperty("Content-Type", "application/json")
  connection.setRequestProperty("User-Agent", WebSettings.getDefaultUserAgent(context))
  connection.outputStream.use { it.write(body.toString().toByteArray()) }
  connection.responseCode
  connection.disconnect()
}`;
}
