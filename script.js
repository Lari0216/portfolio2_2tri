/**
 * Arquivo JavaScript Global - Portfólio Escolar
 * Responsável por todas as interações do site.
 *
 * Obs.: a animação de abertura (TV ligando / troca de canal) começa
 * num script curto dentro do <head> de cada página, para rodar antes
 * de a página aparecer.
 */

document.addEventListener("DOMContentLoaded", () => {

    const html = document.documentElement;
    const semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ==========================================
    // 1. BOTÃO LIGA/DESLIGA EFEITO VHS (canto esquerdo)
    // ==========================================
    function initBotaoVHS() {
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = "vhs-botao";
        botao.innerHTML = '<span class="vhs-botao-chave" aria-hidden="true"></span><span class="vhs-botao-texto">Efeito VHS</span>';

        const atualizar = () => {
            const ligado = !html.classList.contains("sem-vhs");
            botao.setAttribute("aria-pressed", String(ligado));
            botao.title = ligado ? "Desligar efeito VHS" : "Ligar efeito VHS";
        };

        botao.addEventListener("click", () => {
            const desligar = !html.classList.contains("sem-vhs");
            html.classList.toggle("sem-vhs", desligar);
            try { localStorage.setItem("vhs", desligar ? "off" : "on"); } catch (e) { /* sem armazenamento: vale só nesta visita */ }
            atualizar();
        });

        atualizar();
        document.body.appendChild(botao);
    }
    initBotaoVHS();


    // ==========================================
    // 2. TROCA DE CANAL ao ir para outra página do site
    // ==========================================
    function initTrocaDeCanal() {
        document.addEventListener("click", (e) => {
            const link = e.target.closest("a[href]");
            if (!link || e.defaultPrevented || e.button !== 0) return;
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            if (link.target === "_blank" || link.hasAttribute("download")) return;
            if (semMovimento || html.classList.contains("sem-vhs")) return;

            const destino = new URL(link.href, location.href);
            const outraPagina = destino.origin === location.origin && destino.pathname !== location.pathname;
            if (!outraPagina || !/\.html?$/.test(destino.pathname)) return;

            e.preventDefault();
            html.classList.add("tv-saindo");
            setTimeout(() => { window.location.href = destino.href; }, 320);
        });

        // Voltando pelo botão "voltar" do navegador: limpa a tela de chiado
        window.addEventListener("pageshow", (e) => {
            if (e.persisted) html.classList.remove("tv-saindo", "tv-canal", "tv-ligando");
        });
    }
    initTrocaDeCanal();


    // ==========================================
    // 3. MENU (celular)
    // ==========================================
    function initMenu() {
        const botao = document.querySelector(".menu-toggle");
        const menu = document.getElementById("menu-principal");
        if (!botao || !menu) return;

        const fechar = () => {
            menu.classList.remove("aberto");
            botao.setAttribute("aria-expanded", "false");
        };

        botao.addEventListener("click", () => {
            const abrir = !menu.classList.contains("aberto");
            menu.classList.toggle("aberto", abrir);
            botao.setAttribute("aria-expanded", String(abrir));
        });

        menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", fechar));
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && menu.classList.contains("aberto")) {
                fechar();
                botao.focus();
            }
        });
    }
    initMenu();


    // ==========================================
    // 4. ABAS (certificados, iniciação, Team Curie, currículo)
    // ==========================================
    /*
       Qualquer botão com data-abrir="id-da-aba" abre o <dialog> com
       esse id. Fecha no ✕, com Esc ou clicando fora da janela.
    */
    function initAbas() {
        const botoes = document.querySelectorAll("[data-abrir]");
        if (botoes.length === 0) return;

        botoes.forEach((botao) => {
            const aba = document.getElementById(botao.dataset.abrir);
            if (!aba || typeof aba.showModal !== "function") return;

            botao.addEventListener("click", () => {
                // Carrega iframes só quando a aba abre
                aba.querySelectorAll("iframe[data-src]").forEach((quadro) => {
                    if (!quadro.src) quadro.src = quadro.dataset.src;
                });

                const atividadeExtra = botao.classList.contains("item-extra");
                if (atividadeExtra && !semMovimento && !html.classList.contains("sem-vhs")) {
                    html.classList.add("tv-canal");
                    setTimeout(() => {
                        aba.showModal();
                        html.classList.add("aba-aberta");
                    }, 180);
                    setTimeout(() => html.classList.remove("tv-canal"), 700);
                } else {
                    aba.showModal();
                    html.classList.add("aba-aberta");
                }
            });
        });

        const destravarRolagem = () => {
            if (!document.querySelector("dialog.aba[open]")) html.classList.remove("aba-aberta");
        };

        document.querySelectorAll("dialog.aba").forEach((aba) => {
            const fechar = () => {
                aba.close();
                destravarRolagem();
            };

            aba.querySelectorAll("[data-fechar]").forEach((x) => x.addEventListener("click", fechar));

            // Clique no fundo escuro (fora da moldura) fecha
            aba.addEventListener("click", (e) => {
                if (e.target === aba) fechar();
            });

            // Esc (o navegador fecha sozinho) também destrava
            aba.addEventListener("close", destravarRolagem);
        });
    }
    initAbas();


    // ==========================================
    // 5. RELÓGIO DA CAPA (estilo videocassete)
    // ==========================================
    function initRelogio() {
        const hora = document.querySelector('[data-relogio="hora"]');
        const data = document.querySelector('[data-relogio="data"]');
        if (!hora && !data) return;

        const meses = ["JAN.", "FEV.", "MAR.", "ABR.", "MAI.", "JUN.", "JUL.", "AGO.", "SET.", "OUT.", "NOV.", "DEZ."];
        const dois = (n) => String(n).padStart(2, "0");

        const atualizar = () => {
            const agora = new Date();
            const h = agora.getHours();
            if (hora) hora.textContent = `${h < 12 ? "AM" : "PM"} ${h % 12 || 12}:${dois(agora.getMinutes())}`;
            if (data) data.textContent = `${meses[agora.getMonth()]} ${dois(agora.getDate())} ${agora.getFullYear()}`;
        };

        atualizar();
        setInterval(atualizar, 15000);
    }
    initRelogio();


    // ==========================================
    // 6. TRIMESTRES
    // ==========================================
    /*
       Controla as abas de trimestres nas páginas das disciplinas.
       Detecta quais trimestres existem e troca o conteúdo,
       ocultando os inativos e mostrando o clicado.
    */
    function initTabsTrimestres() {
        const botoesTrimestre = document.querySelectorAll(".btn-trimestre");
        const secoesTrimestre = document.querySelectorAll(".secao-trimestre");

        if (botoesTrimestre.length === 0 || secoesTrimestre.length === 0) return;

        const navAbas = botoesTrimestre[0].parentElement;
        if (navAbas) {
            navAbas.setAttribute("role", "tablist");
            navAbas.setAttribute("aria-label", "Trimestres");
        }

        secoesTrimestre.forEach((secao) => {
            secao.hidden = true;
            secao.classList.remove("ativo");
            secao.setAttribute("role", "tabpanel");
        });

        const ativar = (botao) => {
            botoesTrimestre.forEach((b) => {
                b.classList.remove("ativo");
                b.setAttribute("aria-selected", "false");
                b.tabIndex = -1;
            });
            secoesTrimestre.forEach((s) => {
                s.classList.remove("ativo");
                s.hidden = true;
            });

            botao.classList.add("ativo");
            botao.setAttribute("aria-selected", "true");
            botao.tabIndex = 0;

            // Exemplo: 'btn-tri-1' mostra a seção 'trimestre-1'
            const secaoAtiva = document.getElementById(botao.id.replace("btn-tri-", "trimestre-"));
            if (secaoAtiva) {
                secaoAtiva.classList.add("ativo");
                secaoAtiva.hidden = false;
            }
        };

        botoesTrimestre.forEach((botao, i) => {
            botao.type = "button";
            botao.setAttribute("role", "tab");
            botao.setAttribute("aria-controls", botao.id.replace("btn-tri-", "trimestre-"));

            botao.addEventListener("click", () => ativar(botao));

            // Setas do teclado trocam de aba
            botao.addEventListener("keydown", (e) => {
                if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                const passo = e.key === "ArrowRight" ? 1 : -1;
                const proximo = botoesTrimestre[(i + passo + botoesTrimestre.length) % botoesTrimestre.length];
                proximo.focus();
                ativar(proximo);
            });
        });

        ativar(botoesTrimestre[0]);
    }
    initTabsTrimestres();

});
