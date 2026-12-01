#!/usr/bin/env ruby
# Gera uma pasta limpa do jogo para portais (CrazyGames), a partir do mesmo código do site.
# Não precisa do Jekyll: o HTML só perde o front matter e o include de analytics e anúncios.

require "fileutils"
require "pathname"
require "rbconfig"
require "json"
require "yaml"

source_game = Pathname(__dir__).expand_path
platforms = YAML.safe_load(source_game.join("platforms.yml").read)
# Segredos (Game IDs) ficam em platforms.local.yml, que o git ignora: "plataforma: { game_id: ... }". A variável GAME_ID_NOME também vale.
local_file = source_game.join("platforms.local.yml")
(local_file.exist? ? YAML.safe_load(local_file.read) || {} : {}).each { |key, cfg| (platforms[key] ||= {}).merge!(cfg) }
platforms.each { |key, cfg| cfg["game_id"] = ENV["GAME_ID_#{key.upcase}"] if ENV["GAME_ID_#{key.upcase}"] }

# --- PLATAFORMA ---
# Sem argumento: pacote limpo em standalone-build/ (sem SDK). --platform=NOME: pacote com o SDK daquele portal em
# platform-builds/NOME/ + platform-builds/NOME.zip. --platform=all gera todos. --list mostra os nomes.
platform_arg = ARGV.find { |a| a.start_with?("--platform=") }&.split("=", 2)&.last
platform_arg ||= ARGV[ARGV.index("--platform") + 1] if ARGV.include?("--platform")
if ARGV.include?("--list")
  puts "Plataformas (--platform=NOME ou --platform=all):"
  platforms.each { |key, cfg| puts "  #{key.ljust(14)} #{cfg['title']}" }
  exit
end
if platform_arg == "all"
  platforms.each_key do |key|
    system(RbConfig.ruby, __FILE__, "--platform=#{key}") || abort("Falhou: #{key}")
  end
  exit
end
# --demo: versão de demonstração (itch.io), até a onda 3 (o chefe Azael, fim da tela 1), com a marca DEMO e o aviso de fim (js/platform/demo.js).
# Sai em standalone-build-demo/ + .zip. --demo-url=ENDEREÇO: mostra o botão "jogo completo" apontando para lá; sem ele, o aviso só diz que é preciso adquirir o jogo (sem botão).
demo = ARGV.include?("--demo")
demo_url = ARGV.find { |a| a.start_with?("--demo-url=") }&.split("=", 2)&.last.to_s
DEMO_LAST_SCREEN = 0
platform = platform_arg && (platforms[platform_arg] || abort("Plataforma desconhecida: #{platform_arg}. Use --list."))
if platform
  build_output = source_game.join("platform-builds", platform_arg)
else
  build_output = source_game.join(demo ? "standalone-build-demo" : "standalone-build")
end
build_output = source_game.join("platform-builds", "#{platform_arg}-demo") if platform && demo
marker = build_output.join(".generated-by-last-torch-build")

if build_output.exist? && !marker.file?
  abort "Refusing to overwrite #{build_output}: it is not marked as generated output."
end

html = source_game.join("last_torch.html").read
html = html.sub(/\A---\n.*?\n---\n/m, "")
html = html.gsub(/^[ \t]*<!-- Google Analytics.*?-->\n/, "")
html = html.gsub(/^[ \t]*\{% include head-resources\.html %\}\n/, "")

# Lista os módulos de uma vez: sem isso o navegador só descobre cada import depois de baixar quem o importa
# (cerca de 10% mais rápido até o PLAY acender, em HTTP/2 e rede lenta).
entry = source_game.join("js/game.js")
modules = [entry]
modules.each do |path|
  path.read.scan(/(?:from|import)\s+['"](\.[^'"]+)['"]/).flatten.each do |target|
    resolved = path.dirname.join(target).cleanpath
    modules << resolved unless modules.include?(resolved)
  end
end

