--LINK foro de ayuda https://github.com/ChromeDevTools/chrome-devtools-mcp/issues/281
# Guia de Configuracion: MCP Chrome DevTools en WSL + Windows

Esta guia explica como configurar el servidor MCP de Chrome DevTools cuando usas **Claude Code en WSL** y **Chrome en Windows**.

## Requisitos Previos

- Windows con WSL2 instalado
- Claude Code instalado en WSL
- Google Chrome instalado en Windows
- Node.js v20.19.0 o superior en Windows (recomendado v22.x)
- nvm para Windows (opcional pero recomendado)

---

## Paso 1: Verificar Version de Node.js en Windows

Abre **PowerShell** y verifica tu version de Node.js:

```powershell
node -v
```

Si es menor a v20.19.0, necesitas actualizar. Con nvm:

```powershell
nvm install 22
nvm use 22
nvm alias default 22
```

Verifica que quedo como default:

```powershell
node -v
# Debe mostrar v22.x.x
```

> **IMPORTANTE:** El comando `nvm alias default 22` hace que Node 22 sea la version por defecto en TODAS las terminales (PowerShell, CMD, etc.). Sin esto, `cmd.exe` usara la version antigua.

---

## Paso 2: Configurar Firewall de Windows

El MCP se ejecuta desde `cmd.exe` en Windows, asi que normalmente no necesitas reglas de firewall adicionales. Sin embargo, si tienes problemas, ejecuta en **PowerShell como Administrador**:

```powershell
New-NetFirewallRule -DisplayName "Chrome Debug" -Direction Inbound -LocalPort 9222 -Protocol TCP -Action Allow
```

---

## Paso 3: Iniciar Chrome con Depuracion Remota

Cierra todas las instancias de Chrome primero:

```powershell
taskkill /F /IM chrome.exe
```

Luego inicia Chrome con los flags necesarios:

```powershell
"C:\Users\TU_USUARIO\AppData\Local\Google\Chrome\Application\chrome.exe" --remote-debugging-port=9222 --remote-allow-origins=* --user-data-dir="%TEMP%\chrome-profile-stable"
```

### Explicacion de los flags:

| Flag | Descripcion |
|------|-------------|
| `--remote-debugging-port=9222` | Habilita el puerto de depuracion |
| `--remote-allow-origins=*` | Permite conexiones WebSocket desde cualquier origen |
| `--user-data-dir="%TEMP%\..."` | Usa un perfil temporal para evitar conflictos |

### Verificar que Chrome esta escuchando:

Abre en cualquier navegador:
```
http://localhost:9222/json
```

Debes ver un JSON con informacion de las pestanas abiertas.

---

## Paso 4: Configurar el MCP en Claude Code

### Opcion A: Configuracion por proyecto (recomendada)

Crea un archivo `.mcp.json` en la raiz de tu proyecto:

```json
{
  "mcpServers": {
    "chrome-devtools": {
      "command": "cmd.exe",
      "args": [
        "/c",
        "npx",
        "-y",
        "chrome-devtools-mcp@latest",
        "--browserUrl",
        "http://localhost:9222"
      ]
    }
  }
}
```

### Opcion B: Configuracion global

La configuracion se guarda en `/home/TU_USUARIO/.claude.json` dentro del objeto `projects` correspondiente:

```json
"mcpServers": {
  "chrome-devtools": {
    "type": "stdio",
    "command": "cmd.exe",
    "args": [
      "/c",
      "npx",
      "-y",
      "chrome-devtools-mcp@latest",
      "--browserUrl",
      "http://localhost:9222"
    ],
    "env": {}
  }
}
```

### Por que usamos `cmd.exe`?

Cuando Claude Code corre en WSL pero Chrome esta en Windows:
- `npx` debe ejecutarse en **Windows** (no en WSL)
- `cmd.exe` ejecuta comandos en el contexto de Windows
- Esto permite que el MCP se conecte a `localhost:9222` de Windows directamente

---

## Paso 5: Conectar el MCP

En Claude Code, ejecuta:

```
/mcp
```

Deberias ver:
```
Reconnected to chrome-devtools.
```

Para verificar que funciona, el agente puede usar:
- `mcp__chrome-devtools__list_pages` - Lista las pestanas abiertas
- `mcp__chrome-devtools__take_snapshot` - Captura el estado de la pagina

---

## Solucion de Problemas

### Error: "Target closed"

**Causa:** Chrome no esta corriendo o no tiene el puerto de depuracion habilitado.

**Solucion:**
1. Verifica que Chrome este abierto con los flags correctos
2. Prueba `http://localhost:9222/json` en el navegador

### Error: "Unsupported engine / Node v18.x.x"

**Causa:** El MCP requiere Node.js >= 20.19.0

**Solucion:**
```powershell
nvm install 22
nvm alias default 22
```
Cierra y abre PowerShell, luego reconecta `/mcp`

### Error: "WebSocket connection failed"

**Causa:** Chrome no permite conexiones WebSocket externas.

**Solucion:** Asegurate de iniciar Chrome con `--remote-allow-origins=*`

