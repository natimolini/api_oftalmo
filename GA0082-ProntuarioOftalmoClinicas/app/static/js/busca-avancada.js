class BuscaAvancada {
    constructor() {
        this.modal = null;
        this.abaAtiva = 'nome';
        this.init();
    }

    init() {
        this.criarModal();
        this.bindEvents();
    }

    criarModal() {
        this.modal = document.createElement('div');
        this.modal.className = 'modal-busca-avancada';
        this.modal.innerHTML = `
            <div class="modal-busca-content">
                <div class="modal-busca-header">
                    <h2>Busca Avançada de Pacientes</h2>
                    <button class="modal-busca-close">&times;</button>
                </div>
                <div class="modal-busca-body">
                    <div class="busca-tabs">
                        <button class="busca-tab active" data-tab="nome">Buscar por Nome</button>
                        <button class="busca-tab" data-tab="nascimento">Buscar por Data de Nascimento</button>
                    </div>

                    <div class="busca-form active" data-form="nome">
                        <div class="busca-input-group">
                            <label>Nome do Paciente:</label>
                            <input type="text" id="busca-nome-input" placeholder="Digite o nome (mínimo 3 caracteres)">
                        </div>
                        <button class="busca-btn" id="busca-nome-btn">Buscar</button>
                    </div>

                    <div class="busca-form" data-form="nascimento">
                        <div class="busca-input-group">
                            <label>Data de Nascimento:</label>
                            <input type="text" id="busca-nascimento-input" placeholder="DD/MM/AAAA" maxlength="10">
                        </div>
                        <button class="busca-btn" id="busca-nascimento-btn">Buscar</button>
                    </div>

                    <div class="busca-resultados" id="busca-resultados-container" style="display: none;">
                        <h3>Resultados da Busca</h3>
                        <div class="busca-lista" id="busca-lista"></div>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(this.modal);
    }

    bindEvents() {
        // Fechar modal
        const closeBtn = this.modal.querySelector('.modal-busca-close');
        closeBtn.addEventListener('click', () => this.fechar());

        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.fechar();
            }
        });

        // Tabs
        const tabs = this.modal.querySelectorAll('.busca-tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => this.trocarAba(tab.dataset.tab));
        });

        // Busca por nome
        const nomeInput = document.getElementById('busca-nome-input');
        const nomeBtn = document.getElementById('busca-nome-btn');

        nomeBtn.addEventListener('click', () => this.buscarPorNome());
        nomeInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.buscarPorNome();
            }
        });

        // Busca por nascimento
        const nascimentoInput = document.getElementById('busca-nascimento-input');
        const nascimentoBtn = document.getElementById('busca-nascimento-btn');

        nascimentoBtn.addEventListener('click', () => this.buscarPorNascimento());
        nascimentoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.buscarPorNascimento();
            }
        });

        // Máscara de data
        nascimentoInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length >= 2) {
                value = value.substring(0, 2) + '/' + value.substring(2);
            }
            if (value.length >= 5) {
                value = value.substring(0, 5) + '/' + value.substring(5, 9);
            }
            e.target.value = value;
        });
    }

    trocarAba(aba) {
        // Atualizar tabs
        const tabs = this.modal.querySelectorAll('.busca-tab');
        tabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tab === aba);
        });

        // Atualizar forms
        const forms = this.modal.querySelectorAll('.busca-form');
        forms.forEach(form => {
            form.classList.toggle('active', form.dataset.form === aba);
        });

        this.abaAtiva = aba;
        this.limparResultados();
    }

    async buscarPorNome() {
        const input = document.getElementById('busca-nome-input');
        const termo = input.value.trim();

        if (termo.length < 3) {
            this.exibirMensagem('Digite pelo menos 3 caracteres', 'error');
            return;
        }

        this.exibirCarregando();

        try {
            const response = await fetch(`/api/buscar-todos-pacientes?termo=${encodeURIComponent(termo)}`);
            
            if (!response.ok) {
                throw new Error('Erro ao buscar pacientes');
            }

            const pacientes = await response.json();
            this.exibirResultados(pacientes);
        } catch (error) {
            console.error('Erro:', error);
            this.exibirMensagem('Erro ao buscar pacientes', 'error');
        }
    }

    async buscarPorNascimento() {
        const input = document.getElementById('busca-nascimento-input');
        const data = input.value.trim();

        const regex = /^\d{2}\/\d{2}\/\d{4}$/;
        if (!regex.test(data)) {
            this.exibirMensagem('Digite uma data válida (DD/MM/AAAA)', 'error');
            return;
        }

        this.exibirCarregando();

        try {
            const response = await fetch(`/api/buscar-pacientes-nascimento?data=${encodeURIComponent(data)}`);
            
            if (!response.ok) {
                throw new Error('Erro ao buscar pacientes');
            }

            const pacientes = await response.json();
            this.exibirResultados(pacientes);
        } catch (error) {
            console.error('Erro:', error);
            this.exibirMensagem('Erro ao buscar pacientes', 'error');
        }
    }

    exibirCarregando() {
        const container = document.getElementById('busca-resultados-container');
        const lista = document.getElementById('busca-lista');
        
        container.style.display = 'block';
        lista.innerHTML = '<div class="busca-loading">Buscando pacientes...</div>';
    }

    exibirResultados(pacientes) {
        const container = document.getElementById('busca-resultados-container');
        const lista = document.getElementById('busca-lista');

        container.style.display = 'block';

        if (pacientes.length === 0) {
            lista.innerHTML = '<div class="busca-vazio">Nenhum paciente encontrado</div>';
            return;
        }

        lista.innerHTML = '';

        pacientes.forEach(paciente => {
            const item = document.createElement('div');
            item.className = 'busca-item';
            
            item.innerHTML = `
                <div class="busca-item-info">
                    <div class="busca-item-nome">${paciente.nm_pessoa_fisica}</div>
                    <div class="busca-item-detalhes">
                        Nascimento: ${paciente.dt_nascimento || 'Não informado'} | 
                        CPF: ${paciente.nr_cpf || 'Não informado'}
                    </div>
                </div>
                <div class="busca-item-acoes">
                    ${paciente.ultimo_atendimento ? 
                        `<button class="busca-item-btn btn-prontuario" 
                                data-atendimento="${paciente.ultimo_atendimento}"
                                data-pessoa="${paciente.cd_pessoa_fisica}">
                            Abrir Prontuário
                        </button>` : 
                        '<span style="color: #999; font-size: 0.9em;">Sem atendimento</span>'
                    }
                    <button class="busca-item-btn btn-especial" 
                            data-pessoa="${paciente.cd_pessoa_fisica}"
                            data-nome="${paciente.nm_pessoa_fisica}">
                        Receita Especial
                    </button>
                </div>
            `;

            lista.appendChild(item);
        });

        // Adicionar eventos aos botões
        lista.querySelectorAll('.btn-prontuario').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const nrAtendimento = e.target.dataset.atendimento;
                const cdPessoa = e.target.dataset.pessoa;
                this.abrirProntuario(nrAtendimento, cdPessoa);
            });
        });

        lista.querySelectorAll('.btn-especial').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const cdPessoa = e.target.dataset.pessoa;
                const nmPessoa = e.target.dataset.nome;
                this.abrirProntuarioEspecial(cdPessoa, nmPessoa);
            });
        });
    }

    abrirProntuario(nrAtendimento, cdPessoa) {
        window.open(`/prontuario/${nrAtendimento}?cd_pessoa_fisica=${cdPessoa}`, '_blank');
        this.fechar();
    }

    abrirProntuarioEspecial(cdPessoa, nmPessoa) {
        // Armazenar informação de que é prontuário especial
        sessionStorage.setItem('prontuario_especial', 'true');
        sessionStorage.setItem('cd_pessoa_fisica_especial', cdPessoa);
        sessionStorage.setItem('nm_pessoa_especial', nmPessoa);
        
        window.open(`/prontuario-especial?cd_pessoa_fisica=${cdPessoa}`, '_blank');
        this.fechar();
    }

    limparResultados() {
        const container = document.getElementById('busca-resultados-container');
        const lista = document.getElementById('busca-lista');
        
        container.style.display = 'none';
        lista.innerHTML = '';
    }

    abrir() {
        this.modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
        
        // Limpar campos
        document.getElementById('busca-nome-input').value = '';
        document.getElementById('busca-nascimento-input').value = '';
        this.limparResultados();
    }

    fechar() {
        this.modal.style.display = 'none';
        document.body.style.overflow = '';
    }

    exibirMensagem(mensagem, tipo = 'success') {
        const flashMessageDiv = document.getElementById('flash-message');
        if (flashMessageDiv) {
            flashMessageDiv.style.display = "block";
            flashMessageDiv.textContent = mensagem;

            if (tipo === "success") {
                flashMessageDiv.style.backgroundColor = "#d4edda";
                flashMessageDiv.style.color = "#155724";
            } else {
                flashMessageDiv.style.backgroundColor = "#f8d7da";
                flashMessageDiv.style.color = "#721c24";
            }

            setTimeout(() => {
                flashMessageDiv.style.opacity = "0";
                setTimeout(() => {
                    flashMessageDiv.style.display = "none";
                    flashMessageDiv.style.opacity = "1";
                }, 1000);
            }, 3000);
        }
    }
}

// Instanciar quando o DOM carregar
let buscaAvancada;

document.addEventListener('DOMContentLoaded', () => {
    buscaAvancada = new BuscaAvancada();
});

// Exportar para uso global
window.abrirBuscaAvancada = () => {
    if (buscaAvancada) {
        buscaAvancada.abrir();
    }
};