# Junta todos os módulos em UM arquivo (esbuild): são ~290 pedidos de rede, e no 4G cada um custa uma ida e volta.
# Sem o esbuild o pacote sai como antes (módulos soltos + modulepreload). Onde achar: variável ESBUILD, o PATH ou download automático.
# Não achou? Baixa uma vez (versão fixa, do registro npm) para ~/.cache/last_torch/ e reaproveita nas próximas.
ESBUILD_VERSION = "0.25.0"
def download_esbuild
  cache = File.join(Dir.home, ".cache", "last_torch", "esbuild-#{ESBUILD_VERSION}")
  binary = File.join(cache, "package", "bin", "esbuild")
  return binary if File.executable?(binary)

  platform = { "x86_64-linux" => "linux-x64", "aarch64-linux" => "linux-arm64", "arm64-darwin" => "darwin-arm64",
               "x86_64-darwin" => "darwin-x64" }.find { |key, _| RUBY_PLATFORM.include?(key.split("-").first) && RUBY_PLATFORM.include?(key.split("-").last) }&.last
  return nil unless platform

  puts "Baixando o esbuild #{ESBUILD_VERSION} (só na primeira vez)..."
  FileUtils.mkdir_p(cache)
  url = "https://registry.npmjs.org/@esbuild/#{platform}/-/#{platform}-#{ESBUILD_VERSION}.tgz"
  ok = system("curl", "-fsSL", url, "-o", File.join(cache, "esbuild.tgz")) &&
       system("tar", "xzf", File.join(cache, "esbuild.tgz"), "-C", cache)
  File.executable?(binary) && ok ? binary : nil
end

esbuild = [ENV["ESBUILD"], `command -v esbuild 2>/dev/null`.strip].compact.reject(&:empty?).find { |path| File.executable?(path) }
esbuild ||= download_esbuild unless ENV["NO_BUNDLE"]
warn "AVISO: esbuild indisponível, o pacote sai com módulos soltos (mais lento no celular)." if esbuild.nil? && !ENV["NO_BUNDLE"]
bundle = !esbuild.nil? && ENV["NO_BUNDLE"].nil?
unless bundle
  preloads = (modules - [entry]).map do |path|
    %(    <link rel="modulepreload" href="./#{path.relative_path_from(source_game)}">\n)
  end
  html = html.sub("</head>", "#{preloads.join}</head>")
end

FileUtils.rm_rf(build_output)
FileUtils.mkdir_p(build_output)

# Plataforma: o nome (window.PLATFORM_NAME escolhe o adaptador em js/platform/platform.js) e o SDK dela
if platform
  head = platform["head"].to_s.gsub("{{GAME_ID}}", platform["game_id"].to_s)
  # No fim do <head> (o <meta charset> precisa ficar nos primeiros 1024 bytes); os módulos do jogo só rodam depois do HTML pronto
  html = html.sub("</head>") { "    <script>window.PLATFORM_NAME = #{platform_arg.to_json};</script>\n#{head.gsub(/^/, '    ')}</head>" }
end

if demo
  config = { lastScreen: DEMO_LAST_SCREEN, url: demo_url }
  html = html.sub("</head>") { "    <script>window.DEMO_BUILD = #{config.to_json};</script>\n</head>" }
end

# library: a cópia da biblioteca de personagens e monstros (mini_games/_library, copiada pelo sync)
%w[js css data_model library images].each do |directory|
  FileUtils.cp_r(source_game.join(directory), build_output.join(directory))
