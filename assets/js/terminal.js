/* Terminale dimostrativo del laboratorio.
   Le risposte sono SIMULATE: nomi, indirizzi e dati sono inventati.
   Per aggiungere un comando, inserisci una voce in ENVS (cmd, desc, out). */
(function () {
  var ENVS = {
    server: {
      label: "Windows Server",
      prompt: "PS C:\\Users\\Administrator>",
      cmds: [
        { cmd: "Get-ADDomain", desc: "Mostra il dominio", out: [
          "Name              : studiodemo",
          "DNSRoot           : studiodemo.test",
          "DomainMode        : Windows2016Domain",
          "PDCEmulator       : DC01.studiodemo.test" ] },
        { cmd: "Get-ADUser -Filter * | Select-Object Name,Enabled", desc: "Elenca gli utenti del dominio", out: [
          "Name            Enabled",
          "----            -------",
          "Administrator      True",
          "Anna Rossi         True",
          "Luca Bianchi       True",
          "Marta Verdi        True" ] },
        { cmd: "Get-ADGroupMember -Identity Amministrazione | Select-Object Name", desc: "Membri di un gruppo", out: [
          "Name",
          "----",
          "Anna Rossi",
          "Marta Verdi" ] },
        { cmd: "Get-DhcpServerv4Scope", desc: "Ambiti DHCP configurati", out: [
          "ScopeId        SubnetMask       Name         State   StartRange     EndRange",
          "-------        ----------       ----         -----   ----------     --------",
          "192.168.10.0   255.255.255.0    LAN-Studio   Active  192.168.10.100 192.168.10.200" ] },
        { cmd: "gpupdate /force", desc: "Applica subito le policy di gruppo", out: [
          "Updating policy...",
          "Computer Policy update has completed successfully.",
          "User Policy update has completed successfully." ] },
        { cmd: "Get-Service NTDS,DNS,DHCPServer | Select-Object Name,Status", desc: "Stato dei servizi principali", out: [
          "Name       Status",
          "----       ------",
          "DHCPServer Running",
          "DNS        Running",
          "NTDS       Running" ] }
      ]
    },
    client: {
      label: "Windows 11 (client)",
      prompt: "C:\\Users\\arossi>",
      cmds: [
        { cmd: "whoami", desc: "Utente corrente", out: ["studiodemo\\arossi"] },
        { cmd: "ipconfig", desc: "Configurazione di rete", out: [
          "Ethernet adapter Ethernet:",
          "   Connection-specific DNS Suffix  . : studiodemo.test",
          "   IPv4 Address. . . . . . . . . . . : 192.168.10.101",
          "   Subnet Mask . . . . . . . . . . . : 255.255.255.0",
          "   Default Gateway . . . . . . . . . : 192.168.10.1" ] },
        { cmd: "nslookup dc01.studiodemo.test", desc: "Risoluzione DNS del server", out: [
          "Server:  dc01.studiodemo.test",
          "Address:  192.168.10.10",
          "",
          "Name:    dc01.studiodemo.test",
          "Address:  192.168.10.10" ] },
        { cmd: "ping dc01", desc: "Raggiungibilità del server", out: [
          "Pinging dc01.studiodemo.test [192.168.10.10] with 32 bytes of data:",
          "Reply from 192.168.10.10: bytes=32 time<1ms TTL=128",
          "Reply from 192.168.10.10: bytes=32 time<1ms TTL=128",
          "Ping statistics: Sent = 2, Received = 2, Lost = 0 (0% loss)" ] },
        { cmd: "gpresult /r", desc: "Policy di gruppo applicate", out: [
          "USER SETTINGS",
          "  Applied Group Policy Objects",
          "    Unita di rete - Amministrazione",
          "    Restrizioni utente",
          "  The user is a part of the following security groups:",
          "    Domain Users",
          "    Amministrazione" ] }
      ]
    },
    linux: {
      label: "Linux (Ubuntu Server)",
      prompt: "admin@web01:~$",
      cmds: [
        { cmd: "ip a", desc: "Indirizzi di rete", out: [
          "2: ens33: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500",
          "    inet 192.168.10.20/24 brd 192.168.10.255 scope global ens33" ] },
        { cmd: "systemctl status nginx", desc: "Stato del servizio web", out: [
          "● nginx.service - A high performance web server",
          "     Loaded: loaded (/lib/systemd/system/nginx.service; enabled)",
          "     Active: active (running) since Mon 2026-01-12 09:14:02 CET" ] },
        { cmd: "sudo nginx -t", desc: "Controlla la configurazione", out: [
          "nginx: the configuration file /etc/nginx/nginx.conf syntax is ok",
          "nginx: configuration file /etc/nginx/nginx.conf test is successful" ] },
        { cmd: "curl -I http://web01.studiodemo.test", desc: "Intestazioni della risposta (redirect a HTTPS)", out: [
          "HTTP/1.1 301 Moved Permanently",
          "Server: nginx",
          "Location: https://web01.studiodemo.test/" ] },
        { cmd: "df -h /", desc: "Spazio su disco", out: [
          "Filesystem      Size  Used Avail Use% Mounted on",
          "/dev/sda2        20G  5.1G   14G  27% /" ] }
      ]
    }
  };

  var root = document.querySelector("[data-terminal]");
  if (!root) return;
  var tabs = root.querySelector(".term-tabs");
  var screen = root.querySelector(".term-screen");
  var form = root.querySelector(".term-form");
  var input = root.querySelector(".term-input");
  var promptEl = root.querySelector(".term-prompt");
  var list = root.querySelector(".term-suggest");
  var current = "server";

  function line(text, cls) {
    var p = document.createElement("div");
    p.className = "term-line" + (cls ? " " + cls : "");
    p.textContent = text === "" ? "\u00a0" : text;
    screen.appendChild(p);
  }
  function scroll() { screen.scrollTop = screen.scrollHeight; }

  function run(raw) {
    var env = ENVS[current];
    var c = raw.trim();
    line(env.prompt + " " + raw, "term-cmd");
    if (!c) { scroll(); return; }
    var low = c.toLowerCase();
    if (low === "clear" || low === "cls") { screen.textContent = ""; return; }
    if (low === "help") {
      line("Comandi disponibili in questa demo (clicca per eseguirli):");
      env.cmds.forEach(function (x) { line("  " + x.cmd + "  —  " + x.desc); });
      scroll(); return;
    }
    var hit = env.cmds.filter(function (x) { return x.cmd.toLowerCase() === low; })[0];
    if (hit) { hit.out.forEach(function (o) { line(o); }); }
    else { line("Comando non disponibile in questa demo. Scrivi help per l'elenco.", "term-err"); }
    scroll();
  }

  function render() {
    var env = ENVS[current];
    promptEl.textContent = env.prompt;
    screen.textContent = "";
    line("Terminale dimostrativo — " + env.label + ". Le risposte sono simulate.", "term-note");
    line("Scrivi help oppure clicca un comando qui sotto.", "term-note");
    list.textContent = "";
    env.cmds.forEach(function (x) {
      var li = document.createElement("li");
      var b = document.createElement("button");
      b.type = "button"; b.textContent = x.cmd; b.title = x.desc;
      b.addEventListener("click", function () { run(x.cmd); input.focus(); });
      li.appendChild(b); list.appendChild(li);
    });
    tabs.querySelectorAll("button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.env === current));
    });
  }

  tabs.addEventListener("click", function (e) {
    var b = e.target.closest("button[data-env]");
    if (!b) return;
    current = b.dataset.env; render();
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault(); run(input.value); input.value = "";
  });
  root.classList.add("is-ready");
  render();
})();
