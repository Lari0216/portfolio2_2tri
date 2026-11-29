/**
 * Arquivo JavaScript Global - Portfólio Escolar
 * Responsável por todas as interações do site.
 */

document.addEventListener("DOMContentLoaded", () => {

    const semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ==========================================
    // 0. ABERTURA: TV DE TUBO LIGANDO
    // ==========================================
    /*
       Na primeira visita, a animação completa (ponto -> linha -> clarão
       -> chiado -> "Larissa"). Nas páginas seguintes, só uma troca de
       canal rápida.
    */
    function initAbertura() {
        const tela = document.querySelector(".tv-liga");
        if (!tela) return;

        const terminar = () => {
            tela.classList.add("tv-liga--fim");
            document.documentElement.classList.remove("tv-carregando");
        };

        if (semMovimento) {
            terminar();
            return;
        }

        let jaViu = false;
        try {
            jaViu = sessionStorage.getItem("tv-ligada") === "sim";
            sessionStorage.setItem("tv-ligada", "sim");
        } catch (e) { /* navegação privada: mostra a versão completa */ }

        if (jaViu) tela.classList.add("tv-liga--rapida");
        document.documentElement.classList.add("tv-carregando");

        tela.addEventListener("animationend", (e) => {
            if (e.target === tela && e.animationName === "tv-liga-sai") terminar();
        });

        // Segurança: nunca prende a página
        setTimeout(terminar, jaViu ? 2000 : 4000);
    }
    initAbertura();


    // ==========================================
    // 1. EFEITO VHS (faixa de tracking, contador e falhas)
    // ==========================================
    function initEfeitoVHS() {
        const faixa = document.createElement("div");
        faixa.className = "vhs-tracking";
        faixa.setAttribute("aria-hidden", "true");
        document.body.appendChild(faixa);

        // Contador de fita no canto da tela
        const canto = document.createElement("div");
        canto.className = "vhs-canto";
        canto.setAttribute("aria-hidden", "true");
        document.body.appendChild(canto);

        const dois = (n) => String(n).padStart(2, "0");
        const inicio = Date.now();
        const atualizar = () => {
            const s = Math.floor((Date.now() - inicio) / 1000);
            canto.textContent = `SP ▶ ${dois(Math.floor(s / 3600))}:${dois(Math.floor(s / 60) % 60)}:${dois(s % 60)}`;
        };
        atualizar();
        setInterval(atualizar, 1000);

        if (semMovimento) return;

        // Falha de fita aleatória a cada 6–14 segundos
        const falhar = () => {
            const html = document.documentElement;
            html.classList.add("vhs-falha");

            const risco = document.createElement("div");
            risco.className = "vhs-faixa-falha";
            risco.setAttribute("aria-hidden", "true");
            risco.style.top = `${Math.round(Math.random() * 90)}vh`;
            document.body.appendChild(risco);

            setTimeout(() => {
                html.classList.remove("vhs-falha");
                risco.remove();
            }, 320);

            setTimeout(falhar, 6000 + Math.random() * 8000);
        };
        setTimeout(falhar, 5000 + Math.random() * 4000);
    }
    initEfeitoVHS();


    // ==========================================
    // 1b. TROCA DE PÁGINA: TV DESLIGANDO
    // ==========================================
    function initTrocaDePagina() {
        if (semMovimento) return;

        document.addEventListener("click", (e) => {
            const link = e.target.closest("a[href]");
            if (!link || e.defaultPrevented || e.button !== 0) return;
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            if (link.target === "_blank" || link.hasAttribute("download")) return;

            const destino = new URL(link.href, location.href);
            const mesmaPagina = destino.pathname === location.pathname;
            if (destino.origin !== location.origin || mesmaPagina || !/\.html?$/.test(destino.pathname)) return;

            e.preventDefault();
            const efeito = document.createElement("div");
            efeito.className = "tv-desliga";
            efeito.setAttribute("aria-hidden", "true");
            document.body.appendChild(efeito);
            setTimeout(() => { window.location.href = destino.href; }, 420);
        });

        // Ao voltar com o botão "voltar", remove a tela preta
        window.addEventListener("pageshow", (e) => {
            if (e.persisted) {
                document.querySelectorAll(".tv-desliga").forEach((el) => el.remove());
                document.documentElement.classList.remove("tv-carregando");
                const tela = document.querySelector(".tv-liga");
                if (tela) tela.classList.add("tv-liga--fim");
            }
        });
    }
    initTrocaDePagina();


    // ==========================================
    // 2. MENU (celular)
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

        // Fecha ao escolher um link ou apertar Esc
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
    // 3. RELÓGIO DA CAPA (estilo videocassete)
    // ==========================================
    function initRelogio() {
        const hora = document.querySelector('[data-relogio="hora"]');
        const data = document.querySelector('[data-relogio="data"]');
        const contador = document.querySelector('[data-relogio="contador"]');
        if (!hora && !data && !contador) return;

        const meses = ["JAN.", "FEV.", "MAR.", "ABR.", "MAI.", "JUN.", "JUL.", "AGO.", "SET.", "OUT.", "NOV.", "DEZ."];
        const inicio = Date.now();
        const dois = (n) => String(n).padStart(2, "0");

        const atualizar = () => {
            const agora = new Date();
            const h = agora.getHours();
            if (hora) hora.textContent = `${h < 12 ? "AM" : "PM"} ${h % 12 || 12}:${dois(agora.getMinutes())}`;
            if (data) data.textContent = `${meses[agora.getMonth()]} ${dois(agora.getDate())} ${agora.getFullYear()}`;
            if (contador) {
                const s = Math.floor((Date.now() - inicio) / 1000);
                contador.textContent = `${dois(Math.floor(s / 3600))}:${dois(Math.floor(s / 60) % 60)}:${dois(s % 60)}`;
            }
        };

        atualizar();
        setInterval(atualizar, 1000);
    }
    initRelogio();


    // ==========================================
    // 4. TRIMESTRES
    // ==========================================
    /*
       Controla as abas de trimestres nas páginas das disciplinas.
       Detecta dinamicamente quais trimestres existem e troca o
       conteúdo, ocultando os inativos e mostrando o clicado.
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
