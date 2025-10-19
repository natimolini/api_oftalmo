/* filepath: /home/acesso/GHR-TECH/02_producao/GA0082-ProntuarioOftalmoClinicas/app/static/js/editar_exames.js */
document.addEventListener('DOMContentLoaded', () => {
    const nrAtendimentoInput = document.getElementById('nr_atendimento');
    const textareaExames = document.getElementById('textarea-exames');
    const btnBuscar = document.getElementById('btn-buscar');
    const btnSalvar = document.getElementById('btn-salvar');
    const btnLimpar = document.getElementById('btn-limpar');
    const flashMessageDiv = document.getElementById('flash-message');

    let examesOriginais = '';

    // Função para exibir mensagens
    const exibirMensagem = (mensagem, tipo = "success") => {
        flashMessageDiv.textContent = mensagem;
        flashMessageDiv.className = `flash-message ${tipo}`;
        flashMessageDiv.style.display = "block";

        setTimeout(() => {
            flashMessageDiv.style.opacity = "0";
            setTimeout(() => {
                flashMessageDiv.style.display = "none";
                flashMessageDiv.style.opacity = "1";
            }, 300);
        }, 3000);
    };

    // Buscar exames
    btnBuscar.addEventListener('click', async () => {
        const nrAtendimento = nrAtendimentoInput.value.trim();

        if (!nrAtendimento) {
            exibirMensagem('Por favor, digite o número do atendimento', 'error');
            return;
        }

        try {
            const response = await fetch(`/api/exames/${nrAtendimento}`);
            
            if (!response.ok) {
                const error = await response.json();
                exibirMensagem(error.detail || 'Erro ao buscar exames', 'error');
                return;
            }

            const data = await response.json();
            
            if (data.ds_exames) {
                textareaExames.value = data.ds_exames;
                examesOriginais = data.ds_exames;
                btnSalvar.disabled = false;
                exibirMensagem('Exames carregados com sucesso!', 'success');
            } else {
                textareaExames.value = '';
                examesOriginais = '';
                btnSalvar.disabled = false;
                exibirMensagem('Nenhum exame encontrado para este atendimento', 'info');
            }
        } catch (error) {
            console.error('Erro ao buscar exames:', error);
            exibirMensagem('Erro ao buscar exames. Tente novamente.', 'error');
        }
    });

    // Salvar exames
    btnSalvar.addEventListener('click', async () => {
        const nrAtendimento = nrAtendimentoInput.value.trim();
        const dsExames = textareaExames.value.trim();

        if (!nrAtendimento) {
            exibirMensagem('Número do atendimento não encontrado', 'error');
            return;
        }

        try {
            const response = await fetch(`/api/exames/${nrAtendimento}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ds_exames: dsExames
                })
            });

            if (!response.ok) {
                const error = await response.json();
                exibirMensagem(error.detail || 'Erro ao salvar exames', 'error');
                return;
            }

            const result = await response.json();
            examesOriginais = dsExames;
            exibirMensagem('Exames salvos com sucesso!', 'success');
        } catch (error) {
            console.error('Erro ao salvar exames:', error);
            exibirMensagem('Erro ao salvar exames. Tente novamente.', 'error');
        }
    });

    // Limpar formulário
    btnLimpar.addEventListener('click', () => {
        nrAtendimentoInput.value = '';
        textareaExames.value = '';
        examesOriginais = '';
        btnSalvar.disabled = true;
    });

    // Habilitar Enter para buscar
    nrAtendimentoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            btnBuscar.click();
        }
    });

    // Detectar mudanças no textarea
    textareaExames.addEventListener('input', () => {
        if (textareaExames.value !== examesOriginais && nrAtendimentoInput.value.trim()) {
            btnSalvar.disabled = false;
        }
    });
});