end
if bundle
  out = build_output.join("game.min.js")
  ok = system(esbuild, source_game.join("js/game.js").to_s, "--bundle", "--minify", "--format=esm", "--target=es2020",
              "--legal-comments=none", "--charset=ascii", "--log-level=warning", "--outfile=#{out}")
  abort "esbuild failed" unless ok && out.file?
  # Os módulos soltos não são mais necessários: só ficam css, imagens e o bundle (o código está dentro dele)
  %w[js library data_model].each do |directory|
    Dir.glob(build_output.join(directory, "**/*.js")).each { |path| FileUtils.rm_f(path) }
  end
  # CSS: game.css importa 19 arquivos, e cada @import só é descoberto depois do anterior chegar (uma cadeia de idas e
  # voltas). Junta tudo em css/game.css; o esbuild não reescreve as url() externas, então os caminhos relativos
  # (escritos a partir de css/base e css/components) são ajustados aqui para css/.
  css_out = build_output.join("css/game.css")
  ok = system(esbuild, source_game.join("css/game.css").to_s, "--bundle", "--minify", "--external:*.webp", "--external:*.png",
              "--external:*.woff2", "--charset=ascii", "--log-level=warning", "--outfile=#{css_out}")
  abort "esbuild (css) failed" unless ok && css_out.file?
  css = css_out.read.gsub("url(../fonts/", "url(fonts/").gsub("url(../../images/", "url(../images/")
  abort "CSS: unexpected relative url left" if css.match?(%r{url\(\.\./\.\./|url\(\.\./fonts/|@import})
  css_out.write(css)
  Dir.glob(build_output.join("css/{base,components}")).each { |directory| FileUtils.rm_rf(directory) }
  Dir.glob(build_output.join("**/*"), File::FNM_DOTMATCH).sort_by { |path| -path.length }.each do |path|
    Dir.rmdir(path) if File.directory?(path) && Dir.empty?(path)
  end
  html = html.sub('<script type="module" src="./js/game.js"></script>', '<script type="module" src="./game.min.js"></script>')
  # A barra de carregamento contava os modulepreload; com um arquivo só ela anda por tempo e termina em finishLoading()
  html = html.sub("var expected = links.length || 140;", "var expected = 1;")
  html = html.sub("function tick() { done++; show(done / expected); }",
                  "function tick() { done++; show(done / expected); }\n    var creep = setInterval(function () { show(shown + (0.9 - shown) * 0.08); }, 120);")
  html = html.sub("window.finishLoading = function () {", "window.finishLoading = function () {\n        clearInterval(creep);")
  html = html.sub('<link rel="modulepreload"', '<link rel="modulepreload"') # nada a fazer; mantém o formato
  fonts = %w[inter-latin cinzel-latin].map { |name| %(    <link rel="preload" href="./css/fonts/#{name}.woff2" as="font" type="font/woff2" crossorigin>\n) }
  html = html.sub("</head>", %(    <link rel="modulepreload" href="./game.min.js">\n#{fonts.join}</head>))
end
# Portais que servem o HTML com outra codificação (o 🔥 virava "����"): fora de <script>/<style>, todo caractere não-ASCII vira entidade numérica
html = html.split(%r{(<script\b.*?</script>|<style\b.*?</style>)}m).each_slice(2).map { |text, block|
  text.gsub(/[^\x00-\x7F]/) { |c| "&#x#{c.ord.to_s(16)};" } + block.to_s
}.join
build_output.join("index.html").write(html)
# Arquivos que o SDK da plataforma pede ao lado do index.html (ex.: playgama-bridge-config.json); vêm de "files:" em platforms.yml
(platform&.dig("files") || {}).each { |name, content| build_output.join(name).write(content) }
Dir.glob(build_output.join("**/*.md")).each { |path| FileUtils.rm_f(path) }
FileUtils.rm_f(build_output.join("library/.synced-from-library"))
# As versões grandes são para páginas e prévias: o jogo só carrega as -small (data_model/tree_images.js)
Dir.glob(build_output.join("images/**/*.webp")).each do |path|
  FileUtils.rm_f(path) if File.exist?(path.sub(/\.webp\z/, "-small.webp"))
end

text_files = Dir.glob(build_output.join("**/*.{html,css,js}"))
problems = text_files.flat_map do |path|
  File.readlines(path, encoding: "UTF-8").each_with_index.filter_map do |line, index|
    clean = line.gsub("http://www.w3.org/2000/svg", "")
    clean = clean.gsub(demo_url, "") if demo && !demo_url.empty?
    (platform&.dig("hosts") || []).each { |host| clean = clean.gsub("https://#{host}", "") }     # o SDK da plataforma é a única exceção
    leftover = line.match?(/\{%|\{\{/) || clean.match?(%r{https?://|['"(]//})
    "#{path}:#{index + 1}: #{line.strip}" if leftover
  end
end
unless problems.empty?
  FileUtils.rm_rf(build_output)
  abort "Site-only content left in the package:\n#{problems.join("\n")}"
end

marker.write("Generated by mini_games/last_torch/build-standalone.rb\n")

files = Dir.glob(build_output.join("**/*"), File::FNM_DOTMATCH).select { |path| File.file?(path) }
bytes = files.sum { |path| File.size(path) }
puts "Standalone game package created: #{build_output}"
puts "#{files.length - 1} files, #{format('%.2f', bytes / 1_048_576.0)} MiB"
puts "Upload the contents of this folder; index.html is the entry point."
if platform
  zip = build_output.dirname.join("#{build_output.basename}.zip")
  FileUtils.rm_f(zip)
  system("zip", "-qr", zip.to_s, ".", "-x", ".generated-by-last-torch-build", chdir: build_output.to_s) || abort("zip falhou (instale o comando zip)")
  puts "Plataforma #{platform['title']}: envie #{zip} (#{format('%.2f', zip.size / 1_048_576.0)} MiB); index.html na raiz do zip."
  puts "Tamanho pedido: #{platform['size'].join('x')}" if platform["size"]
end

if demo && !platform
  zip = build_output.dirname.join("#{build_output.basename}.zip")
  FileUtils.rm_f(zip)
  system("zip", "-qr", zip.to_s, ".", "-x", ".generated-by-last-torch-build", chdir: build_output.to_s) || abort("zip falhou (instale o comando zip)")
  puts "Demo: envie #{zip} (#{format('%.2f', zip.size / 1_048_576.0)} MiB) no itch.io (HTML5, index.html na raiz do zip)."
end

# --- DESKTOP (--desktop) ---
# Embrulha o pacote num programa de desktop (NW.js: um Chromium embutido) para quem baixa o zip e joga offline, sem servidor.
# Gera desktop-builds/NOME-linux-x64/ e NOME-win-x64/ (+ .zip de cada). Combina com --demo. O NW.js é baixado uma vez (versão fixa) para ~/.cache/last_torch/.
if ARGV.include?("--desktop")
  abort "--desktop não combina com --platform (portal)." if platform
  nw_version = "0.92.0"
  title = demo ? "Demon Hunter: The Last Torch (Demo)" : "Demon Hunter: The Last Torch"
  base = demo ? "last-torch-demo" : "last-torch"
  targets = { "linux-x64" => { ext: "tar.gz", exe: "nw", out: "LastTorch" }, "win-x64" => { ext: "zip", exe: "nw.exe", out: "LastTorch.exe" } }
  targets.each do |target, info|
    cache = File.join(Dir.home, ".cache", "last_torch", "nwjs-#{nw_version}")
    FileUtils.mkdir_p(cache)
    archive = File.join(cache, "nwjs-v#{nw_version}-#{target}.#{info[:ext]}")
    unless File.size?(archive)
      puts "Baixando o NW.js #{nw_version} #{target} (só na primeira vez)..."
      system("curl", "-fL", "--progress-bar", "https://dl.nwjs.io/v#{nw_version}/nwjs-v#{nw_version}-#{target}.#{info[:ext]}", "-o", archive) || (FileUtils.rm_f(archive); abort("Falha ao baixar o NW.js (#{target}). Confira a rede."))
    end
    extracted = File.join(cache, "x-#{target}")
    unless File.directory?(extracted)
      FileUtils.mkdir_p(extracted)
      ok = info[:ext] == "zip" ? system("unzip", "-q", archive, "-d", extracted) : system("tar", "xzf", archive, "-C", extracted)
      abort "Falha ao abrir o NW.js (#{target})" unless ok
    end
    runtime = Dir.children(extracted).map { |name| File.join(extracted, name) }.find { |path| File.directory?(path) }
    folder = source_game.join("desktop-builds", "#{base}-#{target}")
    FileUtils.rm_rf(folder)
    FileUtils.mkdir_p(folder.dirname)
    FileUtils.cp_r(runtime, folder.to_s)
    FileUtils.mv(folder.join(info[:exe]).to_s, folder.join(info[:out]).to_s)
        app = folder.join("package.nw")
    FileUtils.cp_r(build_output.to_s, app.to_s)
    FileUtils.rm_f(app.join(".generated-by-last-torch-build"))
    app.join("package.json").write(JSON.pretty_generate(
      "name" => base, "main" => "index.html",
      "window" => { "title" => title, "width" => 1280, "height" => 720, "min_width" => 640, "min_height" => 360 },
      "chromium-args" => "--autoplay-policy=no-user-gesture-required"
    ))
    folder.join("README.txt").write("#{title}\n\nRun #{info[:out]} (#{target == 'win-x64' ? 'double-click' : 'in a terminal: ./' + info[:out]}). No installation or internet needed.\nF11 toggles fullscreen.\n")
    zip = folder.dirname.join("#{folder.basename}.zip")
    FileUtils.rm_f(zip)
    system("zip", "-qr", zip.to_s, folder.basename.to_s, chdir: folder.dirname.to_s) || abort("zip falhou (instale o comando zip)")
    puts "Desktop #{target}: #{zip} (#{format('%.0f', zip.size / 1_048_576.0)} MiB)"
  end
end

# `--serve`: depois de gerar, abre o pacote em http://localhost:8000 (o jogo não roda abrindo o index.html do disco:
# o navegador bloqueia módulos em file://). Ctrl+C para parar.
if ARGV.include?("--serve")
  port = (ARGV.find { |arg| arg.start_with?("--port=") } || "--port=8000").split("=").last
  puts "Jogue em http://localhost:#{port}  (Ctrl+C para parar). Para conferir o layout, abra http://localhost:#{port}/?fluid=debug"
  # Sem cache: o navegador não pode reaproveitar um game.min.js ou css/game.css antigo depois de gerar o pacote de novo
  server = "import sys, functools\n" \
           "from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer\n" \
           "class H(SimpleHTTPRequestHandler):\n" \
           "    def end_headers(self):\n" \
           "        self.send_header('Cache-Control', 'no-store')\n" \
           "        super().end_headers()\n" \
           "    def log_message(self, *a): pass\n" \
           "ThreadingHTTPServer(('127.0.0.1', int(sys.argv[1])), functools.partial(H, directory=sys.argv[2])).serve_forever()\n"
  exec("python3", "-c", server, port, build_output.to_s)
end
