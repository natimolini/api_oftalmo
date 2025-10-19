import { exibirMensagem } from './flash_messages.js';

document.addEventListener('DOMContentLoaded', () => {
    const flashMessageDiv = document.getElementById("flash-message");

    const exibirMensagem = (mensagem, tipo = "success") => {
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
    };

    window.capturarValoresReceita = () => {
        let receita = '';
        
        // Capturar apenas da aba ativa
        const activeTab = document.querySelector('.receita-tab.active');
        const activeTabId = activeTab ? activeTab.dataset.tab : 'receita1';
        
        const textareaReceita = document.getElementById(activeTabId === 'receita1' ? 'receita' : 'receita2');
        const nmPessoaFisica = document.getElementById("nm_paciente").textContent.trim();
        const elementoPaciente = document.getElementById("nm_paciente");
        const dataNascimento = elementoPaciente.dataset.nascimento;
        const dataCpf = elementoPaciente.dataset.cpf;

        if (textareaReceita && textareaReceita.offsetParent !== null) {
            receita = textareaReceita.value.trim();
        }

        return { receita, nmPessoaFisica, dataNascimento, dataCpf };
    };

    window.enviarDadosReceita = async (dados) => {
        try {
            const response = await fetch('/gerar-pdf-receita', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(dados),
            });

            if (response.ok) {
                const qtdCopiasElement = document.getElementById("qtd-copias");
                const qtdPaginas = qtdCopiasElement ? parseInt(qtdCopiasElement.value) || 1 : 1; // Default para 1 se o elemento não existir
                const htmlContent = await response.text();

                const iframe = document.createElement('iframe');
                iframe.style.display = 'none'; 
                document.body.appendChild(iframe);

                const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
                iframeDoc.open();

                if (qtdPaginas > 3){
                    exibirMensagem("O LIMITE MÁXIMO DE CÓPIAS É 3","error")
                }
                else if (qtdPaginas < 1){
                    exibirMensagem("Defina um número de cópias","error")
                }
                else{
                    for (let i=0;i < qtdPaginas; i++){
                        iframeDoc.write(htmlContent);
                    }
                    iframeDoc.close();
                }

                iframe.onload = () => {
                    // Garantir que o documento está completamente carregado
                    if (iframe.contentWindow.document.readyState === 'complete') {
                        // Pequeno delay para garantir que o navegador está pronto
                        setTimeout(() => {
                            try {
                                iframe.contentWindow.focus();
                                iframe.contentWindow.print();
                            } catch (e) {
                                console.error("Erro ao imprimir:", e);
                                alert("Não foi possível abrir o diálogo de impressão. Por favor, tente novamente.");
                            }
                            
                            setTimeout(() => {
                                document.body.removeChild(iframe);
                            }, 1000);
                        }, 300);
                    } else {
                        // Se ainda não estiver carregado, aguarde
                        iframe.contentWindow.addEventListener('load', () => {
                            setTimeout(() => {
                                try {
                                    iframe.contentWindow.focus();
                                    iframe.contentWindow.print();
                                } catch (e) {
                                    console.error("Erro ao imprimir:", e);
                                    alert("Não foi possível abrir o diálogo de impressão. Por favor, tente novamente.");
                                }
                                
                                setTimeout(() => {
                                    document.body.removeChild(iframe);
                                }, 1000);
                            }, 300);
                        });
                    }
                };
            } else {
                console.error('Erro ao gerar o PDF:', response);
                exibirMensagem("Erro ao gerar o PDF.", "error");
            }
        } catch (erro) {
            console.error('Erro ao enviar dados:', erro);
        }
    };

    const botaoReceita = document.getElementById('botao-receita');
    botaoReceita.addEventListener('click', () => {
        const dados = window.capturarValoresReceita();

        window.enviarDadosReceita(dados);
    });
});