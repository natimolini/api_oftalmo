function exibirMensagem(mensagem, tipo = "success"){

    const flashMessageDiv = document.getElementById('flash-message')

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

export async function atualizaProntuarioPelaData(element) {
    const nrAtendimento = element.getAttribute('data-nr-atendimento');
    const cdPessoaFisica = element.getAttribute('data-cd-pessoa');
    const dataConsulta = element.textContent.trim();

    if (nrAtendimento && cdPessoaFisica) {
        console.log('Opening with:', { nrAtendimento, cdPessoaFisica, dataConsulta });
        
        // Remover verificação de data - agora as consultas antigas estão separadas
        // if (window.isDataAnteriorFevereiro2025 && window.isDataAnteriorFevereiro2025(dataConsulta)) {
        //     console.log('Data anterior a 01/02/2025, abrindo popup histórico');
        //     
        //     if (window.openPopupHistorico) {
        //         window.openPopupHistorico(cdPessoaFisica, dataConsulta);
        //     } else {
        //         console.error('Função openPopupHistorico não encontrada');
        //     }
        //     return;
        // }
        
        // Código existente para consultas normais
        try {
            const resposta = await fetch(`/prontuario/${nrAtendimento}?cd_pessoa_fisica=${cdPessoaFisica}`);
            const contentType = resposta.headers.get('content-type');

            if (contentType && contentType.includes('application/json')) {
                const resultado = await resposta.json();
                exibirMensagem(resultado.message, 'error');
            } else {
                console.log('Opening patient record:', { nrAtendimento, cdPessoaFisica });
                window.location.href = `/prontuario/${nrAtendimento}?cd_pessoa_fisica=${cdPessoaFisica}`;
                
                setTimeout(async () => {
                    try {
                        console.log('Fetching evolution data...');
                        const response = await fetch(`/api/prontuario/dados-secundarios/${nrAtendimento}?cd_pessoa_fisica=${cdPessoaFisica}`);
                        
                        if (!response.ok) {
                            throw new Error(`HTTP error! status: ${response.status}`);
                        }
                        
                        const evolucaoData = await response.json();
                        console.log('Retrieved evolution data:', evolucaoData);
                        
                        // Update form fields
                        if (evolucaoData.queixa) {
                            console.log('Updating anamnese:', evolucaoData.queixa);
                            const anamneseTextarea = document.getElementById('text-area-anamnese');
                            if (anamneseTextarea) {
                                anamneseTextarea.value = evolucaoData.queixa;
                                anamneseTextarea.dispatchEvent(new Event('input'));
                            }
                        }

                        if (evolucaoData.refracao) {
                            console.log('Updating refracao:', evolucaoData.refracao);
                            const refracaoTextarea = document.getElementById('textarea-refacao');
                            if (refracaoTextarea) {
                                refracaoTextarea.value = evolucaoData.refracao;
                                refracaoTextarea.dispatchEvent(new Event('input'));
                            }
                        }
        
                        
                        if (evolucaoData.acuidade) {
                            console.log('Updating acuidade:', evolucaoData.acuidade);
                            const acuidadeTextarea = document.getElementById('textarea-acuidade');
                            if (acuidadeTextarea) {
                                acuidadeTextarea.value = evolucaoData.acuidade;
                                acuidadeTextarea.dispatchEvent(new Event('input'));
                            }
                        }

                        if (evolucaoData.pressao) {
                            console.log('Updating pressao:', evolucaoData.pressao);
                            const pressaoTextarea = document.getElementById('textarea-tonometria');
                            if (pressaoTextarea) {
                                pressaoTextarea.value = evolucaoData.pressao;
                                pressaoTextarea.dispatchEvent(new Event('input'));
                            }
                        }

                        if (evolucaoData.diagnostico) {
                            console.log('Updating diagnostico:', evolucaoData.diagnostico);
                            const diagnosticoTextarea = document.getElementById('text-area-diagnostico');
                            if (diagnosticoTextarea) {
                                diagnosticoTextarea.value = evolucaoData.diagnostico;
                                diagnosticoTextarea.dispatchEvent(new Event('input'));
                            }
                        }

                        if (evolucaoData.conduta) {
                            // First update conduta textarea
                            const condutaTextarea = targetDocument.getElementById('textarea-conduta');
                            if (condutaTextarea) {
                                condutaTextarea.value = evolucaoData.conduta;
                                condutaTextarea.dispatchEvent(new Event('input'));
                            }
                            
                            // Also update receituario textarea if it exists
                            const receituarioTextarea = targetDocument.getElementById('receita');
                            if (receituarioTextarea) {
                                receituarioTextarea.value = evolucaoData.conduta;
                                receituarioTextarea.dispatchEvent(new Event('input'));
                            }
                        }
                        else {
                            console.log('No conduta data in evolucaoData');
                        }

                        if (evolucaoData.exames) {
                            console.log('Updating exames:', evolucaoData.exames);
                            const examesTextarea = document.getElementById('textarea-exames');
                            if (examesTextarea) {
                                examesTextarea.value = evolucaoData.exames;
                                examesTextarea.dispatchEvent(new Event('input'));
                            }
                        }

                        // Novo código para atualizar lentes de contato
                        if (evolucaoData.ds_lentes_contato) {
                            console.log('Updating lentes de contato:', evolucaoData.ds_lentes_contato);
                            const lentesTextarea = document.getElementById('text-area-lentes-contato');
                            if (lentesTextarea) {
                                lentesTextarea.value = evolucaoData.ds_lentes_contato;
                                lentesTextarea.dispatchEvent(new Event('input'));
                            }
                        }

                        // Handle refraction fields
                        if (evolucaoData.vl_od_pl_ard_esf !== undefined) {
                            console.log('Updating refraction fields...');
                            
                            // Set dynamic refraction radio button
                            const radioDinamica = document.querySelector('input[name="tipo_refracao"][value="dinamica"]');
                            if (radioDinamica) {
                                radioDinamica.checked = true;
                                radioDinamica.dispatchEvent(new Event('change'));
                            }

                            // Update refraction values
                            const refractionFields = {
                                'vl_od_pl_ard_esf': evolucaoData.vl_od_pl_ard_esf,
                                'vl_od_pl_ard_cil': evolucaoData.vl_od_pl_ard_cil,
                                'vl_od_pl_ard_eixo': evolucaoData.vl_od_pl_ard_eixo,
                                'vl_oe_pl_ard_esf': evolucaoData.vl_oe_pl_ard_esf,
                                'vl_oe_pl_ard_cil': evolucaoData.vl_oe_pl_ard_cil,
                                'vl_oe_pl_ard_eixo': evolucaoData.vl_oe_pl_ard_eixo,
                                'vl_adicao': evolucaoData.vl_adicao
                            };

                            Object.entries(refractionFields).forEach(([fieldName, value]) => {
                                if (value !== null && value !== undefined) {
                                    console.log(`Setting ${fieldName} to ${value}`);
                                    const input = document.querySelector(`input[name="${fieldName}"]`);
                                    if (input) {
                                        input.value = value;
                                        input.dispatchEvent(new Event('input'));
                                    }
                                }
                            });

                            // Update refraction observation
                            if (evolucaoData.obs_refracao) {
                                const obsRefracaoTextarea = document.querySelector('textarea[name="ds_observacao_refracao"]');
                                if (obsRefracaoTextarea) {
                                    obsRefracaoTextarea.value = evolucaoData.obs_refracao;
                                    obsRefracaoTextarea.dispatchEvent(new Event('input'));
                                }
                            }
                        }

                        console.log('Finished updating all fields');
                        
                    } catch (error) {
                        console.error('Error fetching or updating evolution data:', error);
                    }
                }, 1500); // Wait 1.5 seconds for the window to load
            }
        } catch (error) {
            console.error("Erro ao buscar prontuário:", error);
        }
    }
}

window.atualizaProntuarioPelaData = atualizaProntuarioPelaData;