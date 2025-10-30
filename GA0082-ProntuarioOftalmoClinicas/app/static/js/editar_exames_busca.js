class EditarExamesBusca {
    constructor() {
        this.abaAtivaBusca = 'nome';
        this.abaAtivaEdicao = 'exames';
        this.examesOriginais = '';
        this.cirurgiasOriginais = '';
        this.prontuarioOriginal = '';
        this.nrAtendimentoAtual = null;
        
        this.init();
    }

    init() {
        this.bindEvents();
    }

    bindEvents() {
        // Abas de busca
        const tabsBusca = document.querySelectorAll('.busca-tab');
        tabsBusca.forEach(tab => {
            tab.addEventListener('click', () => this.trocarAbaBusca(tab.dataset.tab));
        });

        // Abas de edição
        const tabsEdicao = document.querySelectorAll('.tab-button');
        tabsEdicao.forEach(tab => {
            tab.addEventListener('click', () => this.trocarAbaEdicao(tab.dataset.tab));
        });

        // Botões de busca
        document.getElementById('busca-nome-btn').addEventListener('click', () => this.buscarPorNome());
        document.getElementById('busca-nascimento-btn').addEventListener('click', () => this.buscarPorNascimento());
        document.getElementById('busca-atendimento-btn').addEventListener('click', () => this.buscarPorAtendimento());

        // Enter nos inputs
        document.getElementById('busca-nome-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.buscarPorNome();
        });

        document.getElementById('busca-nascimento-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.buscarPorNascimento();
        });

        document.getElementById('busca-atendimento-input').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.buscarPorAtendimento();
        });

        // Formatação de data
        const nascimentoInput = document.getElementById('busca-nascimento-input');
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

        // Popup de atendimentos
        const closeBtn = document.querySelector('#popup-atendimentos-editar .popup-atendimentos-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.fecharPopupAtendimentos());
        }

        document.getElementById('popup-atendimentos-editar').addEventListener('click', (e) => {
            if (e.target.id === 'popup-atendimentos-editar') {
                this.fecharPopupAtendimentos();
            }
        });

        // Botões de ação
        document.getElementById('btn-salvar').addEventListener('click', () => this.salvarDados());
        document.getElementById('btn-limpar').addEventListener('click', () => this.limparFormulario());

        // Detectar mudanças nos textareas
        const textareas = ['textarea-exames', 'textarea-cirurgias'];
        textareas.forEach(id => {
            document.getElementById(id).addEventListener('input', () => {
                if (this.nrAtendimentoAtual) {
                    document.getElementById('btn-salvar').disabled = false;
                }
            });
        });
    }

    trocarAbaBusca(aba) {
        const tabs = document.querySelectorAll('.busca-tab');
        tabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tab === aba);
        });

        const forms = document.querySelectorAll('.busca-form');
        forms.forEach(form => {
            form.classList.toggle('active', form.dataset.form === aba);
        });

        this.abaAtivaBusca = aba;
        this.limparResultados();
    }

    trocarAbaEdicao(aba) {
        const tabs = document.querySelectorAll('.tab-button');
        tabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.tab === aba);
        });

        const panes = document.querySelectorAll('.tab-pane');
        panes.forEach(pane => {
            pane.classList.toggle('active', pane.id === `tab-${aba}`);
        });

        this.abaAtivaEdicao = aba;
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

    async buscarPorAtendimento() {
        const input = document.getElementById('busca-atendimento-input');
        const nrAtendimento = input.value.trim();

        if (!nrAtendimento) {
            this.exibirMensagem('Digite o número do atendimento', 'error');
            return;
        }

        try {
            await this.carregarDadosAtendimento(nrAtendimento);
            this.exibirMensagem('Dados carregados com sucesso!', 'success');
        } catch (error) {
            console.error('Erro:', error);
            this.exibirMensagem('Erro ao buscar atendimento', 'error');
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
                    <button class="busca-item-btn btn-atendimentos" 
                            data-pessoa="${paciente.cd_pessoa_fisica}"
                            data-nome="${paciente.nm_pessoa_fisica}">
                        Todos Atendimentos
                    </button>
                    <button class="busca-item-btn btn-especial" 
                            data-pessoa="${paciente.cd_pessoa_fisica}"
                            data-nome="${paciente.nm_pessoa_fisica}">
                        Receita Especial
                    </button>
                </div>
            `;

            lista.appendChild(item);
        });

        // Bind eventos dos botões
        lista.querySelectorAll('.btn-prontuario').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const nrAtendimento = e.target.dataset.atendimento;
                const cdPessoa = e.target.dataset.pessoa;
                this.abrirProntuario(nrAtendimento, cdPessoa);
            });
        });

        lista.querySelectorAll('.btn-atendimentos').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const cdPessoa = e.target.dataset.pessoa;
                const nmPessoa = e.target.dataset.nome;
                this.abrirListaAtendimentos(cdPessoa, nmPessoa);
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

    async abrirListaAtendimentos(cdPessoa, nmPessoa) {
        const popup = document.getElementById('popup-atendimentos-editar');
        const lista = document.getElementById('popup-atendimentos-lista');
        const titulo = document.getElementById('popup-atendimentos-titulo');
        
        titulo.textContent = `Atendimentos - ${nmPessoa}`;
        popup.style.display = 'flex';
        lista.innerHTML = '<div class="atendimentos-loading">Carregando atendimentos...</div>';
        
        try {
            const response = await fetch(`/api/lista-atendimentos/${cdPessoa}`);
            
            if (!response.ok) {
                throw new Error(`Erro na requisição: ${response.status}`);
            }
            
            const atendimentos = await response.json();
            
            if (!atendimentos || atendimentos.length === 0) {
                lista.innerHTML = '<div class="atendimentos-vazio">Nenhum atendimento encontrado</div>';
                return;
            }
            
            lista.innerHTML = '';
            
            atendimentos.forEach(atendimento => {
                const item = document.createElement('div');
                item.className = 'atendimento-item';
                const statusClass = atendimento.status === 'Atendido' ? 'status-atendido' : 'status-aguardando';
                
                item.innerHTML = `
                    <div class="atendimento-info">
                        <div class="atendimento-data">${atendimento.data}</div>
                        <div class="atendimento-medico">Dr(a). ${atendimento.medico}</div>
                    </div>
                    <div class="atendimento-status ${statusClass}">
                        ${atendimento.status}
                    </div>
                    <div class="atendimento-acoes">
                        <button class="btn-editar-exam-cir" 
                                data-atendimento="${atendimento.nr_atendimento}">
                            Editar Exam/Cir
                        </button>
                        <button class="btn-abrir-prontuario" 
                                data-atendimento="${atendimento.nr_atendimento}"
                                data-pessoa="${cdPessoa}">
                            Prontuário
                        </button>
                    </div>
                `;
                
                lista.appendChild(item);
            });

            // Bind eventos dos novos botões
            lista.querySelectorAll('.btn-editar-exam-cir').forEach(btn => {
                btn.addEventListener('click', async (e) => {
                    const nrAtendimento = e.target.dataset.atendimento;
                    await this.carregarDadosAtendimento(nrAtendimento);
                    this.fecharPopupAtendimentos();
                    this.exibirMensagem('Dados carregados com sucesso!', 'success');
                });
            });

            lista.querySelectorAll('.btn-abrir-prontuario').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const nrAtendimento = e.target.dataset.atendimento;
                    const cdPessoa = e.target.dataset.pessoa;
                    this.abrirProntuario(nrAtendimento, cdPessoa);
                });
            });
            
        } catch (error) {
            console.error('Erro ao carregar atendimentos:', error);
            lista.innerHTML = '<div class="atendimentos-vazio">Erro ao carregar atendimentos: ' + error.message + '</div>';
        }
    }

    async carregarDadosAtendimento(nrAtendimento) {
        this.nrAtendimentoAtual = nrAtendimento;
        
        const textareaExames = document.getElementById('textarea-exames');
        const textareaCirurgias = document.getElementById('textarea-cirurgias');
        const textareaProntuario = document.getElementById('textarea-prontuario');

        // Buscar Exames
        const responseExames = await fetch(`/api/exames/${nrAtendimento}`);
        if (responseExames.ok) {
            const dataExames = await responseExames.json();
            textareaExames.value = dataExames.ds_exames || '';
            this.examesOriginais = dataExames.ds_exames || '';
        }

        // Buscar Cirurgias
        const responseCirurgias = await fetch(`/api/cirurgias/${nrAtendimento}`);
        if (responseCirurgias.ok) {
            const dataCirurgias = await responseCirurgias.json();
            textareaCirurgias.value = dataCirurgias.ds_cirurgias || '';
            this.cirurgiasOriginais = dataCirurgias.ds_cirurgias || '';
        }

        // Buscar Prontuário (Resumo)
        const responseProntuario = await fetch(`/api/prontuario-resumo/${nrAtendimento}`);
        if (responseProntuario.ok) {
            const dataProntuario = await responseProntuario.json();
            
            let conteudoFormatado = '';
            
            if (dataProntuario.data_consulta) {
                conteudoFormatado += `Data da Consulta: ${dataProntuario.data_consulta}\n`;
            }
            if (dataProntuario.medico) {
                conteudoFormatado += `Médico: ${dataProntuario.medico}\n`;
            }
            
            conteudoFormatado += `\n${'-'.repeat(60)}\n\n`;
            conteudoFormatado += dataProntuario.conteudo || 'Nenhum dado encontrado';
            
            textareaProntuario.value = conteudoFormatado;
            this.prontuarioOriginal = conteudoFormatado;
        }

        document.getElementById('btn-salvar').disabled = false;
    }

    async salvarDados() {
        if (!this.nrAtendimentoAtual) {
            this.exibirMensagem('Nenhum atendimento selecionado', 'error');
            return;
        }

        const textareaExames = document.getElementById('textarea-exames');
        const textareaCirurgias = document.getElementById('textarea-cirurgias');

        try {
            let successCount = 0;
            let errorMessages = [];

            // Salvar Exames se foi modificado
            if (textareaExames.value !== this.examesOriginais) {
                const responseExames = await fetch(`/api/exames/${this.nrAtendimentoAtual}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ds_exames: textareaExames.value.trim() })
                });

                if (responseExames.ok) {
                    this.examesOriginais = textareaExames.value;
                    successCount++;
                } else {
                    const error = await responseExames.json();
                    errorMessages.push(`Exames: ${error.detail}`);
                }
            }

            // Salvar Cirurgias se foi modificado
            if (textareaCirurgias.value !== this.cirurgiasOriginais) {
                const responseCirurgias = await fetch(`/api/cirurgias/${this.nrAtendimentoAtual}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ds_cirurgias: textareaCirurgias.value.trim() })
                });

                if (responseCirurgias.ok) {
                    this.cirurgiasOriginais = textareaCirurgias.value;
                    successCount++;
                } else {
                    const error = await responseCirurgias.json();
                    errorMessages.push(`Cirurgias: ${error.detail}`);
                }
            }

            if (errorMessages.length > 0) {
                this.exibirMensagem(`Erros: ${errorMessages.join(', ')}`, 'error');
            } else if (successCount > 0) {
                this.exibirMensagem('Dados salvos com sucesso!', 'success');
            } else {
                this.exibirMensagem('Nenhuma alteração foi feita', 'info');
            }

        } catch (error) {
            console.error('Erro ao salvar dados:', error);
            this.exibirMensagem('Erro ao salvar dados. Tente novamente.', 'error');
        }
    }

    limparFormulario() {
        document.getElementById('busca-nome-input').value = '';
        document.getElementById('busca-nascimento-input').value = '';
        document.getElementById('busca-atendimento-input').value = '';
        document.getElementById('textarea-exames').value = '';
        document.getElementById('textarea-cirurgias').value = '';
        document.getElementById('textarea-prontuario').value = '';
        
        this.examesOriginais = '';
        this.cirurgiasOriginais = '';
        this.prontuarioOriginal = '';
        this.nrAtendimentoAtual = null;
        
        document.getElementById('btn-salvar').disabled = true;
        this.limparResultados();
    }

    limparResultados() {
        const container = document.getElementById('busca-resultados-container');
        const lista = document.getElementById('busca-lista');
        
        container.style.display = 'none';
        lista.innerHTML = '';
    }

    fecharPopupAtendimentos() {
        document.getElementById('popup-atendimentos-editar').style.display = 'none';
    }

    abrirProntuario(nrAtendimento, cdPessoa) {
        window.open(`/prontuario/${nrAtendimento}?cd_pessoa_fisica=${cdPessoa}`, '_blank');
    }

    abrirProntuarioEspecial(cdPessoa, nmPessoa) {
        sessionStorage.setItem('prontuario_especial', 'true');
        sessionStorage.setItem('cd_pessoa_fisica_especial', cdPessoa);
        sessionStorage.setItem('nm_pessoa_especial', nmPessoa);
        
        window.open(`/prontuario-especial?cd_pessoa_fisica=${cdPessoa}`, '_blank');
    }

    exibirMensagem(mensagem, tipo = 'success') {
        const flashMessageDiv = document.getElementById('flash-message');
        flashMessageDiv.textContent = mensagem;
        flashMessageDiv.className = `flash-message ${tipo}`;
        flashMessageDiv.style.display = 'block';

        setTimeout(() => {
            flashMessageDiv.style.opacity = '0';
            setTimeout(() => {
                flashMessageDiv.style.display = 'none';
                flashMessageDiv.style.opacity = '1';
            }, 300);
        }, 3000);
    }
}

// Inicializar quando o DOM carregar
document.addEventListener('DOMContentLoaded', () => {
    new EditarExamesBusca();
});