### El MCP no usa la version correcta de Node

**Causa:** `cmd.exe` no hereda la configuracion de `nvm use` de PowerShell.

**Solucion:** Usa `nvm alias default 22` para establecer la version por defecto global.

### Error: "No such tool available"

**Causa:** El MCP no se conecto correctamente.

**Solucion:** Ejecuta `/mcp` en Claude Code y verifica el estado del servidor.

---

## Comandos Utiles del MCP Chrome DevTools

| Herramienta | Descripcion |
|-------------|-------------|
| `list_pages` | Lista todas las pestanas abiertas |
| `navigate_page` | Navega a una URL |
| `take_snapshot` | Captura la estructura de la pagina (arbol a11y) |
| `take_screenshot` | Toma una captura de pantalla |
| `click` | Hace clic en un elemento |
| `fill` | Llena un campo de texto |
| `fill_form` | Llena multiples campos a la vez |
| `list_console_messages` | Muestra mensajes de la consola |
| `list_network_requests` | Muestra peticiones de red |
| `evaluate_script` | Ejecuta JavaScript en la pagina |

---

## Flujo de Trabajo Recomendado

1. **Antes de usar Claude Code:**
   - Inicia Chrome con los flags de depuracion
   - Verifica que `http://localhost:9222/json` responda

2. **Al iniciar Claude Code:**
   - Ejecuta `/mcp` para conectar el servidor
   - Verifica que el estado sea "connected"

3. **Durante el uso:**
   - Si el MCP se desconecta, ejecuta `/mcp` nuevamente
   - Si Chrome se cierra, reinicialo con los flags y reconecta

---

## Configuracion Completa de Ejemplo

### Comando para iniciar Chrome (guardar como `chrome-debug.bat`):

```batch
@echo off
taskkill /F /IM chrome.exe 2>nul
start "" "C:\Users\TU_USUARIO\AppData\Local\Google\Chrome\Application\chrome.exe" --remote-debugging-port=9222 --remote-allow-origins=* --user-data-dir="%TEMP%\chrome-profile-stable"
```

### Archivo `.mcp.json`:

```json
{
  "mcpServers": {
    "chrome-devtools": {
      "command": "cmd.exe",
      "args": [
        "/c",
        "npx",
        "-y",
        "chrome-devtools-mcp@latest",
        "--browserUrl",
        "http://localhost:9222"
      ]
    }
  }
}
```

---

## Notas Finales

- Esta configuracion es especifica para **WSL + Windows**
- Si usas Claude Code directamente en Windows (sin WSL), puedes usar `npx` directamente sin `cmd.exe`
- Si usas Linux nativo, sigue la guia estandar del MCP
- Mantén Chrome abierto mientras uses el MCP

---

*Guia creada el 17 de diciembre de 2025*
*Probada con: Claude Code en WSL2, Chrome en Windows 11, Node.js v22.21.1*


## Iniciar CHROME modo dev - Comandos Rapidos

### 1. Cerrar Chrome
```powershell
taskkill /F /IM chrome.exe
```

### 2. Iniciar Chrome en modo desarrollo (opcion simple)
```powershell
"C:\Users\NOYECODE\AppData\Local\Google\Chrome\Application\chrome.exe" --remote-debugging-port=9222 --user-data-dir="%TEMP%\chrome-profile-stable"
```

### 3. Iniciar Chrome en modo desarrollo (opcion completa - recomendada)
```powershell
"C:\Users\NOYECODE\AppData\Local\Google\Chrome\Application\chrome.exe" --remote-debugging-port=9222 --remote-allow-origins=* --user-data-dir="%TEMP%\chrome-profile-stable"
```

### 4. Ver debug (verificar que Chrome escucha)
```
http://localhost:9222/json
```

### 5. Dar permisos desde PowerShell (como Administrador)
```powershell
New-NetFirewallRule -DisplayName "Chrome Debug WSL" -Direction Inbound -LocalPort 9222 -Protocol TCP -Action Allow
```

### 6. Configurar port proxy (desde CMD o PowerShell como Admin)
```powershell
netsh interface portproxy add v4tov4 listenport=9222 listenaddress=0.0.0.0 connectport=9222 connectaddress=127.0.0.1
```

### 7. Verificar la conexion
```powershell
netstat -an | findstr 9222
```

### 8. Verificar el WebSocket (probar MCP manualmente)
```powershell
npx -y chrome-devtools-mcp@latest --browserUrl http://localhost:9222
```

### 9. Ubicacion del archivo de configuracion en WSL
```
/home/ubuntu/.claude.json
```

---

## Resumen de Comandos en Orden

```powershell
# 1. Cerrar Chrome
taskkill /F /IM chrome.exe

# 2. Iniciar Chrome modo dev
"C:\Users\NOYECODE\AppData\Local\Google\Chrome\Application\chrome.exe" --remote-debugging-port=9222 --remote-allow-origins=* --user-data-dir="%TEMP%\chrome-profile-stable"

# 3. En Claude Code ejecutar
/mcp
```

